import { describe, expect, it } from 'vitest';
import { INITIAL_QUIZ_QUESTIONS } from '../src/data/mockData';
import { chunkPages } from '../src/services/ingestionEngine';
import { generateQuizFromSources } from '../src/services/quizEngine';
import { BM25RetrievalEngine, tokenize } from '../src/services/retrievalEngine';
import { getUserStorageKey } from '../src/storage/persistence';
import { getUserScopedOfflineKey } from '../src/services/offlineStorage';

describe('Phase 10 — Multilingual BM25, Page Citations, Dynamic Quiz & User Isolation', () => {
  it('tokenizes English, Tamil, and Japanese text with Unicode normalization', () => {
    const enTokens = tokenize('Scaled Dot-Product Attention');
    expect(enTokens).toContain('scaled');
    expect(enTokens).toContain('attention');

    const taTokens = tokenize('தமிழ் கற்றல் தளம்');
    expect(taTokens.length).toBeGreaterThanOrEqual(2);

    const jaTokens = tokenize('機械学習と自然言語処理');
    expect(jaTokens.length).toBeGreaterThanOrEqual(2);
  });

  it('BM25RetrievalEngine indexes multilingual chunks and cleans vocabulary in O(T) on removeSource', () => {
    const engine = new BM25RetrievalEngine();
    const pages = [
      'தமிழ் மொழியில் இயந்திர கற்றல் அடிப்படைகள்',
      '機械学習アルゴリズムの基礎と応用',
    ];
    const chunks = chunkPages(pages, {
      sourceId: 'src-multi-1',
      sourceTitle: 'Multilingual Notes',
    });

    expect(chunks.length).toBe(2);
    expect(chunks[0].page).toBe(1);
    expect(chunks[1].page).toBe(2);

    engine.addChunks(chunks);
    expect(engine.chunkCount).toBe(2);
    expect(engine.vocabularySize).toBeGreaterThan(0);

    const taHits = engine.search('தமிழ்', { topK: 2 });
    expect(taHits).toHaveLength(1);
    expect(taHits[0].page).toBe(1);

    engine.removeSource('src-multi-1');
    expect(engine.chunkCount).toBe(0);
    expect(engine.vocabularySize).toBe(0);
  });

  it('generateQuizFromSources builds grounded unique quizzes from indexed chunks', () => {
    const chunks = chunkPages(
      ['Transformers use scaled dot-product attention divided by sqrt(d_k) to stabilize gradients.'],
      { sourceId: 'src-attn', sourceTitle: 'Attention Paper' }
    );
    const session = generateQuizFromSources({
      title: 'Attention Check',
      subjectId: 'cs-408',
      difficulty: 'Rigorous / Graduate',
      questionCount: 3,
      durationSec: 600,
      chunks,
      fallbackQuestions: INITIAL_QUIZ_QUESTIONS,
      nowMs: 123456,
    });

    expect(session.id).toContain('quiz-123456');
    expect(session.questions).toHaveLength(3);
    expect(session.questions[0].sourceCitation.sourceTitle).toBe('Attention Paper');
    expect(session.questions[0].sourceCitation.anchor).toContain('p.1');
  });

  it('getUserStorageKey isolates persisted state keys per userId', () => {
    const guestKey = getUserStorageKey('guest-local');
    const userAKey = getUserStorageKey('uid-alice-123');
    const userBKey = getUserStorageKey('uid-bob-456');
    expect(guestKey).not.toBe(userAKey);
    expect(userAKey).not.toBe(userBKey);
  });

  it('uses separate offline database keys for guest and authenticated owners', () => {
    const guestDocumentKey = getUserScopedOfflineKey('guest-local', 'source-1');
    const accountDocumentKey = getUserScopedOfflineKey('uid-alice', 'source-1');
    expect(guestDocumentKey).not.toBe(accountDocumentKey);
    expect(getUserScopedOfflineKey('uid-alice', 'chunk-1')).not.toBe(
      getUserScopedOfflineKey('uid-bob', 'chunk-1')
    );
  });
});
