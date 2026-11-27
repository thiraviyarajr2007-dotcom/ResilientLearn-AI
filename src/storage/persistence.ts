import type { ConnectivityStatus, ExecutionMode, MathEngine } from '../types/domain';

const STATE_STORAGE_KEY = 'rl_app_state_v2';

export interface PersistedAppState {
  activeSubjectId: string;
  selectedSourceIds: string[];
  activeLibrarySourceId: string;
  executionMode: ExecutionMode;
  connectivity: ConnectivityStatus;
  zeroEgressActive: boolean;
  reducedMotion: boolean;
  highContrast: boolean;
  mathEngine: MathEngine;
  quizAnswers: Record<string, string>;
  quizFlaggedIds: string[];
  quizCurrentIndex: number;
  quizSubmitted: boolean;
  flashcardRatings: Record<string, 1 | 2 | 3 | 4>;
  flashcardCurrentIndex: number;
}

/**
 * Reads persisted lightweight domain & UI preferences from localStorage.
 * Large document blobs are intentionally excluded (reserved for OPFS).
 */
export function loadPersistedState(): Partial<PersistedAppState> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(STATE_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object') return {};
    return parsed as Partial<PersistedAppState>;
  } catch {
    return {};
  }
}

/**
 * Persists lightweight session state without disturbing theme preference keys.
 */
export function savePersistedState(state: PersistedAppState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STATE_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota or private-mode storage errors
  }
}
