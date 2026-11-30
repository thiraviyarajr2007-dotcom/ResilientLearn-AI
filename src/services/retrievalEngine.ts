import type { Citation, SourceChunk } from '../types/domain';

const STOP_WORDS = new Set([
  'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of',
  'with', 'by', 'from', 'is', 'are', 'was', 'were', 'be', 'been', 'being',
  'this', 'that', 'these', 'those', 'it', 'its', 'as', 'if', 'into', 'when',
]);

const wordSegmenter =
  typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function'
    ? new Intl.Segmenter(undefined, { granularity: 'word' })
    : null;

function normalizeAsciiEnglishToken(tok: string): string {
  // Light plural normalization strictly for ASCII English words (>= 4 chars);
  // never alters Tamil, Japanese, or non-ASCII Unicode tokens.
  if (!/^[a-z]{4,}$/.test(tok)) return tok;
  if (tok.endsWith('ies') && tok.length > 4) return `${tok.slice(0, -3)}y`;
  if (/(sses|xes|ches|shes)$/.test(tok)) return tok.slice(0, -2);
  if (tok.endsWith('s') && !/(ss|us|is)$/.test(tok)) return tok.slice(0, -1);
  return tok;
}

/**
 * Normalizes text into Unicode-aware lowercase tokens (supports English, Tamil, Japanese,
 * mixed-language, and technical identifiers), filtering English stopwords and single-char noise.
 * Time complexity: O(L) where L is string length.
 */
export function tokenize(text: string): string[] {
  const normalized = text.normalize('NFC').toLowerCase();
  const out: string[] = [];

  if (wordSegmenter) {
    for (const seg of wordSegmenter.segment(normalized)) {
      if (!seg.isWordLike) continue;
      const tok = normalizeAsciiEnglishToken(seg.segment);
      if (tok.length > 1 && !STOP_WORDS.has(tok)) {
        out.push(tok);
      } else if (/^[\p{L}\p{N}]$/u.test(tok) && tok.charCodeAt(0) > 127) {
        // Preserve single non-ASCII characters (e.g. CJK kanji/kana)
        out.push(tok);
      }
    }
    return out;
  }

  const raw = normalized.match(/[\p{L}\p{M}\p{N}_]+/gu);
  if (!raw) return [];
  for (const r of raw) {
    const tok = normalizeAsciiEnglishToken(r);
    if (tok.length > 1 && !STOP_WORDS.has(tok)) {
      out.push(tok);
    }
  }
  return out;
}

/**
 * Bounded Min-Heap for Top-K selection with deterministic tie-breaking.
 * Time complexity: O(N log k) vs O(N log N) full sort.
 */
class MinHeap<T extends { id: string }> {
  private readonly data: { score: number; item: T }[] = [];

  get size(): number {
    return this.data.length;
  }

  peekScore(): number {
    return this.data[0]?.score ?? -Infinity;
  }

  push(score: number, item: T): void {
    this.data.push({ score, item });
    this.bubbleUp(this.data.length - 1);
  }

  replaceRoot(score: number, item: T): void {
    this.data[0] = { score, item };
    this.sinkDown(0);
  }

  toSortedDesc(): { score: number; item: T }[] {
    return [...this.data].sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return a.item.id.localeCompare(b.item.id);
    });
  }

  private bubbleUp(idx: number): void {
    while (idx > 0) {
      const parent = (idx - 1) >> 1;
      if (this.data[idx].score >= this.data[parent].score) break;
      [this.data[idx], this.data[parent]] = [this.data[parent], this.data[idx]];
      idx = parent;
    }
  }

  private sinkDown(idx: number): void {
    const n = this.data.length;
    while (true) {
      let smallest = idx;
      const left = idx * 2 + 1;
      const right = idx * 2 + 2;
      if (left < n && this.data[left].score < this.data[smallest].score) smallest = left;
      if (right < n && this.data[right].score < this.data[smallest].score) smallest = right;
      if (smallest === idx) break;
      [this.data[idx], this.data[smallest]] = [this.data[smallest], this.data[idx]];
      idx = smallest;
    }
  }
}

/**
 * Lexical BM25 Inverted Index for source-grounded multilingual retrieval.
 * Uses reverse indexes (`sourceToChunks`, `chunkToTerms`) for O(T) chunk deletion.
 */
export class BM25RetrievalEngine {
  private readonly chunks = new Map<string, SourceChunk>();
  private readonly invertedIndex = new Map<string, Map<string, number>>();
  private readonly docLengths = new Map<string, number>();
  private readonly sourceToChunks = new Map<string, Set<string>>();
  private readonly chunkToTerms = new Map<string, Set<string>>();
  private totalDocLength = 0;

  private readonly k1 = 1.5;
  private readonly b = 0.75;

