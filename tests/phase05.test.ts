import { describe, expect, it } from 'vitest';
import { INITIAL_QUIZ_QUESTIONS } from '../src/data/mockData';
import { DomainEventBus } from '../src/services/domainEvents';
import { evaluateArbiterPolicy } from '../src/services/hybridArbiter';
import { ingestSourceInput } from '../src/services/ingestionEngine';
import { KnowledgeGraphEngine } from '../src/services/knowledgeGraphEngine';
import { BoundedLRUCache } from '../src/services/lruCache';
import { MultiTabCoordinator } from '../src/services/multiTabSync';
import { PersistentSyncQueue } from '../src/services/offlineStorage';
import { computeRemainingSeconds, scoreQuizAttempt } from '../src/services/quizEngine';
import { BM25RetrievalEngine } from '../src/services/retrievalEngine';

describe('DomainEventBus & Deduplication', () => {
  it('emits typed events and deduplicates repeated eventIds', () => {
    const bus = new DomainEventBus(10);
    let count = 0;
    const unsub = bus.subscribe('QuizCompleted', () => {
      count++;
    });

    const first = bus.emit('QuizCompleted', { score: 90 }, { eventId: 'ev-fixed-1', correlationId: 'corr-1' });
    const dup = bus.emit('QuizCompleted', { score: 90 }, { eventId: 'ev-fixed-1' });
    unsub();

    expect(first).not.toBeNull();
    expect(dup).toBeNull();
    expect(count).toBe(1);
    expect(bus.getHistory()).toHaveLength(1);
  });
});

describe('Timestamp Quiz Timer & Single-Pass Scoring (Scenario D)', () => {
  it('computes remaining seconds from wall-clock deadline across sleep/background drift', () => {
    const now = 1_700_000_000_000;
    const deadline = now + 120_000;
    expect(computeRemainingSeconds(deadline, now)).toBe(120);
    expect(computeRemainingSeconds(deadline, now + 45_000)).toBe(75);
    expect(computeRemainingSeconds(deadline, now + 200_000)).toBe(0);
  });

  it('scores quiz in a single pass with topic breakdown', () => {
    const answers: Record<string, string> = {};
    for (const q of INITIAL_QUIZ_QUESTIONS) {
      answers[q.id] = q.correctOptionId;
    }
    const { attempt, topicBreakdown } = scoreQuizAttempt({
      quizId: 'q-04',
      userId: 'u1',
      subjectId: 'cs-408',
      questions: INITIAL_QUIZ_QUESTIONS,
      answers,
      flaggedIds: ['q-1'],
    });
    expect(attempt.scorePercent).toBe(100);
    expect(attempt.correctCount).toBe(INITIAL_QUIZ_QUESTIONS.length);
    expect(topicBreakdown.size).toBeGreaterThan(0);
  });
});

describe('Scenario A: Ingest -> BM25 Index -> Quiz -> Knowledge DNA Update', () => {
  it('propagates real ingested source and quiz evidence to Knowledge DNA', async () => {
    const existingHashes = new Set<string>();
    const ingested = await ingestSourceInput({
      userId: 'u1',
      subjectId: 'cs-408',
      title: 'Attention_Notes.md',
      fileType: 'Markdown',
      rawText: 'Scaled dot-product attention stabilizes softmax gradients by 1/sqrt(d_k).',
      existingHashes,
    });
    expect(ingested.ok).toBe(true);

    const retrieval = new BM25RetrievalEngine();
    retrieval.addChunks(ingested.chunks);
    const hits = retrieval.search('softmax gradients', { topK: 1 });
    expect(hits).toHaveLength(1);

    const { attempt } = scoreQuizAttempt({
      quizId: 'q-04',
      userId: 'u1',
      subjectId: 'cs-408',
      questions: INITIAL_QUIZ_QUESTIONS,
      answers: { [INITIAL_QUIZ_QUESTIONS[0].id]: INITIAL_QUIZ_QUESTIONS[0].correctOptionId },
      flaggedIds: [],
    });

    const graph = new KnowledgeGraphEngine([
      {
        id: 'n-softmax',
        code: 'ATT-02',
        title: 'Softmax Scaling',
        subjectId: 'cs-408',
        masteryState: 'unassessed',
        masteryScore: 0,
        evidenceCount: 0,
      },
    ]);
    const updated = graph.recomputeMasteryFromEvidence('n-softmax', [attempt], []);
    expect(updated?.evidenceCount).toBe(1);
    expect(updated?.masteryState).not.toBe('unassessed');
  });
});

describe('Scenario C & H: Privacy Enforcement, Multi-Tab & Account Isolation', () => {
  it('blocks cloud inference immediately under local-only policy', () => {
    const decision = evaluateArbiterPolicy(
      { executionMode: 'local-only', cloudConsentGranted: true, zeroEgressEnforced: true },
      { hasWebGPU: true, localModelReady: false, cloudConfigured: true, connectivity: 'online' }
    );
    expect(decision.allowed).toBe(false);
    expect(decision.location).toBe('none');
  });

  it('isolates cache and sync queues per account', () => {
    const cache = new BoundedLRUCache<string>(4);
    const kA = BoundedLRUCache.buildKey({ userId: 'user-A', sourceKey: 's1', modelId: 'm', configKey: 'c' });
    const kB = BoundedLRUCache.buildKey({ userId: 'user-B', sourceKey: 's1', modelId: 'm', configKey: 'c' });
    cache.set(kA, 'secret-A');
    expect(cache.get(kB)).toBeUndefined();

    const syncQ = new PersistentSyncQueue();
    syncQ.enqueue({
      userId: 'user-A',
      entityType: 'quiz_attempt',
      entityId: 'q1',
      action: 'upsert',
      payload: {},
      idempotencyKey: 'k-user-a',
      version: 1,
    });
    expect(syncQ.list('user-B')).toHaveLength(0);
    expect(syncQ.list('user-A')).toHaveLength(1);
  });

  it('handles MultiTabCoordinator safely in environments without BroadcastChannel', () => {
    const coord = new MultiTabCoordinator();
    const unsub = coord.subscribe(() => {});
    coord.broadcast({ kind: 'connectivity', status: 'offline' });
    unsub();
    coord.close();
    expect(coord.id).toContain('tab-');
  });
});
