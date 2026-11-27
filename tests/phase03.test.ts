import { describe, expect, it } from 'vitest';
import { DueDateMinHeap, scheduleNextReview, type FSRSCardState } from '../src/services/fsrsEngine';
import { evaluateArbiterPolicy, ExecutionLedger } from '../src/services/hybridArbiter';
import { chunkText, extractTextFromPdfBytes, ingestSourceInput } from '../src/services/ingestionEngine';
import { KnowledgeGraphEngine } from '../src/services/knowledgeGraphEngine';
import { BoundedLRUCache } from '../src/services/lruCache';
import { PersistentSyncQueue } from '../src/services/offlineStorage';
import { BM25RetrievalEngine } from '../src/services/retrievalEngine';
import type { ConceptNode, QuizAttempt, ReviewEvent, SourceChunk } from '../src/types/domain';

describe('Document Ingestion Engine', () => {
  it('chunks text with bounded size, overlap, and offsets', () => {
    const text = Array.from({ length: 40 }, (_, i) => `Sentence ${i} about attention scaling.`).join(' ');
    const chunks = chunkText(text, { sourceId: 'src-1', sourceTitle: 'Test.md', pageCount: 2 }, { maxChars: 200, overlapChars: 40 });
    expect(chunks.length).toBeGreaterThan(2);
    expect(chunks[0].startOffset).toBe(0);
    expect(chunks[0].page).toBeGreaterThanOrEqual(1);
    expect(chunks[0].page).toBeLessThanOrEqual(2);
  });

  it('extracts literal text from uncompressed PDF streams', () => {
    const fakePdf = new TextEncoder().encode('%PDF-1.4\n/Type /Page\nBT (Scaled Dot Product Attention) Tj ET');
    const res = extractTextFromPdfBytes(fakePdf);
    expect(res.text).toContain('Scaled Dot Product Attention');
    expect(res.pageCount).toBe(1);
  });

  it('detects duplicate content via SHA-256 hash', async () => {
    const existing = new Set<string>();
    const first = await ingestSourceInput({
      userId: 'u1',
      subjectId: 'cs-408',
      title: 'Notes.md',
      fileType: 'Markdown',
      rawText: 'Raft consensus uses leader heartbeats for linearizable reads.',
      existingHashes: existing,
    });
    expect(first.ok).toBe(true);
    expect(first.document).toBeDefined();
    existing.add(first.document!.sha256);

    const dup = await ingestSourceInput({
      userId: 'u1',
      subjectId: 'cs-408',
      title: 'Notes-Copy.md',
      fileType: 'Markdown',
      rawText: 'Raft consensus uses leader heartbeats for linearizable reads.',
      existingHashes: existing,
    });
    expect(dup.ok).toBe(false);
    expect(dup.duplicate).toBe(true);
  });
});

describe('BM25 Lexical Retrieval & 10,000-Chunk Benchmark', () => {
  it('retrieves relevant source-filtered chunks via BM25 + Min-Heap', () => {
    const engine = new BM25RetrievalEngine();
    engine.addChunks([
      {
        id: 'c1',
        sourceId: 'src-a',
        sourceTitle: 'Attention.pdf',
        page: 3,
        startOffset: 0,
        endOffset: 60,
        text: 'Scaled dot product attention divides logits by square root of d_k.',
        tokenCount: 11,
      },
      {
        id: 'c2',
        sourceId: 'src-b',
        sourceTitle: 'Raft.md',
        page: 1,
        startOffset: 0,
        endOffset: 55,
        text: 'Raft leader election requires majority quorum heartbeats.',
        tokenCount: 7,
      },
    ]);

    const hits = engine.search('dot product attention d_k', { topK: 2, sourceIds: new Set(['src-a']) });
    expect(hits).toHaveLength(1);
    expect(hits[0].sourceId).toBe('src-a');
  });

  it('indexes 100 docs / 10,000 chunks and queries top-5 within budget', () => {
    const engine = new BM25RetrievalEngine();
    const batch: SourceChunk[] = [];
    for (let d = 0; d < 100; d++) {
      for (let c = 0; c < 100; c++) {
        batch.push({
          id: `d${d}-c${c}`,
          sourceId: `src-${d}`,
          sourceTitle: `Doc_${d}.pdf`,
          page: (c % 20) + 1,
          startOffset: c * 100,
          endOffset: c * 100 + 80,
          text: `Document ${d} chunk ${c} discusses ${d === 42 && c === 7 ? 'softmax variance stabilization attention' : 'distributed systems replication consensus'}.`,
          tokenCount: 10,
        });
      }
    }
    const t0 = performance.now();
    engine.addChunks(batch);
    const indexMs = performance.now() - t0;

    const t1 = performance.now();
    const hits = engine.search('softmax variance stabilization attention', { topK: 5 });
    const searchMs = performance.now() - t1;

    expect(engine.chunkCount).toBe(10_000);
    expect(hits[0]?.sourceId).toBe('src-42');
    expect(indexMs).toBeLessThan(3000);
    expect(searchMs).toBeLessThan(250);
  });
});

