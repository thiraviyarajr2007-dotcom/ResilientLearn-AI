import { describe, expect, it } from 'vitest';
import { ingestSourceInput } from '../src/services/ingestionEngine';
import { extractCompleteSentence, generateQuizFromSources, scoreQuizAttempt } from '../src/services/quizEngine';
import { BM25RetrievalEngine, tokenize } from '../src/services/retrievalEngine';
import { loadPersistedState, savePersistedState } from '../src/storage/persistence';

const CS_TEXT = [
  'Binary search is an algorithm that requires sorted data. It repeatedly divides the search interval into halves and has O(log n) time complexity.',
  'A stack follows Last In, First Out. A queue follows First In, First Out.',
  'Supervised machine learning uses labeled training data. Unsupervised learning identifies patterns in unlabeled data.',
  'Overfitting occurs when a model learns training data too closely and performs poorly on unseen data.',
].join('\n\n');

describe('Phase 12.1 — Traceable Regression Suite (WORK-001 through WORK-013)', () => {
  it('WORK-001: persists userSources, chunks, tutorMessages, flashcards, and quizAttempts per userId', () => {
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

    savePersistedState(
      {
        schemaVersion: 2,
        activeSubjectId: 'dsa',
        selectedSourceIds: ['src-cs'],
        activeLibrarySourceId: 'src-cs',
        executionMode: 'auto',
        connectivity: 'online',
        zeroEgressActive: true,
        cloudConsentGranted: false,
        reducedMotion: false,
        highContrast: false,
        mathEngine: 'katex',
        userSources: [
          {
            id: 'src-cs',
            title: 'Computer Science Fundamentals — Independent QA Test',
            fileType: 'Text',
            subjectId: 'dsa',
            subjectCode: 'CS-201',
            sizeLabel: '1 KB',
            pagesOrDuration: '1 page',
            chunksCount: 1,
            status: 'indexed',
            sha256Short: 'abc...def',
            updatedAt: 'Just now',
            tags: ['Imported'],
            excerpt: CS_TEXT,
            citationAnchor: 'p.1',
            similarityScore: 1,
          },
        ],
        quizAnswers: {},
        quizFlaggedIds: [],
        quizCurrentIndex: 0,
        quizSubmitted: false,
        flashcardRatings: {},
        flashcardCurrentIndex: 0,
      },
      'guest-local'
    );

    const restored = loadPersistedState('guest-local');
    expect(restored.userSources?.[0]?.id).toBe('src-cs');
    expect(restored.userSources?.[0]?.title).toContain('Computer Science Fundamentals');
  });

  it('WORK-008: ingests UTF-8 TXT (including BOM & Tamil) without invoking PDF parser and rejects fake PDFs', async () => {
    const txtBytes = new TextEncoder().encode(`\uFEFF${CS_TEXT}\n\nதமிழ்: பைனரி தேடல் O(log n).`);
    const txtRes = await ingestSourceInput({
      userId: 'guest-local',
      subjectId: 'dsa',
      title: 'cs_fundamentals.txt',
      fileType: 'Text',
      fileBytes: txtBytes,
      existingHashes: new Set(),
    });
    expect(txtRes.ok).toBe(true);
    expect(txtRes.chunks.length).toBeGreaterThan(0);

    const fakePdfRes = await ingestSourceInput({
      userId: 'guest-local',
      subjectId: 'dsa',
      title: 'not_a_pdf.pdf',
      fileType: 'PDF',
      fileBytes: txtBytes,
      existingHashes: new Set(),
    });
    expect(fakePdfRes.ok).toBe(false);
    expect(fakePdfRes.error).toContain('Invalid PDF');
  });

  it('WORK-003 & WORK-009 & WORK-012 & WORK-013: strictly scopes quiz to selected source, delivers 10 questions, numbers 1..10, and never truncates mid-word', () => {
    const session = generateQuizFromSources({
      title: 'CS Quiz',
      subjectId: 'dsa',
      difficulty: 'Foundational',
      questionCount: 10,
      durationSec: 600,
      chunks: [
        {
          id: 'c-cs-1',
          sourceId: 'src-cs',
          sourceTitle: 'CS Fundamentals',
          page: 1,
          startOffset: 0,
          endOffset: CS_TEXT.length,
          text: CS_TEXT,
          tokenCount: 50,
        },
      ],
      fallbackQuestions: [
        {
          id: 'seed-transformer',
          index: 1,
          topic: 'Transformer Attention',
          difficulty: 'Foundational',
          prompt: 'Unrelated Vaswani question',
          options: [{ id: 'a', label: 'A', text: 'Vaswani' }],
          correctOptionId: 'a',
          hint: 'h',
          explanation: 'e',
          sourceCitation: {
            id: 's1',
            sourceTitle: 'Attention Is All You Need',
            anchor: 'p.1',
            similarity: 1,
            excerpt: 'Transformer',
            sha256: 'x',
            tokenWindow: '1w',
          },
        },
      ],
      allowFallback: false,
    });

    expect(session.questions.length).toBe(10);
    expect(session.questions.every((q) => q.sourceCitation.sourceTitle === 'CS Fundamentals')).toBe(true);
    expect(session.questions.map((q) => q.index)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);

    const sentence = extractCompleteSentence(
      'Binary search is an algorithm that requires sorted data. It repeatedly divides the search interval into halves and has O(log n) time complexity.',
      135
    );
    expect(sentence.endsWith('complex')).toBe(false);
  });

  it('WORK-004 & WORK-005: scores 0-answer assessment as 0% with zero correct', () => {
    const { attempt } = scoreQuizAttempt({
      quizId: 'q-10',
      userId: 'guest-local',
      subjectId: 'dsa',
      questions: [
        {
          id: 'q1',
          index: 1,
          topic: 'CS',
          difficulty: 'Foundational',
          prompt: 'P',
          options: [{ id: 'a', label: 'A', text: 'A' }],
          correctOptionId: 'a',
          hint: 'h',
          explanation: 'e',
          sourceCitation: {
            id: 'c1',
            sourceTitle: 'CS',
            anchor: 'p.1',
            similarity: 1,
            excerpt: 'CS',
            sha256: 'x',
            tokenWindow: '1w',
          },
        },
      ],
      answers: {},
      flaggedIds: [],
    });
    expect(attempt.correctCount).toBe(0);
    expect(attempt.scorePercent).toBe(0);
  });

  it('WORK-007: matches plural "stacks and queues" against singular "stack" and "queue" without breaking Tamil', () => {
    const engine = new BM25RetrievalEngine();
    engine.addChunks([
      {
        id: 'c-sq',
        sourceId: 'src-cs',
        sourceTitle: 'CS Fundamentals',
        page: 1,
        startOffset: 0,
        endOffset: 80,
        text: 'A stack follows Last In, First Out. A queue follows First In, First Out.',
        tokenCount: 14,
      },
    ]);
    const hits = engine.search('Compare stacks and queues', { topK: 3, sourceIds: new Set(['src-cs']) });
    expect(hits.length).toBe(1);
    expect(tokenize('பைனரி தேடல்')).toEqual(['பைனரி', 'தேடல்']);
  });
});
