import type {
  CloudModelSelection,
  ConnectivityStatus,
  ExecutionMode,
  FlashcardItem,
  LibrarySource,
  MathEngine,
  NeonThinkingLevel,
  QuizAttempt,
  QuizQuestion,
  SourceChunk,
  SubjectRecord,
  TutorMessage,
} from '../types/domain';

const STATE_STORAGE_PREFIX = 'rl_app_state_v2';
export const CURRENT_PERSISTENCE_SCHEMA_VERSION = 2;

export function getUserStorageKey(userId: string = 'guest-local'): string {
  const safeId = userId.replace(/[^a-zA-Z0-9._-]/g, '_');
  return `${STATE_STORAGE_PREFIX}_${safeId}`;
}

export interface PersistedSourceSummary {
  summary: string;
  keyConcepts: string[];
  examFocus: string;
  mode: 'ai' | 'extractive';
  updatedAt: number;
}

export interface PersistedSubjectModule {
  id: string;
  subjectId: string;
  num: number;
  title: string;
  mastery: number;
  notes: number;
  quizzes: number;
  status: string;
  tone: 'on-device' | 'primary' | 'cloud' | 'neutral';
}

export interface PersistedCardSchedule {
  stabilityDays: number;
  difficulty: number;
  reps: number;
  lapses: number;
  dueAt: number;
  lastReviewedAt: number | null;
}

export interface PersistedAppState {
  schemaVersion?: number;
  onboardingStatus?: 'pending' | 'skipped' | 'completed';
  learningGoal?: string;
  dailyStudyMinutes?: number;
  activeSubjectId: string;
  selectedSourceIds: string[];
  activeLibrarySourceId: string;
  executionMode: ExecutionMode;
  cloudModel?: CloudModelSelection;
  neonThinkingLevel?: NeonThinkingLevel;
  connectivity: ConnectivityStatus;
  zeroEgressActive: boolean;
  cloudConsentGranted?: boolean;
  reducedMotion: boolean;
  highContrast: boolean;
  mathEngine: MathEngine;
  userSubjects?: SubjectRecord[];
  modulesBySubject?: Record<string, PersistedSubjectModule[]>;
  userSources?: LibrarySource[];
  userChunksBySource?: Record<string, SourceChunk[]>;
  sourceSummaries?: Record<string, PersistedSourceSummary>;
  tutorMessages?: TutorMessage[];
  flashcards?: FlashcardItem[];
  flashcardSchedule?: Record<string, PersistedCardSchedule>;
  processedAttemptIds?: string[];
  activeQuizId?: string;
  quizStartedAt?: number;
  quizDeadlineAt?: number;
  quizAnswers: Record<string, string>;
  quizFlaggedIds: string[];
  quizCurrentIndex: number;
  quizSubmitted: boolean;
  generatedQuizzes?: Record<string, { id: string; title: string; subjectId: string; questions: QuizQuestion[]; durationSec: number }>;
  quizAttempts?: QuizAttempt[];
  flashcardRatings: Record<string, 1 | 2 | 3 | 4>;
  flashcardCurrentIndex: number;
}

/**
 * Reads persisted lightweight domain & UI preferences from localStorage, isolated per userId.
 * Large document blobs are intentionally excluded (reserved for OPFS/IndexedDB).
 */
export function loadPersistedState(userId: string = 'guest-local'): Partial<PersistedAppState> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(getUserStorageKey(userId));
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    return parsed as Partial<PersistedAppState>;
  } catch {
    return {};
  }
}

/**
 * Persists lightweight per-user session state without disturbing theme preference keys.
 */
export function savePersistedState(state: PersistedAppState, userId: string = 'guest-local'): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(getUserStorageKey(userId), JSON.stringify(state));
  } catch {
    // Ignore quota or private-mode storage errors
  }
}
