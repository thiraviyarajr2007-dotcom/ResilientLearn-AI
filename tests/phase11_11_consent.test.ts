import { describe, expect, it } from 'vitest';
import { ThinkingLevel } from 'firebase/ai';
import { HybridAIService } from '../src/services/aiService';
import { evaluateArbiterPolicy } from '../src/services/hybridArbiter';
import { buildSafeGenerationConfig } from '../src/services/modelConfig';
import { BM25RetrievalEngine } from '../src/services/retrievalEngine';
import { getUserStorageKey, loadPersistedState, savePersistedState } from '../src/storage/persistence';
import { generateQuizFromSources, scoreQuizAttempt } from '../src/services/quizEngine';

describe('Phase 11.11 — Cloud Consent Isolation & Gemini 3.5 Config', () => {
  it('blocks cloud transmission of study context when cloudConsentGranted is false even in cloud mode', async () => {
    const retrieval = new BM25RetrievalEngine();
    retrieval.addChunks([
      {
        chunkId: 'c1',
        sourceId: 's1',
        sourceTitle: 'Secret Notes',
        page: 1,
        startOffset: 0,
        endOffset: 50,
        text: 'Confidential binary search proof and personal study notes.',
      },
    ]);
    const ai = new HybridAIService(retrieval);

    const res = await ai.execute(
      {
        requestId: 'req-consent-block',
        userId: 'user-a',
        task: 'tutor',
        prompt: 'Explain binary search',
        sourceIds: ['s1'],
        policy: {
          executionMode: 'cloud',
          cloudConsentGranted: false,
          zeroEgressEnforced: false,
        },
      },
      'online'
    );

    expect(res.ok).toBe(false);
    expect(res.status).toBe('blocked_by_policy');
    expect(res.executionLocation).toBe('none');
  });

  it('isolates persisted cloudConsentGranted per userId and defaults new accounts to false', () => {
    const store = new Map<string, string>();
    Object.defineProperty(globalThis, 'window', {
      value: {
        localStorage: {
          getItem: (k: string) => store.get(k) ?? null,
          setItem: (k: string, v: string) => {
            store.set(k, v);
          },
          removeItem: (k: string) => {
            store.delete(k);
          },
        },
      },
      configurable: true,
    });

    savePersistedState(
      {
        activeSubjectId: 'dsa',
        selectedSourceIds: [],
        activeLibrarySourceId: 'src-1',
        executionMode: 'auto',
        connectivity: 'online',
        zeroEgressActive: false,
        cloudConsentGranted: true,
        reducedMotion: false,
        highContrast: false,
        mathEngine: 'katex',
        quizAnswers: {},
        quizFlaggedIds: [],
        quizCurrentIndex: 0,
        quizSubmitted: false,
        flashcardRatings: {},
        flashcardCurrentIndex: 0,
      },
      'user-alpha'
    );

    expect(getUserStorageKey('user-alpha')).not.toBe(getUserStorageKey('user-beta'));
    expect(loadPersistedState('user-alpha').cloudConsentGranted).toBe(true);
    expect(loadPersistedState('user-beta').cloudConsentGranted).toBeUndefined();

    // Strict Private Mode always overrides even if consent were true
    const decision = evaluateArbiterPolicy(
      { executionMode: 'cloud', cloudConsentGranted: true, zeroEgressEnforced: true },
      { hasWebGPU: false, localModelReady: false, cloudConfigured: true, connectivity: 'online' }
    );
    expect(decision.allowed).toBe(false);
    expect(decision.status).toBe('blocked_by_policy');
  });

  it('uses thinkingLevel on Gemini 3.5 Flash-Lite and never sets both thinkingBudget and thinkingLevel', () => {
    const cfg35 = buildSafeGenerationConfig('gemini-3.5-flash-lite', {
      temperature: 0.2,
      maxOutputTokens: 1024,
      thinkingBudget: 1024,
      thinkingLevel: ThinkingLevel.LOW,
    });
    expect(cfg35.thinkingConfig?.thinkingLevel).toBe(ThinkingLevel.LOW);
    expect(cfg35.thinkingConfig?.thinkingBudget).toBeUndefined();

    const cfg25 = buildSafeGenerationConfig('gemini-2.5-flash', {
      temperature: 0.2,
      maxOutputTokens: 1024,
      thinkingBudget: 512,
      thinkingLevel: ThinkingLevel.LOW,
    });
    expect(cfg25.thinkingConfig?.thinkingBudget).toBe(512);
    expect(cfg25.thinkingConfig?.thinkingLevel).toBeUndefined();
  });

  it('delivers requested 10 quiz questions even with fewer source chunks and scores 0 answers as 0%', () => {
    const session = generateQuizFromSources({
      title: 'Binary Search Quiz',
      subjectId: 'dsa',
      difficulty: 'Intermediate',
      questionCount: 10,
      durationSec: 600,
      chunks: [
        {
          chunkId: 'c1',
          sourceId: 's1',
          sourceTitle: 'Algorithms',
          page: 1,
          startOffset: 0,
          endOffset: 40,
          text: 'Binary search halves the sorted interval.',
        },
      ],
      fallbackQuestions: [],
    });
    expect(session.questions.length).toBe(10);

    const { attempt } = scoreQuizAttempt({
      quizId: session.id,
      userId: 'user-a',
      subjectId: 'dsa',
      questions: session.questions,
      answers: {},
      flaggedIds: [],
    });
    expect(attempt.correctCount).toBe(0);
    expect(attempt.scorePercent).toBe(0);
  });
});