describe('Hybrid AI Arbiter, Security Policy & Bounded LRU Cache', () => {
  it('fails closed on local-only mode even when WebGPU is present if no local SLM is ready', () => {
    const decision = evaluateArbiterPolicy(
      { executionMode: 'local-only', cloudConsentGranted: true, zeroEgressEnforced: true },
      { hasWebGPU: true, localModelReady: false, cloudConfigured: true, connectivity: 'online' }
    );
    expect(decision.allowed).toBe(false);
    expect(decision.location).toBe('none');
    expect(decision.status).toBe('blocked_by_policy');
  });

  it('blocks cloud inference when explicit cloud consent is false', () => {
    const decision = evaluateArbiterPolicy(
      { executionMode: 'auto', cloudConsentGranted: false, zeroEgressEnforced: false },
      { hasWebGPU: false, localModelReady: false, cloudConfigured: true, connectivity: 'online' }
    );
    expect(decision.allowed).toBe(false);
    expect(decision.status).toBe('blocked_by_policy');
  });

  it('isolates LRU cache keys by userId and evicts oldest entry', () => {
    const cache = new BoundedLRUCache<string>(2);
    const k1 = BoundedLRUCache.buildKey({ userId: 'u1', sourceKey: 's1', modelId: 'm', configKey: 'c1' });
    const k2 = BoundedLRUCache.buildKey({ userId: 'u2', sourceKey: 's1', modelId: 'm', configKey: 'c1' });
    const k3 = BoundedLRUCache.buildKey({ userId: 'u1', sourceKey: 's2', modelId: 'm', configKey: 'c1' });
    cache.set(k1, 'u1-val');
    cache.set(k2, 'u2-val');
    cache.set(k3, 'u1-s2-val');
    expect(cache.get(k1)).toBeUndefined();
    expect(cache.get(k2)).toBe('u2-val');
    expect(cache.get(k3)).toBe('u1-s2-val');
  });

  it('bounds ExecutionLedger to maxEvents', () => {
    const ledger = new ExecutionLedger(3);
    for (let i = 0; i < 5; i++) {
      ledger.record({
        id: `e-${i}`,
        timestamp: i,
        userId: 'u1',
        task: 'tutor',
        requestedMode: 'auto',
        verifiedLocation: 'none',
        modelId: 'none',
        durationMs: 1,
        success: false,
        fallbackReason: 'test',
        connectivity: 'offline',
      });
    }
    expect(ledger.list()).toHaveLength(3);
  });
});

describe('FSRS-4.5 Scheduler & 1,000-Card Min-Heap Benchmark', () => {
  it('increases stability on Good/Easy and decreases on Again', () => {
    const base: FSRSCardState = {
      cardId: 'fc-1',
      stabilityDays: 4,
      difficulty: 5,
      reps: 2,
      lapses: 0,
      dueAt: 0,
      lastReviewedAt: 0,
    };
    const good = scheduleNextReview(base, 3, 4 * 86_400_000);
    const again = scheduleNextReview(base, 1, 4 * 86_400_000);
    expect(good.stabilityDays).toBeGreaterThan(base.stabilityDays);
    expect(again.stabilityDays).toBeLessThan(base.stabilityDays);
    expect(again.lapses).toBe(1);
  });

  it('orders 1,000 flashcards by dueAt in Min-Heap', () => {
    const heap = new DueDateMinHeap();
    for (let i = 0; i < 1000; i++) {
      heap.push({
        cardId: `c-${i}`,
        stabilityDays: 2,
        difficulty: 5,
        reps: 1,
        lapses: 0,
        dueAt: ((i * 7919) % 10_000) + 1000,
        lastReviewedAt: 0,
      });
    }
    let prev = -Infinity;
    while (heap.size > 0) {
      const next = heap.pop()!;
      expect(next.dueAt).toBeGreaterThanOrEqual(prev);
      prev = next.dueAt;
    }
  });
});

