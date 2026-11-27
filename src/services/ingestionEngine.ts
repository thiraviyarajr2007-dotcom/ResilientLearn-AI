import type { SourceChunk, SourceDocument } from '../types/domain';

const MAX_FILE_BYTES = 50 * 1024 * 1024; // 50 MB guard

/**
 * Computes SHA-256 hex digest using Web Crypto API (falls back to FNV-1a only in non-crypto test envs).
 */
export async function computeContentHash(text: string): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const encoded = new TextEncoder().encode(text);
    const buf = await crypto.subtle.digest('SHA-256', encoded);
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `fnv-${(h >>> 0).toString(16)}`;
}

/**
 * Normalizes whitespace and strips control characters while preserving paragraph breaks.
 */
export function normalizeDocumentText(raw: string): string {
  let cleaned = '';
  const normalized = raw.replace(/\r\n/g, '\n');
  for (let i = 0; i < normalized.length; i++) {
    const code = normalized.charCodeAt(i);
    const isCtrl = (code >= 0 && code <= 8) || code === 11 || code === 12 || (code >= 14 && code <= 31) || code === 127;
    cleaned += isCtrl ? ' ' : normalized[i];
  }
  return cleaned.replace(/[ \t]{2,}/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
}

/**
 * Lightweight client-side PDF text extractor for uncompressed/literal text operators `(text) Tj/TJ`.
 * For compressed/scanned PDFs without readable text streams, returns an honest empty/minimal extraction
 * rather than fabricating content.
 */
export function extractTextFromPdfBytes(bytes: Uint8Array): { text: string; pageCount: number } {
  const decoder = new TextDecoder('latin1');
  const raw = decoder.decode(bytes);
  const pageMatches = raw.match(/\/Type\s*\/Page\b/g);
  const pageCount = Math.max(1, pageMatches ? pageMatches.length : 1);

  const literals: string[] = [];
  const tjRegex = /\(([^()\\]*(?:\\.[^()\\]*)*)\)\s*Tj/g;
  let match: RegExpExecArray | null;
  while ((match = tjRegex.exec(raw)) !== null) {
    const unescaped = match[1]
      .replace(/\\n/g, '\n')
      .replace(/\\r/g, ' ')
      .replace(/\\t/g, ' ')
      .replace(/\\\(/g, '(')
      .replace(/\\\)/g, ')')
      .replace(/\\\\/g, '\\');
    if (/[a-zA-Z0-9]{2,}/.test(unescaped)) {
      literals.push(unescaped);
    }
  }

  return {
    text: normalizeDocumentText(literals.join(' ')),
    pageCount,
  };
}

/**
 * Splits normalized text into bounded, overlapping SourceChunks with page and character offsets.
 * Time complexity: O(L) where L is document length.
 */
export function chunkText(
  text: string,
  meta: { sourceId: string; sourceTitle: string; pageCount?: number },
  options?: { maxChars?: number; overlapChars?: number }
): SourceChunk[] {
  const maxChars = Math.max(120, options?.maxChars ?? 600);
  const overlapChars = Math.min(Math.floor(maxChars / 2), options?.overlapChars ?? 100);
  const clean = normalizeDocumentText(text);
  if (!clean) return [];

  const totalPages = Math.max(1, meta.pageCount ?? 1);
  const chunks: SourceChunk[] = [];
  let start = 0;
  let index = 0;

  while (start < clean.length) {
    let end = Math.min(clean.length, start + maxChars);
    if (end < clean.length) {
      const lastSpace = clean.lastIndexOf(' ', end);
      if (lastSpace > start + Math.floor(maxChars * 0.5)) {
        end = lastSpace;
      }
    }

    const slice = clean.slice(start, end).trim();
    if (slice.length > 0) {
      const approxPage = Math.min(
        totalPages,
        1 + Math.floor((start / Math.max(1, clean.length)) * totalPages)
      );
      chunks.push({
        id: `${meta.sourceId}::chunk-${index}`,
        sourceId: meta.sourceId,
        sourceTitle: meta.sourceTitle,
        page: approxPage,
        startOffset: start,
        endOffset: end,
        text: slice,
        tokenCount: slice.split(/\s+/).length,
      });
      index++;
    }

    if (end >= clean.length) break;
    start = Math.max(start + 1, end - overlapChars);
  }

  return chunks;
}

export interface IngestResult {
  ok: boolean;
  duplicate: boolean;
  document?: SourceDocument;
  chunks: SourceChunk[];
  error?: string;
}

/**
 * Validates, deduplicates (via existingHashes Set), extracts, hashes, and chunks a document.
 */
export async function ingestSourceInput(params: {
  userId: string;
  subjectId: string;
  title: string;
  fileType: SourceDocument['fileType'];
  rawText?: string;
  fileBytes?: Uint8Array;
  existingHashes: ReadonlySet<string>;
}): Promise<IngestResult> {
  const cleanTitle = params.title.trim();
  if (!cleanTitle) {
    return { ok: false, duplicate: false, chunks: [], error: 'Document title is required.' };
  }

  let extractedText = '';
  let pageCount = 1;
  let byteLength = 0;

  if (params.fileBytes) {
    byteLength = params.fileBytes.byteLength;
    if (byteLength > MAX_FILE_BYTES) {
      return {
        ok: false,
        duplicate: false,
        chunks: [],
        error: 'File exceeds 50 MB local ingestion limit.',
      };
    }
    if (params.fileType === 'PDF') {
      const pdfRes = extractTextFromPdfBytes(params.fileBytes);
      extractedText = pdfRes.text;
      pageCount = pdfRes.pageCount;
      if (!extractedText) {
        return {
          ok: false,
          duplicate: false,
          chunks: [],
          error:
            'No uncompressed text stream found in PDF (scanned or FlateDecode-only PDF). Paste text or Markdown for deterministic local indexing.',
        };
      }
    } else {
      extractedText = normalizeDocumentText(new TextDecoder().decode(params.fileBytes));
    }
  } else {
    extractedText = normalizeDocumentText(params.rawText ?? '');
    byteLength = new TextEncoder().encode(extractedText).byteLength;
  }

  if (!extractedText) {
    return { ok: false, duplicate: false, chunks: [], error: 'Document content is empty.' };
  }

  const sha256 = await computeContentHash(extractedText);
  if (params.existingHashes.has(sha256)) {
    return {
      ok: false,
      duplicate: true,
      chunks: [],
      error: `Duplicate document detected (SHA-256 ${sha256.slice(0, 12)}...).`,
    };
  }

  const now = Date.now();
  const sourceId = `src-${sha256.slice(0, 12)}`;
  const chunks = chunkText(extractedText, {
    sourceId,
    sourceTitle: cleanTitle,
    pageCount,
  });

  const document: SourceDocument = {
    id: sourceId,
    userId: params.userId,
    subjectId: params.subjectId,
    title: cleanTitle,
    fileType: params.fileType,
    sha256,
    byteLength,
    pageCount,
    createdAt: now,
    updatedAt: now,
  };

  return { ok: true, duplicate: false, document, chunks };
}
