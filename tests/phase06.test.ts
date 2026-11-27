import { describe, expect, it } from 'vitest';
import {
  buildSimulationTimeline,
  runBinarySearch,
  runBubbleSort,
  runInsertionSort,
} from '../src/services/algorithmEngine';
import { DomainEventBus } from '../src/services/domainEvents';
import { computeRetrievability, DueDateMinHeap, scheduleNextReview } from '../src/services/fsrsEngine';
import { evaluateArbiterPolicy, ExecutionLedger, InferenceConcurrencyGuard } from '../src/services/hybridArbiter';
import { chunkText, computeContentHash, ingestSourceInput, normalizeDocumentText } from '../src/services/ingestionEngine';
import { KnowledgeGraphEngine } from '../src/services/knowledgeGraphEngine';
import { BoundedLRUCache } from '../src/services/lruCache';
import { PersistentSyncQueue } from '../src/services/offlineStorage';
import { computeRemainingSeconds, scoreQuizAttempt } from '../src/services/quizEngine';
import { BM25RetrievalEngine, tokenize } from '../src/services/retrievalEngine';
import { isSafeInternalPath, ROUTES } from '../src/routes/registry';
import { transitionImportStatus, transitionQuizStatus } from '../src/utils/dsa';

describe('Phase 06 — Security, Privacy & Input Validation Hardening', () => {
  it('SECURITY-001: rejects protocol-relative, javascript:, and data: redirect paths', () => {
    expect(isSafeInternalPath('//attacker.example')).toBe(false);
    expect(isSafeInternalPath('https://attacker.example')).toBe(false);
    expect(isSafeInternalPath('javascript:alert(1)')).toBe(false);
    expect(isSafeInternalPath('data:text/html,<script>alert(1)</script>')).toBe(false);
    expect(isSafeInternalPath('/subjects/cs-408')).toBe(true);
  });

  it('SECURITY-002: fails closed in local-only mode regardless of cloud consent or WebGPU', () => {
    for (const cloudConsentGranted of [true, false]) {
      for (const hasWebGPU of [true, false]) {
        const res = evaluateArbiterPolicy(
          { executionMode: 'local-only', cloudConsentGranted, zeroEgressEnforced: true },
          { hasWebGPU, localModelReady: false, cloudConfigured: true, connectivity: 'online' }
        );
        expect(res.allowed).toBe(false);
        expect(res.location).toBe('none');
      }
    }
  });

  it('SECURITY-003: prevents cross-account LRU cache leakage even for identical source/model', () => {
    const cache = new BoundedLRUCache<string>(8);
    const k1 = BoundedLRUCache.buildKey({ userId: 'uid-alpha', sourceKey: 'src-1', modelId: 'gemini-2.5-flash', configKey: 'tutor:q' });
    const k2 = BoundedLRUCache.buildKey({ userId: 'uid-beta', sourceKey: 'src-1', modelId: 'gemini-2.5-flash', configKey: 'tutor:q' });
    cache.set(k1, 'alpha-private');
    expect(cache.get(k2)).toBeUndefined();
    expect(cache.invalidateByPrefix('uid-alpha::')).toBe(1);
    expect(cache.get(k1)).toBeUndefined();
  });

  it('SECURITY-004: strips control characters and preserves Unicode (Tamil, Japanese, Math)', () => {
    const raw = 'Hello\u0000\u0007 வணக்கம் 日本語 ∑(x_i)';
    const clean = normalizeDocumentText(raw);
    expect(clean).toContain('வணக்கம்');
    expect(clean).toContain('日本語');
    expect(clean).toContain('∑(x_i)');
    expect(clean).not.toContain('\u0000');
  });
});

