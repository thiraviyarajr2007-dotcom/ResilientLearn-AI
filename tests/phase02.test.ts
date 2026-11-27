import { describe, expect, it } from 'vitest';
import { INITIAL_SOURCES, SUBJECTS_DATA } from '../src/data/mockData';
import { SCREENS, getScreenByRoute } from '../src/data/navigation';
import { ROUTES, VALID_QUIZ_IDS, isSafeInternalPath } from '../src/routes/registry';
import {
  indexById,
  rankSearchItems,
  transitionImportStatus,
  transitionQuizStatus,
} from '../src/utils/dsa';

describe('Route Registry & Navigation Integrity', () => {
  it('registers all 30 canonical screens S01-S30', () => {
    expect(SCREENS).toHaveLength(30);
    const ids = new Set(SCREENS.map((s) => s.id));
    expect(ids.size).toBe(30);
  });

  it('builds dynamic routes with URI encoding', () => {
    expect(ROUTES.subject('cs-408')).toBe('/subjects/cs-408');
    expect(ROUTES.summarize('src-vaswani')).toBe('/summarize/src-vaswani');
    expect(ROUTES.quiz('q-04')).toBe('/quiz/q-04');
    expect(ROUTES.quizResults('q-04')).toBe('/quiz/q-04/results');
    expect(ROUTES.subject('a b')).toBe('/subjects/a%20b');
  });

  it('resolves dynamic routes and rejects unknown routes', () => {
    expect(getScreenByRoute('/subjects/cs-452')?.id).toBe('S06');
    expect(getScreenByRoute('/summarize/src-mit-6824')?.id).toBe('S09');
    expect(getScreenByRoute('/quiz/q-04')?.id).toBe('S12');
    expect(getScreenByRoute('/quiz/q-04/results')?.id).toBe('S13');
    expect(getScreenByRoute('/nonexistent-route')).toBeUndefined();
  });

  it('prevents unsafe external redirects', () => {
    expect(isSafeInternalPath('/dashboard')).toBe(true);
    expect(isSafeInternalPath('//evil.com')).toBe(false);
    expect(isSafeInternalPath('https://evil.com')).toBe(false);
    expect(isSafeInternalPath('javascript:alert(1)')).toBe(false);
  });

  it('validates known quiz IDs', () => {
    expect(VALID_QUIZ_IDS.has('q-04')).toBe(true);
    expect(VALID_QUIZ_IDS.has('invalid-quiz-999')).toBe(false);
  });
});

describe('DSA Indexing, Ranked Search & Finite-State Machines', () => {
  it('indexes subjects and sources into O(1) Maps', () => {
    const subjectMap = indexById(SUBJECTS_DATA);
    const sourceMap = indexById(INITIAL_SOURCES);
    expect(subjectMap.get('cs-408')?.code).toBe('CS-408');
    expect(subjectMap.get('unknown-subject')).toBeUndefined();
    expect(sourceMap.get('src-vaswani')?.fileType).toBe('PDF');
  });

  it('ranks prefix matches above substring and secondary matches', () => {
    const results = rankSearchItems(INITIAL_SOURCES, 'vaswani', (s) => ({
      primary: s.title,
      secondary: [s.subjectCode, ...s.tags],
    }));
    expect(results[0]?.id).toBe('src-vaswani');
  });

  it('enforces valid Quiz FSM transitions and blocks invalid jumps', () => {
    expect(transitionQuizStatus('idle', 'configured')).toBe('configured');
    expect(transitionQuizStatus('configured', 'active')).toBe('active');
    expect(transitionQuizStatus('active', 'completed')).toBe('completed');
    // Invalid jump: idle -> completed
    expect(transitionQuizStatus('idle', 'completed')).toBe('idle');
  });

  it('enforces valid Import FSM transitions and blocks invalid jumps', () => {
    expect(transitionImportStatus('idle', 'validating')).toBe('validating');
    expect(transitionImportStatus('validating', 'preview')).toBe('preview');
    expect(transitionImportStatus('preview', 'saving')).toBe('saving');
    expect(transitionImportStatus('saving', 'completed')).toBe('completed');
    // Invalid jump: idle -> completed
    expect(transitionImportStatus('idle', 'completed')).toBe('idle');
  });
});