  /**
   * Clears all indexed chunks and term frequencies (used on account switch).
   */
  clear(): void {
    this.chunks.clear();
    this.invertedIndex.clear();
    this.docLengths.clear();
    this.sourceToChunks.clear();
    this.chunkToTerms.clear();
    this.totalDocLength = 0;
  }

  addChunks(newChunks: readonly SourceChunk[]): void {
    for (const chunk of newChunks) {
      if (this.chunks.has(chunk.id)) {
        this.removeChunk(chunk.id);
      }
      const tokens = tokenize(chunk.text);
      this.chunks.set(chunk.id, chunk);
      this.docLengths.set(chunk.id, tokens.length);
      this.totalDocLength += tokens.length;

      let sourceSet = this.sourceToChunks.get(chunk.sourceId);
      if (!sourceSet) {
        sourceSet = new Set<string>();
        this.sourceToChunks.set(chunk.sourceId, sourceSet);
      }
      sourceSet.add(chunk.id);

      const termSet = new Set<string>();
      this.chunkToTerms.set(chunk.id, termSet);

      for (const tok of tokens) {
        termSet.add(tok);
        let postings = this.invertedIndex.get(tok);
        if (!postings) {
          postings = new Map<string, number>();
          this.invertedIndex.set(tok, postings);
        }
        postings.set(chunk.id, (postings.get(chunk.id) ?? 0) + 1);
      }
    }
  }

  /**
   * Removes all chunks belonging to `sourceId` in O(C_source * T_avg) using reverse indexes.
   */
  removeSource(sourceId: string): void {
    const chunkIds = this.sourceToChunks.get(sourceId);
    if (!chunkIds) return;
    for (const chunkId of [...chunkIds]) {
      this.removeChunk(chunkId);
    }
    this.sourceToChunks.delete(sourceId);
  }

  /**
   * O(T) chunk deletion visiting only terms present in the deleted chunk.
   */
  private removeChunk(chunkId: string): void {
    const existing = this.chunks.get(chunkId);
    if (!existing) return;
    const len = this.docLengths.get(chunkId) ?? 0;
    this.totalDocLength = Math.max(0, this.totalDocLength - len);
    this.docLengths.delete(chunkId);
    this.chunks.delete(chunkId);
    this.sourceToChunks.get(existing.sourceId)?.delete(chunkId);

    const terms = this.chunkToTerms.get(chunkId);
    if (terms) {
      for (const term of terms) {
        const postings = this.invertedIndex.get(term);
        if (postings && postings.delete(chunkId) && postings.size === 0) {
          this.invertedIndex.delete(term);
        }
      }
      this.chunkToTerms.delete(chunkId);
    }
  }

  /**
   * Executes BM25 top-k retrieval with optional sourceId Set filter.
   */
  search(query: string, options?: { topK?: number; sourceIds?: ReadonlySet<string> }): Citation[] {
    if (options?.sourceIds && options.sourceIds.size === 0) return [];
    const topK = Math.min(50, Math.max(1, options?.topK ?? 5));
    const terms = tokenize(query);
    if (terms.length === 0 || this.chunks.size === 0) return [];

    const N = this.chunks.size;
    const avgdl = Math.max(1, this.totalDocLength / N);
    const scores = new Map<string, number>();

    for (const term of terms) {
      const postings = this.invertedIndex.get(term);
      if (!postings) continue;
      const df = postings.size;
      const idf = Math.log(1 + (N - df + 0.5) / (df + 0.5));

      for (const [chunkId, tf] of postings.entries()) {
        const chunk = this.chunks.get(chunkId);
        if (!chunk) continue;
        if (options?.sourceIds && options.sourceIds.size > 0 && !options.sourceIds.has(chunk.sourceId)) {
          continue;
        }
        const dl = this.docLengths.get(chunkId) ?? avgdl;
        const denom = tf + this.k1 * (1 - this.b + this.b * (dl / avgdl));
        const termScore = idf * ((tf * (this.k1 + 1)) / denom);
        scores.set(chunkId, (scores.get(chunkId) ?? 0) + termScore);
      }
    }

    const heap = new MinHeap<SourceChunk>();
    for (const [chunkId, score] of scores.entries()) {
      const chunk = this.chunks.get(chunkId);
      if (!chunk) continue;
      if (heap.size < topK) {
        heap.push(score, chunk);
      } else if (score > heap.peekScore()) {
        heap.replaceRoot(score, chunk);
      }
    }

    return heap.toSortedDesc().map(({ score, item }) => ({
      chunkId: item.id,
      sourceId: item.sourceId,
      sourceTitle: item.sourceTitle,
      page: item.page,
      startOffset: item.startOffset,
      endOffset: item.endOffset,
      excerpt: item.text,
      score: Number(score.toFixed(4)),
    }));
  }

  get chunkCount(): number {
    return this.chunks.size;
  }

  get vocabularySize(): number {
    return this.invertedIndex.size;
  }
}