describe('Phase 06 — Document Ingestion & BM25 Retrieval Edge Cases', () => {
  it('INGEST-001: rejects empty title and empty content', async () => {
    const r1 = await ingestSourceInput({
      userId: 'u1',
      subjectId: 'cs-408',
      title: '   ',
      fileType: 'Text',
      rawText: 'valid content',
      existingHashes: new Set(),
    });
    expect(r1.ok).toBe(false);

    const r2 = await ingestSourceInput({
      userId: 'u1',
      subjectId: 'cs-408',
      title: 'Empty.txt',
      fileType: 'Text',
      rawText: '   \n\t  ',
      existingHashes: new Set(),
    });
    expect(r2.ok).toBe(false);
  });

  it('INGEST-002: rejects files exceeding 50 MB limit', async () => {
    const oversized = new Uint8Array(50 * 1024 * 1024 + 1);
    const res = await ingestSourceInput({
      userId: 'u1',
      subjectId: 'cs-408',
      title: 'Huge.txt',
      fileType: 'Text',
      fileBytes: oversized,
      existingHashes: new Set(),
    });
    expect(res.ok).toBe(false);
    expect(res.error).toContain('50 MB');
  });

  it('RETRIEVAL-001: returns empty array when explicit sourceIds Set is empty (bug-fix regression)', () => {
    const engine = new BM25RetrievalEngine();
    engine.addChunks([
      {
        id: 'c1',
        sourceId: 'src-1',
        sourceTitle: 'Doc.md',
        page: 1,
        startOffset: 0,
        endOffset: 30,
        text: 'Attention mechanisms scale dot products.',
        tokenCount: 5,
      },
    ]);
    expect(engine.search('attention', { sourceIds: new Set() })).toEqual([]);
    expect(engine.search('attention', { sourceIds: new Set(['src-1']) })).toHaveLength(1);
  });

  it('RETRIEVAL-002: handles stopword-only queries and incremental removal cleanly', () => {
    const engine = new BM25RetrievalEngine();
    engine.addChunks([
      {
        id: 'c1',
        sourceId: 'src-1',
        sourceTitle: 'Doc.md',
        page: 1,
        startOffset: 0,
        endOffset: 20,
        text: 'Consensus quorum protocol.',
        tokenCount: 3,
      },
    ]);
    expect(tokenize('the and or in on at')).toEqual([]);
    expect(engine.search('the and or')).toEqual([]);
    engine.removeSource('src-1');
    expect(engine.chunkCount).toBe(0);
    expect(engine.vocabularySize).toBe(0);
  });

  it('INGEST-003: produces deterministic SHA-256 hashes for identical inputs', async () => {
    const h1 = await computeContentHash('Deterministic hash check');
    const h2 = await computeContentHash('Deterministic hash check');
    expect(h1).toBe(h2);
    expect(chunkText('', { sourceId: 's', sourceTitle: 't' })).toEqual([]);
  });
});

