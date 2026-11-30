import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { getUserStorageKey, loadPersistedState, savePersistedState } from '../src/storage/persistence';
import { PersistentSyncQueue } from '../src/services/offlineStorage';
import { BM25RetrievalEngine } from '../src/services/retrievalEngine';

function collectSourceFiles(dir: string): string[] {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files: string[] = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...collectSourceFiles(full));
    } else if (/\.(ts|tsx)$/.test(entry.name)) {
      files.push(full);
    }
  }
  return files;
}

describe('Phase 12.3 — First-Run Empty Workspace & Account Isolation', () => {
  it('excludes all mockData fixtures from src/ production code', () => {
    expect(fs.existsSync(path.resolve('src/data/mockData.ts'))).toBe(false);
    const srcFiles = collectSourceFiles(path.resolve('src'));
    for (const file of srcFiles) {
      const text = fs.readFileSync(file, 'utf-8');
      expect(text).not.toMatch(/mockData/);
    }
  });

  it('scopes storage keys strictly by userId and separates Guest from Firebase UIDs', () => {
    const guestKey = getUserStorageKey('guest-local');
    const userAKey = getUserStorageKey('firebase-uid-alpha');
    const userBKey = getUserStorageKey('firebase-uid-beta');

    expect(guestKey).not.toBe(userAKey);
    expect(userAKey).not.toBe(userBKey);

    const store = new Map<string, string>();
    Object.defineProperty(globalThis, 'window', {
      value: {
        localStorage: {
          getItem: (k: string) => store.get(k) ?? null,
          setItem: (k: string, v: string) => {
            store.set(k, v);
          },
        },
      },
      configurable: true,
    });

    savePersistedState(
      {
        onboardingStatus: 'completed',
        learningGoal: 'Master Raft',
        dailyStudyMinutes: 45,
        activeSubjectId: 'sub-a',
        selectedSourceIds: ['src-a'],
        activeLibrarySourceId: 'src-a',
        executionMode: 'auto',
        connectivity: 'online',
        zeroEgressActive: true,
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
      'firebase-uid-alpha'
    );

    const loadedA = loadPersistedState('firebase-uid-alpha');
    const loadedB = loadPersistedState('firebase-uid-beta');
    const loadedGuest = loadPersistedState('guest-local');

    expect(loadedA.onboardingStatus).toBe('completed');
    expect(loadedA.learningGoal).toBe('Master Raft');
    expect(loadedB.onboardingStatus).toBeUndefined();
    expect(loadedB.learningGoal).toBeUndefined();
    expect(loadedGuest.onboardingStatus).toBeUndefined();
  });

  it('clears BM25RetrievalEngine index on account switch so chunks never leak', () => {
    const engine = new BM25RetrievalEngine();
    engine.addChunks([
      {
        id: 'chunk-a1',
        sourceId: 'src-a',
        sourceTitle: 'User A Private Notes',
        pageNumber: 1,
        charStart: 0,
        charEnd: 40,
        text: 'Secret distributed consensus notes for User A.',
      },
    ]);
    expect(engine.search('consensus', { topK: 3 }).length).toBe(1);
    engine.clear();
    expect(engine.search('consensus', { topK: 3 }).length).toBe(0);
  });

  it('scopes PersistentSyncQueue pending count per userId', () => {
    const queue = new PersistentSyncQueue();
    queue.enqueue({
      idempotencyKey: 'k-a',
      userId: 'uid-a',
      entityType: 'source',
      entityId: 'src-a',
      operation: 'upsert',
      payload: {},
      baseVersion: 1,
    });
    expect(queue.getPendingCountForUser('uid-a')).toBe(1);
    expect(queue.getPendingCountForUser('uid-b')).toBe(0);
    expect(queue.getPendingCountForUser('guest-local')).toBe(0);
  });
});