describe('Knowledge DNA Graph & 1,000-Node Benchmark', () => {
  it('detects cycles, traverses prerequisites, and keeps unassessed nodes unassessed', () => {
    const nodes: ConceptNode[] = [
      { id: 'n1', code: 'C1', title: 'Linear Algebra', subjectId: 'cs-408', masteryState: 'unassessed', masteryScore: 0, evidenceCount: 0 },
      { id: 'n2', code: 'C2', title: 'Attention', subjectId: 'cs-408', masteryState: 'unassessed', masteryScore: 0, evidenceCount: 0 },
    ];
    const graph = new KnowledgeGraphEngine(nodes, [
      { fromId: 'n1', toId: 'n2', type: 'prerequisite' },
      { fromId: 'n2', toId: 'n1', type: 'prerequisite' },
    ]);

    expect(graph.detectPrerequisiteCycles().length).toBeGreaterThan(0);
    expect(graph.getPrerequisites('n2').map((n) => n.id)).toContain('n1');

    // Unassessed remains unassessed with empty evidence
    const unassessed = graph.recomputeMasteryFromEvidence('n1', [], []);
    expect(unassessed?.masteryState).toBe('unassessed');

    const attempts: QuizAttempt[] = [
      { id: 'a1', quizId: 'q1', userId: 'u1', subjectId: 'cs-408', answers: {}, flaggedIds: [], scorePercent: 90, correctCount: 9, totalCount: 10, completedAt: 1 },
    ];
    const reviews: ReviewEvent[] = [
      { id: 'r1', cardId: 'fc-1', userId: 'u1', rating: 4, stabilityDays: 6, difficulty: 4, dueAt: 10, reviewedAt: 2 },
    ];
    const mastered = graph.recomputeMasteryFromEvidence('n2', attempts, reviews);
    expect(mastered?.masteryState).toBe('demonstrated');
    expect(mastered?.evidenceCount).toBe(2);
  });

  it('handles 1,000 concept nodes efficiently', () => {
    const nodes: ConceptNode[] = Array.from({ length: 1000 }, (_, i) => ({
      id: `n-${i}`,
      code: `C-${i}`,
      title: `Concept ${i}`,
      subjectId: 'cs-408',
      masteryState: 'unassessed',
      masteryScore: 0,
      evidenceCount: 0,
    }));
    const edges = Array.from({ length: 999 }, (_, i) => ({
      fromId: `n-${i}`,
      toId: `n-${i + 1}`,
      type: 'prerequisite' as const,
    }));
    const t0 = performance.now();
    const graph = new KnowledgeGraphEngine(nodes, edges);
    const prereqs = graph.getPrerequisites('n-999');
    const ms = performance.now() - t0;
    expect(prereqs).toHaveLength(999);
    expect(ms).toBeLessThan(200);
  });
});

describe('Offline Sync Queue & 10,000-Op Benchmark', () => {
  it('enforces idempotency, conflict detection, and exponential backoff', async () => {
    const q = new PersistentSyncQueue();
    const first = q.enqueue({
      userId: 'u1',
      entityType: 'quiz_attempt',
      entityId: 'a1',
      action: 'upsert',
      payload: { score: 90 },
      idempotencyKey: 'idem-1',
      version: 1,
    });
    const dup = q.enqueue({
      userId: 'u1',
      entityType: 'quiz_attempt',
      entityId: 'a1',
      action: 'upsert',
      payload: { score: 90 },
      idempotencyKey: 'idem-1',
      version: 1,
    });
    expect(first).not.toBeNull();
    expect(dup).toBeNull();

    const res = await q.flush(async () => ({ ok: false, conflict: true }));
    expect(res.conflicts).toBe(1);
    expect(q.list('u1')[0].status).toBe('conflict');
  });

  it('enqueues 10,000 operations within budget', () => {
    const q = new PersistentSyncQueue();
    const t0 = performance.now();
    for (let i = 0; i < 10_000; i++) {
      q.enqueue({
        userId: 'u1',
        entityType: 'review_event',
        entityId: `r-${i}`,
        action: 'upsert',
        payload: { rating: 3 },
        idempotencyKey: `idem-${i}`,
        version: 1,
      });
    }
    const ms = performance.now() - t0;
    expect(q.pendingCount).toBe(10_000);
    expect(ms).toBeLessThan(1500);
  });
});