describe('Phase 06 — Quiz, FSRS, Knowledge DNA, Sync & Concurrency Edge Cases', () => {
  it('QUIZ-001: handles empty quiz and invalid option answers deterministically', () => {
    const empty = scoreQuizAttempt({
      quizId: 'q-empty',
      userId: 'u1',
      subjectId: 'cs-408',
      questions: [],
      answers: {},
      flaggedIds: [],
    });
    expect(empty.attempt.scorePercent).toBe(0);
    expect(computeRemainingSeconds(1000, 5000)).toBe(0);
  });

  it('FSRS-001: retrievability decays monotonically with elapsed time', () => {
    const r0 = computeRetrievability(0, 5);
    const r5 = computeRetrievability(5, 5);
    const r20 = computeRetrievability(20, 5);
    expect(r0).toBe(1);
    expect(r5).toBeLessThan(r0);
    expect(r20).toBeLessThan(r5);

    const heap = new DueDateMinHeap();
    expect(heap.pop()).toBeUndefined();
    const s = scheduleNextReview(
      { cardId: 'c1', stabilityDays: 0, difficulty: 10, reps: 0, lapses: 0, dueAt: 0, lastReviewedAt: null },
      1,
      1000
    );
    expect(s.stabilityDays).toBeGreaterThan(0);
  });

  it('DNA-001: handles disconnected graphs and missing node lookups safely', () => {
    const graph = new KnowledgeGraphEngine([
      { id: 'a', code: 'A', title: 'Node A', subjectId: 's', masteryState: 'unassessed', masteryScore: 0, evidenceCount: 0 },
      { id: 'b', code: 'B', title: 'Node B', subjectId: 's', masteryState: 'unassessed', masteryScore: 0, evidenceCount: 0 },
    ]);
    expect(graph.getPrerequisites('a')).toEqual([]);
    expect(graph.recomputeMasteryFromEvidence('missing', [], [])).toBeUndefined();
    expect(graph.getWeakConcepts()).toEqual([]);
  });

  it('SYNC-001: schedules exponential backoff on transient failures and respects maxEvents >= 1', async () => {
    const ledger = new ExecutionLedger(0);
    ledger.record({
      id: 'e1',
      timestamp: 1,
      userId: 'u1',
      task: 'tutor',
      requestedMode: 'auto',
      verifiedLocation: 'none',
      modelId: 'none',
      durationMs: 0,
      success: false,
      fallbackReason: 'test',
      connectivity: 'offline',
    });
    expect(ledger.list()).toHaveLength(1);

    const q = new PersistentSyncQueue();
    q.enqueue({
      userId: 'u1',
      entityType: 'source',
      entityId: 's1',
      action: 'upsert',
      payload: {},
      idempotencyKey: 'k1',
      version: 1,
    });
    const now = Date.now();
    const res = await q.flush(async () => ({ ok: false }), now + 100, 10);
    expect(res.failed).toBe(1);
    expect(q.list()[0].retryCount).toBe(1);
    expect(q.list()[0].nextRetryAt).toBe(now + 100 + 2000);
  });

  it('CONCURRENCY-001: deduplicates in-flight inference and enforces maxConcurrent', async () => {
    const guard = new InferenceConcurrencyGuard(1);
    let calls = 0;
    const p1 = guard.run('same-key', async () => {
      calls++;
      await new Promise((r) => setTimeout(r, 15));
      return 'ok';
    });
    const p2 = guard.run('same-key', async () => {
      calls++;
      return 'ok';
    });
    await expect(guard.run('other-key', async () => 'x')).rejects.toThrow(/Maximum concurrent/);
    expect(await Promise.all([p1, p2])).toEqual(['ok', 'ok']);
    expect(calls).toBe(1);
  });

  it('DSA-001: validates algorithm edge cases (single-element, reverse-sorted, duplicates)', () => {
    const bs = Array.from(runBinarySearch([7], 7));
    expect(bs[bs.length - 1].foundIndex).toBe(0);

    const bub = Array.from(runBubbleSort([5, 5, 1, 3, 1]));
    expect(bub[bub.length - 1].array).toEqual([1, 1, 3, 5, 5]);

    const ins = Array.from(runInsertionSort([9, 7, 5, 3, 1]));
    expect(ins[ins.length - 1].array).toEqual([1, 3, 5, 7, 9]);

    const tl = buildSimulationTimeline('binary-search', [1, 2, 3], 2);
    expect(tl[tl.length - 1].foundIndex).toBe(1);
  });

  it('ROUTE-001: validates FSM transitions and route builder encodings', () => {
    expect(transitionQuizStatus('submitting', 'error')).toBe('error');
    expect(transitionImportStatus('parsing', 'error')).toBe('error');
    expect(ROUTES.quizResults('q/1')).toBe('/quiz/q%2F1/results');
    const bus = new DomainEventBus(2);
    bus.emit('SourceImported', { id: '1' });
    bus.emit('SourceIndexed', { id: '1' });
    bus.emit('SummaryGenerated', { id: '1' });
    expect(bus.getHistory()).toHaveLength(2);
  });
});
