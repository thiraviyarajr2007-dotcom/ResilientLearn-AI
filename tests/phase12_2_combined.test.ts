import { describe, expect, it } from 'vitest';
import { scheduleNextReview } from '../src/services/fsrsEngine';
import { BM25RetrievalEngine, tokenize } from '../src/services/retrievalEngine';
import { loadPersistedState, savePersistedState } from '../src/storage/persistence';

describe('Phase 12.2 — Combined ChatGPT + Gemini Audit Regression Suite', () => {
  it('GW-010 & GW-014: full-text BM25 search finds body terms and handles plurals + Tamil Unicode', () => {
    const engine = new BM25RetrievalEngine();
    engine.addChunks([
      {
        id: 'qa-1',
        sourceId: 'src-qa',
        sourceTitle: 'Module One Notes',
        page: 1,
        startOffset: 0,
        endOffset: 160,
        text: 'Binary search requires sorted data. A stack follows LIFO and a queue follows FIFO. Overfitting occurs when a model memorizes training data.',
        tokenCount: 24,
      },
    ]);

    expect(engine.search('binary search', { topK: 5 })[0]?.sourceId).toBe('src-qa');
    expect(engine.search('overfitting', { topK: 5 })[0]?.sourceId).toBe('src-qa');
    expect(engine.search('stacks and queues', { topK: 5 })[0]?.sourceId).toBe('src-qa');
    expect(tokenize('பைனரி தேடல் O(log n)')).toEqual(['பைனரி', 'தேடல்', 'log']);
  });

  it('GW-011 & GW-008: persists userSubjects, modulesBySubject, flashcards, and FSRS flashcardSchedule', () => {
    const store = new Map<string, string>();
    Object.defineProperty(globalThis, 'window', {
      value: {
        localStorage: {
          getItem: (k: string) => store.get(k) ?? null,
          setItem: (k: string, v: string) => store.set(k, v),
          removeItem: (k: string) => store.delete(k),
        },
      },
      configurable: true,
    });

    const nextFsrs = scheduleNextReview(
      {
        cardId: 'fc-1',
        stabilityDays: 2,
        difficulty: 5,
        reps: 1,
        lapses: 0,
        dueAt: Date.now(),
        lastReviewedAt: Date.now() - 86_400_000,
      },
      3
    );

    savePersistedState(
      {
        schemaVersion: 2,
        activeSubjectId: 'sub-ds',
        selectedSourceIds: [],
        activeLibrarySourceId: 'src-qa',
        executionMode: 'auto',
        connectivity: 'online',
        zeroEgressActive: true,
        cloudConsentGranted: false,
        reducedMotion: false,
        highContrast: false,
        mathEngine: 'katex',
        userSubjects: [
          {
            id: 'sub-ds',
            code: 'CS-301',
            title: 'Data Structures',
            term: 'Personal',
            track: 'Self-Paced',
            description: 'Isolated DS subject',
            masteryPercent: 0,
            statusLabel: 'New',
            sourcesCount: 0,
            conceptsMastered: 0,
            conceptsTotal: 0,
            flashcardsDue: 0,
            nextTopic: 'Stacks & Queues',
            accentVariant: 'primary',
          },
        ],
        modulesBySubject: {
          'sub-ds': [
            {
              id: 'mod-1',
              subjectId: 'sub-ds',
              num: 1,
              title: 'Trees & Graphs',
              mastery: 0,
              notes: 0,
              quizzes: 0,
              status: 'Active',
              tone: 'primary',
            },
          ],
        },
        flashcardSchedule: {
          'fc-1': {
            stabilityDays: nextFsrs.stabilityDays,
            difficulty: nextFsrs.difficulty,
            reps: nextFsrs.reps,
            lapses: nextFsrs.lapses,
            dueAt: nextFsrs.dueAt,
            lastReviewedAt: nextFsrs.lastReviewedAt,
          },
        },
        quizAnswers: {},
        quizFlaggedIds: [],
        quizCurrentIndex: 0,
        quizSubmitted: false,
        flashcardRatings: { 'fc-1': 3 },
        flashcardCurrentIndex: 1,
      },
      'guest-local'
    );

    const restored = loadPersistedState('guest-local');
    expect(restored.userSubjects?.[0]?.title).toBe('Data Structures');
    expect(restored.modulesBySubject?.['sub-ds']?.[0]?.title).toBe('Trees & Graphs');
    expect(restored.flashcardSchedule?.['fc-1']?.stabilityDays).toBeGreaterThan(2);
  });
});
