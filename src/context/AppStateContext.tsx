import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type {
  CloudModelSelection,
  ConnectivityStatus,
  ExecutionMode,
  FlashcardItem,
  LibrarySource,
  MathEngine,
  NeonAvailabilityStatus,
  NeonThinkingLevel,
  NotificationItem,
  SubjectRecord,
  TutorMessage,
} from '../types/domain';
import { probeNeonStatus } from '../services/neonClient';
import {
  CURRENT_PERSISTENCE_SCHEMA_VERSION,
  loadPersistedState,
  savePersistedState,
  type PersistedCardSchedule,
  type PersistedSourceSummary,
  type PersistedSubjectModule,
} from '../storage/persistence';
import {
  indexById,
  transitionImportStatus,
  transitionQuizStatus,
  type ImportWorkflowStatus,
  type QuizWorkflowStatus,
} from '../utils/dsa';
import { trackLearningEvent } from '../services/analyticsService';
import { HybridAIService } from '../services/aiService';
import { domainEventBus } from '../services/domainEvents';
import { signOutAccount, subscribeAuthState } from '../services/firebaseClient';
import { ensureUserProfile } from '../services/firestoreRepository';
import { scheduleNextReview, type FSRSCardState } from '../services/fsrsEngine';
import { chunkText, ingestSourceInput } from '../services/ingestionEngine';
import { MultiTabCoordinator } from '../services/multiTabSync';
import { idbDelete, idbGetAll, idbPut, PersistentSyncQueue, writeOpfsFile } from '../services/offlineStorage';
import {
  generateQuizFromSources,
  scoreQuizAttempt,
  type GeneratedQuizSession,
} from '../services/quizEngine';
import { BM25RetrievalEngine } from '../services/retrievalEngine';
import type {
  ExecutionEvent,
  InferenceRequest,
  InferenceResult,
  QuizAttempt,
  SourceChunk,
  UserProfile,
} from '../types/domain';

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant: 'info' | 'success' | 'warning' | 'error';
}

interface QuizSessionState {
  activeQuizId: string;
  startedAt: number;
  deadlineAt: number;
  currentIndex: number;
  answers: Record<string, string>;
  flaggedIds: string[];
  confidenceByQuestion: Record<string, 1 | 2 | 3>;
  scratchpadNotes: Record<string, string>;
  remainingSeconds: number;
  submitted: boolean;
}

interface FlashcardSessionState {
  currentIndex: number;
  isFlipped: boolean;
  ratings: Record<string, 1 | 2 | 3 | 4>;
  shuffled: boolean;
}

interface AppStateContextValue {
  sidebarCollapsed: boolean;
  setSidebarCollapsed: (v: boolean) => void;
  commandPaletteOpen: boolean;
  setCommandPaletteOpen: (v: boolean) => void;
  executionMode: ExecutionMode;
  setExecutionMode: (mode: ExecutionMode) => void;
  cloudModel: CloudModelSelection;
  setCloudModel: (model: CloudModelSelection) => void;
  neonThinkingLevel: NeonThinkingLevel;
  setNeonThinkingLevel: (level: NeonThinkingLevel) => void;
  neonStatus: NeonAvailabilityStatus;
  neonStatusMessage: string;
  refreshNeonStatus: () => Promise<void>;
  connectivity: ConnectivityStatus;
  setConnectivity: (status: ConnectivityStatus) => void;
  zeroEgressActive: boolean;
  setZeroEgressActive: (v: boolean) => void;
  cloudConsentGranted: boolean;
  setCloudConsentGranted: (v: boolean) => void;
  currentUser: UserProfile;
  signOutAndReset: () => Promise<void>;
  onboardingStatus: 'pending' | 'skipped' | 'completed';
  learningGoal: string;
  dailyStudyMinutes: number;
  completeOnboarding: (options?: { learningGoal?: string; dailyStudyMinutes?: number }) => void;
  skipOnboarding: () => void;
  resumeOnboarding: () => void;
  runGroundedInference: (
    task: InferenceRequest['task'],
    prompt: string,
    sourceIds?: string[]
  ) => Promise<InferenceResult>;
  executionEvents: ExecutionEvent[];
  pendingSyncCount: number;
  quizAttempts: QuizAttempt[];
  abortActiveInference: () => void;
  reducedMotion: boolean;
  setReducedMotion: (v: boolean) => void;
  highContrast: boolean;
  setHighContrast: (v: boolean) => void;
  mathEngine: MathEngine;
  setMathEngine: (engine: MathEngine) => void;
  activeSubjectId: string;
  setActiveSubjectId: (id: string) => void;
  subjects: SubjectRecord[];
  subjectsById: Map<string, SubjectRecord>;
  createSubject: (input: { code: string; title: string; description?: string }) => SubjectRecord;
  modulesBySubject: Record<string, PersistedSubjectModule[]>;
  addSubjectModule: (subjectId: string, title: string) => PersistedSubjectModule;
  selectedSourceIds: string[];
  toggleSourceSelection: (id: string) => void;
  sources: LibrarySource[];
  sourcesById: Map<string, LibrarySource>;
  searchLibraryContent: (query: string) => Map<string, string>;
  getSourceChunks: (sourceId: string) => SourceChunk[];
  sourceSummaries: Record<string, PersistedSourceSummary>;
  regenerateSourceSummary: (sourceId: string) => Promise<{ ok: boolean; mode: 'ai' | 'extractive'; message: string }>;
  deleteUserSource: (sourceId: string) => Promise<void>;
  addImportedSource: (source: LibrarySource) => void;
  ingestDocumentAsync: (params: {
    title: string;
    fileType: LibrarySource['fileType'];
    rawText?: string;
    fileBytes?: Uint8Array;
    storagePref?: 'local' | 'cloud';
  }) => Promise<{ ok: boolean; sourceId?: string; chunksCount?: number; error?: string }>;
  generatedQuizzes: Record<string, GeneratedQuizSession>;
  startGeneratedQuiz: (params: {
    title: string;
    difficulty: 'Foundational' | 'Rigorous / Graduate' | 'Frontier / Research';
    questionCount: number;
    durationSec: number;
  }) => GeneratedQuizSession;
  activeLibrarySourceId: string;
  setActiveLibrarySourceId: (id: string) => void;
  tutorMessages: TutorMessage[];
  appendTutorMessage: (msg: TutorMessage) => void;
  resetTutorConversation: () => void;
  quizWorkflowStatus: QuizWorkflowStatus;
  advanceQuizWorkflow: (next: QuizWorkflowStatus) => void;
  importWorkflowStatus: ImportWorkflowStatus;
  advanceImportWorkflow: (next: ImportWorkflowStatus) => void;
  quizState: QuizSessionState;
  selectQuizAnswer: (questionId: string, optionId: string) => void;
  toggleQuizFlag: (questionId: string) => void;
  setQuizIndex: (idx: number) => void;
  setQuizConfidence: (questionId: string, level: 1 | 2 | 3) => void;
  setQuizScratchpad: (questionId: string, text: string) => void;
  submitQuiz: (quizId?: string) => void;
  resetQuiz: () => void;
  retakeQuiz: (quizId: string) => string;
  flashcardState: FlashcardSessionState;
  flashcards: FlashcardItem[];
  flashcardSchedule: Record<string, PersistedCardSchedule>;
  addManualFlashcard: (input: { topic: string; question: string; answer: string; hint?: string; citation?: string }) => void;
  deleteFlashcard: (cardId: string) => void;
  synthesizeFlashcardsFromSources: (sourceIds: string[]) => Promise<{ ok: boolean; count: number; mode: 'ai' | 'extractive'; message: string }>;
  flipFlashcard: () => void;
  rateFlashcard: (cardId: string, rating: 1 | 2 | 3 | 4) => void;
  toggleFlashcardShuffle: () => void;
  notifications: NotificationItem[];
  markAllNotificationsRead: () => void;
  toasts: ToastMessage[];
  pushToast: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: (id: string) => void;
}

const AppStateContext = createContext<AppStateContextValue | null>(null);

export function AppStateProvider({ children }: { children: React.ReactNode }) {
  const initial = useMemo(() => loadPersistedState(), []);

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [executionMode, setExecutionMode] = useState<ExecutionMode>(initial.executionMode ?? 'auto');
  const [cloudModel, setCloudModel] = useState<CloudModelSelection>(
    initial.cloudModel ?? 'gemini-3.5-flash-lite'
  );
  const [neonThinkingLevel, setNeonThinkingLevel] = useState<NeonThinkingLevel>(
    initial.neonThinkingLevel ?? 'HIGH'
  );
  const [neonStatus, setNeonStatus] = useState<NeonAvailabilityStatus>('config_missing');
  const [neonStatusMessage, setNeonStatusMessage] = useState<string>(
    'Gemini 4 Neon server availability has not been probed yet.'
  );
  const [connectivity, setConnectivity] = useState<ConnectivityStatus>(
    initial.connectivity ??
      (typeof navigator !== 'undefined' && navigator.onLine === false ? 'offline' : 'online')
  );
  const [zeroEgressActive, setZeroEgressActive] = useState(initial.zeroEgressActive ?? true);
  const [cloudConsentGranted, setCloudConsentGranted] = useState(
    (initial.zeroEgressActive ?? true) ? false : (initial.cloudConsentGranted ?? false)
  );
  const [reducedMotion, setReducedMotion] = useState(initial.reducedMotion ?? false);
  const [highContrast, setHighContrast] = useState(initial.highContrast ?? false);
  const [mathEngine, setMathEngine] = useState<MathEngine>(initial.mathEngine ?? 'katex');
  const [onboardingStatus, setOnboardingStatus] = useState<'pending' | 'skipped' | 'completed'>(
    initial.onboardingStatus ?? 'pending'
  );
  const [learningGoal, setLearningGoal] = useState<string>(initial.learningGoal ?? '');
  const [dailyStudyMinutes, setDailyStudyMinutes] = useState<number>(initial.dailyStudyMinutes ?? 30);
  const [activeSubjectId, setActiveSubjectId] = useState<string>(initial.activeSubjectId ?? '');
  const [currentUser, setCurrentUser] = useState<UserProfile>({
    uid: 'guest-local',
    email: null,
    displayName: 'Local Guest Scholar',
    isGuest: true,
    createdAt: Date.now(),
  });
  const [executionEvents, setExecutionEvents] = useState<ExecutionEvent[]>([]);
  const [pendingSyncCount, setPendingSyncCount] = useState(0);
  const [quizAttempts, setQuizAttempts] = useState<QuizAttempt[]>(initial.quizAttempts ?? []);
  const activeAbortRef = useRef<AbortController | null>(null);
  const hydratedUidRef = useRef<string>('guest-local');
  const multiTab = useMemo(() => new MultiTabCoordinator(), []);

  useEffect(() => {
    const unsubTab = multiTab.subscribe((msg) => {
      if (msg.kind === 'privacy_policy') {
        setZeroEgressActive(msg.zeroEgressActive);
        setExecutionMode(msg.executionMode as ExecutionMode);
      }
    });
    return () => {
      unsubTab();
      multiTab.close();
    };
  }, [multiTab]);

  // Real-time privacy enforcement: abort in-flight cloud requests immediately when local-only is enabled or cloud consent is revoked
  useEffect(() => {
    if (zeroEgressActive || executionMode === 'local-only' || !cloudConsentGranted) {
      activeAbortRef.current?.abort();
      activeAbortRef.current = null;
    }
    domainEventBus.emit('PrivacyPolicyChanged', { zeroEgressActive, executionMode });
    multiTab.broadcast({ kind: 'privacy_policy', zeroEgressActive, executionMode });
  }, [zeroEgressActive, executionMode, cloudConsentGranted, multiTab]);

  const indexedChunksRef = useRef<Map<string, SourceChunk[]>>(new Map());

  const retrievalEngine = useMemo(() => {
    const engine = new BM25RetrievalEngine();
    const persistedChunks = initial.userChunksBySource ?? {};
    for (const [sid, list] of Object.entries(persistedChunks)) {
      if (Array.isArray(list) && list.length > 0) {
        indexedChunksRef.current.set(sid, list);
        engine.addChunks(list);
      }
    }
    return engine;
  }, [initial.userChunksBySource]);

  const aiService = useMemo(() => new HybridAIService(retrievalEngine), [retrievalEngine]);
  const syncQueue = useMemo(() => new PersistentSyncQueue(), []);

  useEffect(() => {
    let active = true;
    void syncQueue.hydrateFromStorage().then(() => {
      if (active) {
        setPendingSyncCount(syncQueue.getPendingCountForUser(hydratedUidRef.current));
      }
    });
    return () => {
      active = false;
    };
  }, [syncQueue]);

  useEffect(() => {
    return subscribeAuthState((fbUser) => {
      const nextUid = fbUser ? fbUser.uid : 'guest-local';
      if (nextUid !== hydratedUidRef.current) {
        activeAbortRef.current?.abort();
        activeAbortRef.current = null;
        aiService.invalidateUserCache(hydratedUidRef.current);

        // Hydrate account-scoped preferences & workspace strictly from nextUid's storage
        const nextPersisted = loadPersistedState(nextUid);
        const nextZeroEgress = nextPersisted.zeroEgressActive ?? true;
        const nextMode = nextPersisted.executionMode ?? 'auto';
        const nextConsent = nextZeroEgress ? false : (nextPersisted.cloudConsentGranted ?? false);

        hydratedUidRef.current = nextUid;
        retrievalEngine.clear();
        indexedChunksRef.current.clear();

        setOnboardingStatus(nextPersisted.onboardingStatus ?? 'pending');
        setLearningGoal(nextPersisted.learningGoal ?? '');
        setDailyStudyMinutes(nextPersisted.dailyStudyMinutes ?? 30);
        setActiveSubjectId(nextPersisted.activeSubjectId ?? '');
        setSelectedSourceIds(nextPersisted.selectedSourceIds ?? []);
        setActiveLibrarySourceId(nextPersisted.activeLibrarySourceId ?? '');
        setZeroEgressActive(nextZeroEgress);
        setExecutionMode(nextMode);
        setCloudModel(nextPersisted.cloudModel ?? 'gemini-3.5-flash-lite');
        setNeonThinkingLevel(nextPersisted.neonThinkingLevel ?? 'HIGH');
        setCloudConsentGranted(nextConsent);
        setUserSubjects(nextPersisted.userSubjects ?? []);
        setModulesBySubject(nextPersisted.modulesBySubject ?? {});
        setUserSources(nextPersisted.userSources ?? []);
        setUserChunksBySource(nextPersisted.userChunksBySource ?? {});
        setSourceSummaries(nextPersisted.sourceSummaries ?? {});
        setQuizAttempts(nextPersisted.quizAttempts ?? []);
        setFlashcardSchedule(nextPersisted.flashcardSchedule ?? {});
        setTutorMessages(nextPersisted.tutorMessages ?? []);
        setFlashcards(nextPersisted.flashcards ?? []);
        setExecutionEvents([]);
        setNotifications([]);
        setPendingSyncCount(syncQueue.getPendingCountForUser(nextUid));

        const nextRawQuizzes = nextPersisted.generatedQuizzes ?? {};
        const nextQuizzes: Record<string, GeneratedQuizSession> = {};
        for (const [k, v] of Object.entries(nextRawQuizzes)) {
          nextQuizzes[k] = { ...v, createdAt: Date.now() };
        }
        setGeneratedQuizzes(nextQuizzes);

        const now = Date.now();
        setQuizState({
          activeQuizId: nextPersisted.activeQuizId ?? '',
          startedAt: nextPersisted.quizStartedAt ?? now,
          deadlineAt: nextPersisted.quizDeadlineAt ?? now + 900 * 1000,
          currentIndex: nextPersisted.quizCurrentIndex ?? 0,
          answers: nextPersisted.quizAnswers ?? {},
          flaggedIds: nextPersisted.quizFlaggedIds ?? [],
          confidenceByQuestion: {},
          scratchpadNotes: {},
          remainingSeconds: 900,
          submitted: nextPersisted.quizSubmitted ?? false,
        });
        setFlashcardState({
          currentIndex: nextPersisted.flashcardCurrentIndex ?? 0,
          isFlipped: false,
          ratings: nextPersisted.flashcardRatings ?? {},
          shuffled: false,
        });

        for (const [sid, list] of Object.entries(nextPersisted.userChunksBySource ?? {})) {
          if (Array.isArray(list) && list.length > 0) {
            indexedChunksRef.current.set(sid, list);
            retrievalEngine.addChunks(list);
          }
        }
      }

      if (fbUser) {
        setCurrentUser({
          uid: fbUser.uid,
          email: fbUser.email,
          displayName: fbUser.displayName ?? fbUser.email ?? 'Authenticated Scholar',
          isGuest: false,
          createdAt: Date.now(),
        });
        void ensureUserProfile(fbUser);
      } else {
        setCurrentUser({
          uid: 'guest-local',
          email: null,
          displayName: 'Local Guest Scholar',
          isGuest: true,
          createdAt: Date.now(),
        });
      }
    });
  }, [aiService, retrievalEngine, syncQueue]);

  const signOutAndReset = useCallback(async () => {
    activeAbortRef.current?.abort();
    activeAbortRef.current = null;
    aiService.invalidateUserCache(currentUser.uid);
    await signOutAccount();
    setCloudConsentGranted(false);
    setTutorMessages([]);
    setQuizAttempts([]);
    setExecutionEvents([]);
    setNotifications([]);
  }, [aiService, currentUser.uid]);

  const [userSubjects, setUserSubjects] = useState<SubjectRecord[]>(initial.userSubjects ?? []);
  const [modulesBySubject, setModulesBySubject] = useState<Record<string, PersistedSubjectModule[]>>(
    initial.modulesBySubject ?? {}
  );
  const subjects = userSubjects;
  const [userSources, setUserSources] = useState<LibrarySource[]>(initial.userSources ?? []);
  const [userChunksBySource, setUserChunksBySource] = useState<Record<string, SourceChunk[]>>(
    initial.userChunksBySource ?? {}
  );
  const [sourceSummaries, setSourceSummaries] = useState<Record<string, PersistedSourceSummary>>(
    initial.sourceSummaries ?? {}
  );
  const [flashcards, setFlashcards] = useState<FlashcardItem[]>(initial.flashcards ?? []);
  const [flashcardSchedule, setFlashcardSchedule] = useState<Record<string, PersistedCardSchedule>>(
    initial.flashcardSchedule ?? {}
  );
  const sources = userSources;
  const [selectedSourceIds, setSelectedSourceIds] = useState<string[]>(initial.selectedSourceIds ?? []);
  const [activeLibrarySourceId, setActiveLibrarySourceId] = useState<string>(
    initial.activeLibrarySourceId ?? ''
  );
  const [tutorMessages, setTutorMessages] = useState<TutorMessage[]>(initial.tutorMessages ?? []);

  const [quizWorkflowStatus, setQuizWorkflowStatus] = useState<QuizWorkflowStatus>('active');
  const [importWorkflowStatus, setImportWorkflowStatus] = useState<ImportWorkflowStatus>('idle');

  const [generatedQuizzes, setGeneratedQuizzes] = useState<Record<string, GeneratedQuizSession>>(() => {
    const raw = initial.generatedQuizzes ?? {};
    const out: Record<string, GeneratedQuizSession> = {};
    for (const [k, v] of Object.entries(raw)) {
      out[k] = { ...v, createdAt: Date.now() };
    }
    return out;
  });

  const [quizState, setQuizState] = useState<QuizSessionState>(() => {
    const now = Date.now();
    const initialDuration = 900;
    return {
      activeQuizId: initial.activeQuizId ?? '',
      startedAt: initial.quizStartedAt ?? now,
      deadlineAt: initial.quizDeadlineAt ?? now + initialDuration * 1000,
      currentIndex: initial.quizCurrentIndex ?? 0,
      answers: initial.quizAnswers ?? {},
      flaggedIds: initial.quizFlaggedIds ?? [],
      confidenceByQuestion: {},
      scratchpadNotes: {},
      remainingSeconds: initialDuration,
      submitted: initial.quizSubmitted ?? false,
    };
  });

  const [flashcardState, setFlashcardState] = useState<FlashcardSessionState>({
    currentIndex: initial.flashcardCurrentIndex ?? 0,
    isFlipped: false,
    ratings: initial.flashcardRatings ?? {},
    shuffled: false,
  });

  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const subjectsById = useMemo(() => indexById(subjects), [subjects]);
  const sourcesById = useMemo(() => indexById(sources), [sources]);

  useEffect(() => {
    document.documentElement.setAttribute('data-reduced-motion', String(reducedMotion));
  }, [reducedMotion]);

  useEffect(() => {
    document.documentElement.setAttribute('data-high-contrast', String(highContrast));
  }, [highContrast]);

  // Hydrate durable IndexedDB chunks/documents for the active userId on startup/switch
  useEffect(() => {
    let active = true;
    const targetUid = currentUser.uid;
    void Promise.all([
      idbGetAll<{ id: string; userId?: string }>('documents').catch(() => []),
      idbGetAll<SourceChunk>('chunks').catch(() => []),
    ]).then(([docs, allChunks]) => {
      if (!active || hydratedUidRef.current !== targetUid) return;
      const ownedDocIds = new Set(docs.filter((d) => d.userId === targetUid).map((d) => d.id));
      const grouped: Record<string, SourceChunk[]> = {};
      for (const ch of allChunks) {
        if (!ownedDocIds.has(ch.sourceId)) continue;
        if (!grouped[ch.sourceId]) grouped[ch.sourceId] = [];
        grouped[ch.sourceId].push(ch);
      }
      for (const [sid, list] of Object.entries(grouped)) {
        if (!indexedChunksRef.current.has(sid) && list.length > 0) {
          indexedChunksRef.current.set(sid, list);
          retrievalEngine.addChunks(list);
        }
      }
    });
    return () => {
      active = false;
    };
  }, [currentUser.uid, retrievalEngine]);

  // Persist lightweight domain & UI preferences per userId across navigation & reloads
  useEffect(() => {
    if (hydratedUidRef.current !== currentUser.uid) return;
    savePersistedState(
      {
        schemaVersion: CURRENT_PERSISTENCE_SCHEMA_VERSION,
        onboardingStatus,
        learningGoal,
        dailyStudyMinutes,
        activeSubjectId,
        selectedSourceIds,
        activeLibrarySourceId,
        executionMode,
        cloudModel,
        neonThinkingLevel,
        connectivity,
        zeroEgressActive,
        cloudConsentGranted,
        reducedMotion,
        highContrast,
        mathEngine,
        userSubjects,
        modulesBySubject,
        userSources,
        userChunksBySource,
        sourceSummaries,
        tutorMessages: tutorMessages.slice(-40),
        flashcards,
        flashcardSchedule,
        quizAttempts: quizAttempts.slice(0, 50),
        activeQuizId: quizState.activeQuizId,
        quizStartedAt: quizState.startedAt,
        quizDeadlineAt: quizState.deadlineAt,
        quizAnswers: quizState.answers,
        quizFlaggedIds: quizState.flaggedIds,
        quizCurrentIndex: quizState.currentIndex,
        quizSubmitted: quizState.submitted,
        generatedQuizzes,
        flashcardRatings: flashcardState.ratings,
        flashcardCurrentIndex: flashcardState.currentIndex,
      },
      currentUser.uid
    );
  }, [
    currentUser.uid,
    onboardingStatus,
    learningGoal,
    dailyStudyMinutes,
    activeSubjectId,
    selectedSourceIds,
    activeLibrarySourceId,
    executionMode,
    cloudModel,
    neonThinkingLevel,
    connectivity,
    zeroEgressActive,
    cloudConsentGranted,
    reducedMotion,
    highContrast,
    mathEngine,
    userSubjects,
    modulesBySubject,
    userSources,
    userChunksBySource,
    sourceSummaries,
    tutorMessages,
    flashcards,
    flashcardSchedule,
    quizAttempts,
    quizState.activeQuizId,
    quizState.startedAt,
    quizState.deadlineAt,
    quizState.answers,
    quizState.flaggedIds,
    quizState.currentIndex,
    quizState.submitted,
    generatedQuizzes,
    flashcardState.ratings,
    flashcardState.currentIndex,
  ]);

  useEffect(() => {
    const onOnline = () => setConnectivity('online');
    const onOffline = () => setConnectivity('offline');
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  // Global Cmd/Ctrl+K listener
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const toastTimersRef = useRef<Map<string, number>>(new Map());

  useEffect(() => {
    const timers = toastTimersRef.current;
    return () => {
      for (const timerId of timers.values()) {
        window.clearTimeout(timerId);
      }
      timers.clear();
    };
  }, []);

  const dismissToast = useCallback((id: string) => {
    const timerId = toastTimersRef.current.get(id);
    if (timerId !== undefined) {
      window.clearTimeout(timerId);
      toastTimersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback((toast: Omit<ToastMessage, 'id'>) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);
    const timerId = window.setTimeout(() => {
      toastTimersRef.current.delete(id);
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
    toastTimersRef.current.set(id, timerId);
  }, []);

  const toggleSourceSelection = useCallback((id: string) => {
    setSelectedSourceIds((prev) => {
      const set = new Set(prev);
      if (set.has(id)) set.delete(id);
      else set.add(id);
      return Array.from(set);
    });
  }, []);

  const addImportedSource = useCallback(
    (source: LibrarySource) => {
      const chunks = chunkText(source.excerpt, {
        sourceId: source.id,
        sourceTitle: source.title,
        pageCount: 1,
      });
      indexedChunksRef.current.set(source.id, chunks);
      retrievalEngine.addChunks(chunks);
      aiService.invalidateSourceCache(source.id);
      setUserChunksBySource((prev) => ({ ...prev, [source.id]: chunks }));
      setUserSources((prev) => {
        if (prev.some((s) => s.id === source.id)) return prev;
        return [source, ...prev];
      });
      setActiveLibrarySourceId(source.id);
      setSelectedSourceIds((prev) => (prev.includes(source.id) ? prev : [source.id, ...prev]));
    },
    [retrievalEngine, aiService]
  );

  const getSourceChunks = useCallback((sourceId: string): SourceChunk[] => {
    return indexedChunksRef.current.get(sourceId) ?? userChunksBySource[sourceId] ?? [];
  }, [userChunksBySource]);

  const deleteUserSource = useCallback(
    async (sourceId: string) => {
      const existing = indexedChunksRef.current.get(sourceId) ?? [];
      for (const ch of existing) {
        await idbDelete('chunks', ch.id).catch(() => {});
      }
      await idbDelete('documents', sourceId).catch(() => {});
      indexedChunksRef.current.delete(sourceId);
      retrievalEngine.removeSource(sourceId);
      aiService.invalidateSourceCache(sourceId);
      setUserSources((prev) => prev.filter((s) => s.id !== sourceId));
      setUserChunksBySource((prev) => {
        const next = { ...prev };
        delete next[sourceId];
        return next;
      });
      setSelectedSourceIds((prev) => prev.filter((id) => id !== sourceId));
    },
    [retrievalEngine, aiService]
  );

  const ingestDocumentAsync = useCallback(
    async (params: {
      title: string;
      fileType: LibrarySource['fileType'];
      rawText?: string;
      fileBytes?: Uint8Array;
      storagePref?: 'local' | 'cloud';
    }) => {
      const existingHashes = new Set(sources.map((s) => s.sha256Short));
      const ingestFileType =
        params.fileType === 'PDF'
          ? 'PDF'
          : params.fileType === 'Markdown'
            ? 'Markdown'
            : 'Text';
      const res = await ingestSourceInput({
        userId: currentUser.uid,
        subjectId: activeSubjectId,
        title: params.title,
        fileType: ingestFileType,
        rawText: params.rawText,
        fileBytes: params.fileBytes,
        existingHashes,
      });
      if (!res.ok || !res.document) {
        return { ok: false, error: res.error ?? 'Document ingestion failed.' };
      }

      const doc = res.document;
      try {
        await idbPut('documents', doc);
        for (const chunk of res.chunks) {
          await idbPut('chunks', chunk);
        }
        await writeOpfsFile(`${doc.id}.txt`, res.chunks.map((c) => c.text).join('\n\n'));
      } catch {
        // IndexedDB may be unavailable in restricted/headless test contexts; continue with in-memory index
      }

      indexedChunksRef.current.set(doc.id, res.chunks);
      retrievalEngine.addChunks(res.chunks);
      aiService.invalidateSourceCache(doc.id);

      const subject = subjectsById.get(activeSubjectId);
      const firstChunk = res.chunks[0];
      const libraryEntry: LibrarySource = {
        id: doc.id,
        title: doc.title,
        fileType: params.fileType,
        subjectId: doc.subjectId,
        subjectCode: subject?.code ?? 'CS-408',
        sizeLabel: `${Math.max(1, Math.ceil(doc.byteLength / 1024))} KB`,
        pagesOrDuration: `${doc.pageCount} page${doc.pageCount === 1 ? '' : 's'}`,
        chunksCount: res.chunks.length,
        status: 'indexed',
        sha256Short: `${doc.sha256.slice(0, 6)}...${doc.sha256.slice(-4)}`,
        updatedAt: 'Just now',
        tags: ['Imported', params.storagePref === 'cloud' ? 'Hybrid' : 'Local IndexedDB'],
        excerpt: firstChunk?.text ?? '',
        citationAnchor: firstChunk ? `p.${firstChunk.page} [${firstChunk.startOffset}..${firstChunk.endOffset}]` : `${doc.title} p.1`,
        similarityScore: 1,
      };

      setUserChunksBySource((prev) => ({ ...prev, [doc.id]: res.chunks }));
      setUserSources((prev) => [libraryEntry, ...prev.filter((s) => s.id !== libraryEntry.id)]);
      setActiveLibrarySourceId(libraryEntry.id);
      setSelectedSourceIds((prev) => (prev.includes(libraryEntry.id) ? prev : [libraryEntry.id, ...prev]));
      void trackLearningEvent('document_imported', {
        zeroEgressActive,
        params: { fileType: params.fileType, chunksCount: res.chunks.length },
      });

      return { ok: true, sourceId: libraryEntry.id, chunksCount: res.chunks.length };
    },
    [sources, currentUser.uid, activeSubjectId, subjectsById, retrievalEngine, aiService, zeroEgressActive]
  );

  const startGeneratedQuiz = useCallback(
    (params: {
      title: string;
      difficulty: 'Foundational' | 'Rigorous / Graduate' | 'Frontier / Research';
      questionCount: number;
      durationSec: number;
    }) => {
      const selectedChunks: SourceChunk[] = [];
      for (const sid of selectedSourceIds) {
        const list = indexedChunksRef.current.get(sid);
        if (list) selectedChunks.push(...list);
      }
      const session = generateQuizFromSources({
        title: params.title,
        subjectId: activeSubjectId,
        difficulty: params.difficulty,
        questionCount: params.questionCount,
        durationSec: params.durationSec,
        chunks: selectedChunks,
        fallbackQuestions: [],
        allowFallback: false,
      });
      setGeneratedQuizzes((prev) => ({ ...prev, [session.id]: session }));
      const now = Date.now();
      setQuizWorkflowStatus('active');
      setQuizState({
        activeQuizId: session.id,
        startedAt: now,
        deadlineAt: now + session.durationSec * 1000,
        currentIndex: 0,
        answers: {},
        flaggedIds: [],
        confidenceByQuestion: {},
        scratchpadNotes: {},
        remainingSeconds: session.durationSec,
        submitted: false,
      });
      return session;
    },
    [selectedSourceIds, activeSubjectId]
  );

  const createSubject = useCallback(
    (input: { code: string; title: string; description?: string }): SubjectRecord => {
      const id = `sub-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const record: SubjectRecord = {
        id,
        code: input.code.trim() || 'COURSE',
        title: input.title.trim() || 'Untitled Subject',
        term: 'Personal Workspace',
        track: 'Self-Paced',
        description: input.description?.trim() || 'Custom student subject workspace.',
        masteryPercent: 0,
        statusLabel: 'New Subject',
        sourcesCount: 0,
        conceptsMastered: 0,
        conceptsTotal: 0,
        flashcardsDue: 0,
        nextTopic: 'Add a module or import material',
        accentVariant: 'primary',
      };
      setUserSubjects((prev) => [record, ...prev]);
      setActiveSubjectId(record.id);
      return record;
    },
    []
  );

  const addSubjectModule = useCallback(
    (subjectId: string, title: string): PersistedSubjectModule => {
      const existing = modulesBySubject[subjectId] ?? [];
      const mod: PersistedSubjectModule = {
        id: `mod-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        subjectId,
        num: existing.length + 1,
        title: title.trim() || `Module ${existing.length + 1}`,
        mastery: 0,
        notes: 0,
        quizzes: 0,
        status: 'Active',
        tone: 'primary',
      };
      setModulesBySubject((prev) => ({
        ...prev,
        [subjectId]: [...(prev[subjectId] ?? []), mod],
      }));
      return mod;
    },
    [modulesBySubject]
  );

  const searchLibraryContent = useCallback(
    (query: string): Map<string, string> => {
      const matches = new Map<string, string>();
      const q = query.trim();
      if (!q) return matches;
      const citations = retrievalEngine.search(q, { topK: 30 });
      for (const c of citations) {
        if (!matches.has(c.sourceId)) {
          matches.set(c.sourceId, c.excerpt);
        }
      }
      return matches;
    },
    [retrievalEngine]
  );

  const appendTutorMessage = useCallback((msg: TutorMessage) => {
    setTutorMessages((prev) => [...prev, msg]);
  }, []);

  const resetTutorConversation = useCallback(() => {
    activeAbortRef.current?.abort();
    activeAbortRef.current = null;
    setTutorMessages([]);
  }, []);

  const advanceQuizWorkflow = useCallback((next: QuizWorkflowStatus) => {
    setQuizWorkflowStatus((prev) => transitionQuizStatus(prev, next));
  }, []);

  const advanceImportWorkflow = useCallback((next: ImportWorkflowStatus) => {
    setImportWorkflowStatus((prev) => transitionImportStatus(prev, next));
  }, []);

  const selectQuizAnswer = useCallback((questionId: string, optionId: string) => {
    setQuizState((prev) => ({
      ...prev,
      answers: { ...prev.answers, [questionId]: optionId },
    }));
  }, []);

  const toggleQuizFlag = useCallback((questionId: string) => {
    setQuizState((prev) => {
      const set = new Set(prev.flaggedIds);
      if (set.has(questionId)) set.delete(questionId);
      else set.add(questionId);
      return { ...prev, flaggedIds: Array.from(set) };
    });
  }, []);

  const setQuizIndex = useCallback(
    (idx: number) => {
      const activeQuestions =
        generatedQuizzes[quizState.activeQuizId]?.questions ?? [];
      const bounded = Math.max(0, Math.min(Math.max(0, activeQuestions.length - 1), idx));
      setQuizState((prev) => ({ ...prev, currentIndex: bounded }));
    },
    [generatedQuizzes, quizState.activeQuizId]
  );

  const setQuizConfidence = useCallback((questionId: string, level: 1 | 2 | 3) => {
    setQuizState((prev) => ({
      ...prev,
      confidenceByQuestion: { ...prev.confidenceByQuestion, [questionId]: level },
    }));
  }, []);

  const setQuizScratchpad = useCallback((questionId: string, text: string) => {
    setQuizState((prev) => ({
      ...prev,
      scratchpadNotes: { ...prev.scratchpadNotes, [questionId]: text },
    }));
  }, []);

  const submitQuiz = useCallback(
    (quizId?: string) => {
      const targetId = quizId ?? quizState.activeQuizId;
      const activeQuestions = generatedQuizzes[targetId]?.questions ?? [];
      if (!targetId || activeQuestions.length === 0) return;
      const { attempt } = scoreQuizAttempt({
        quizId: targetId,
        userId: currentUser.uid,
        subjectId: activeSubjectId,
        questions: activeQuestions,
        answers: quizState.answers,
        flaggedIds: quizState.flaggedIds,
      });
      setQuizAttempts((prev) => [attempt, ...prev]);
      setQuizWorkflowStatus((prev) => transitionQuizStatus(prev, 'completed'));
      setQuizState((prev) => ({ ...prev, submitted: true }));
      domainEventBus.emit('QuizCompleted', {
        quizId: attempt.quizId,
        scorePercent: attempt.scorePercent,
        subjectId: attempt.subjectId,
      });
      domainEventBus.emit('MasteryUpdated', { subjectId: attempt.subjectId, scorePercent: attempt.scorePercent });
      void trackLearningEvent('quiz_completed', {
        zeroEgressActive,
        params: { scorePercent: attempt.scorePercent, subjectId: attempt.subjectId },
      });
      setNotifications((prev) => [
        {
          id: `notif-quiz-${attempt.completedAt}`,
          title: `Quiz Completed: ${attempt.scorePercent}%`,
          description: `${attempt.correctCount}/${attempt.totalCount} correct • Mastery evidence updated.`,
          timestamp: 'Just now',
          category: 'sync',
          unread: true,
          route: `/quiz/${targetId}/results`,
        },
        ...prev,
      ]);
    },
    [currentUser.uid, activeSubjectId, quizState.activeQuizId, quizState.answers, quizState.flaggedIds, generatedQuizzes, zeroEgressActive]
  );

  const resetQuiz = useCallback(() => {
    const now = Date.now();
    setQuizWorkflowStatus('active');
    setQuizState({
      activeQuizId: '',
      startedAt: now,
      deadlineAt: now + 900 * 1000,
      currentIndex: 0,
      answers: {},
      flaggedIds: [],
      confidenceByQuestion: {},
      scratchpadNotes: {},
      remainingSeconds: 900,
      submitted: false,
    });
  }, []);

  const retakeQuiz = useCallback(
    (quizId: string): string => {
      const existing = generatedQuizzes[quizId];
      if (!existing || existing.questions.length === 0) return '';
      const questions = existing.questions;
      const newId = `quiz-${Date.now()}-retake`;
      const durationSec = existing?.durationSec ?? 900;
      const session: GeneratedQuizSession = {
        id: newId,
        title: existing ? `${existing.title} (Retake)` : 'Practice Assessment (Retake)',
        subjectId: existing?.subjectId ?? activeSubjectId,
        questions: questions.map((q, idx) => ({ ...q, id: `${newId}-q${idx + 1}`, index: idx + 1 })),
        durationSec,
        createdAt: Date.now(),
      };
      setGeneratedQuizzes((prev) => ({ ...prev, [newId]: session }));
      const now = Date.now();
      setQuizWorkflowStatus('active');
      setQuizState({
        activeQuizId: newId,
        startedAt: now,
        deadlineAt: now + durationSec * 1000,
        currentIndex: 0,
        answers: {},
        flaggedIds: [],
        confidenceByQuestion: {},
        scratchpadNotes: {},
        remainingSeconds: durationSec,
        submitted: false,
      });
      return newId;
    },
    [generatedQuizzes, activeSubjectId]
  );

  const flipFlashcard = useCallback(() => {
    setFlashcardState((prev) => ({ ...prev, isFlipped: !prev.isFlipped }));
  }, []);

  const rateFlashcard = useCallback(
    (cardId: string, rating: 1 | 2 | 3 | 4) => {
      const card = flashcards.find((c) => c.id === cardId);
      const prevSched = flashcardSchedule[cardId];
      const baseState: FSRSCardState = prevSched
        ? { cardId, ...prevSched }
        : {
            cardId,
            stabilityDays: card?.stabilityDays ?? 2,
            difficulty: 5,
            reps: 1,
            lapses: 0,
            dueAt: Date.now(),
            lastReviewedAt: Date.now() - 86_400_000,
          };
      const nextFsrs = scheduleNextReview(baseState, rating);
      setFlashcardSchedule((prev) => ({
        ...prev,
        [cardId]: {
          stabilityDays: nextFsrs.stabilityDays,
          difficulty: nextFsrs.difficulty,
          reps: nextFsrs.reps,
          lapses: nextFsrs.lapses,
          dueAt: nextFsrs.dueAt,
          lastReviewedAt: nextFsrs.lastReviewedAt,
        },
      }));
      if (!currentUser.isGuest) {
        syncQueue.enqueue({
          userId: currentUser.uid,
          entityType: 'review_event',
          entityId: cardId,
          action: 'upsert',
          payload: nextFsrs,
          idempotencyKey: `review-${cardId}-${nextFsrs.lastReviewedAt}`,
          version: 1,
        });
        setPendingSyncCount(syncQueue.pendingCount);
      }
      setFlashcardState((prev) => ({
        ...prev,
        ratings: { ...prev.ratings, [cardId]: rating },
        isFlipped: false,
        currentIndex: prev.currentIndex + 1,
      }));
    },
    [currentUser, syncQueue, flashcards, flashcardSchedule]
  );

  const addManualFlashcard = useCallback(
    (input: { topic: string; question: string; answer: string; hint?: string; citation?: string }) => {
      const card: FlashcardItem = {
        id: `fc-manual-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        deckId: input.topic.trim() || 'Personal Deck',
        difficulty: 'Medium',
        question: input.question.trim(),
        answer: input.answer.trim(),
        hint: input.hint?.trim() || 'Recall the core definition and invariant.',
        keyInvariant: input.answer.trim(),
        sourceCitation: input.citation?.trim() || 'Manual Card',
        stabilityDays: 1,
        retrievability: 1,
        tags: ['Manual'],
      };
      setFlashcards((prev) => [card, ...prev]);
      setFlashcardState((prev) => ({ ...prev, currentIndex: 0, isFlipped: false }));
    },
    []
  );

  const deleteFlashcard = useCallback((cardId: string) => {
    setFlashcards((prev) => prev.filter((c) => c.id !== cardId));
    setFlashcardState((prev) => ({ ...prev, currentIndex: 0, isFlipped: false }));
  }, []);

  const abortActiveInference = useCallback(() => {
    activeAbortRef.current?.abort();
    activeAbortRef.current = null;
  }, []);

  const refreshNeonStatus = useCallback(async () => {
    const probed = await probeNeonStatus();
    setNeonStatus(probed.status);
    setNeonStatusMessage(probed.message);
  }, []);

  useEffect(() => {
    if (cloudModel === 'gemini-4-neon') {
      void refreshNeonStatus();
    }
  }, [cloudModel, refreshNeonStatus]);

  const runGroundedInference = useCallback(
    async (task: InferenceRequest['task'], prompt: string, sourceIds?: string[]) => {
      activeAbortRef.current?.abort();
      const controller = new AbortController();
      activeAbortRef.current = controller;

      try {
        domainEventBus.emit('InferenceStarted', { task, executionMode });
        if (cloudModel === 'gemini-4-neon' && !zeroEgressActive && executionMode !== 'local-only') {
          setNeonStatus('in_progress');
        }
        const conversationHistory =
          task === 'tutor'
            ? tutorMessages
                .slice(-6)
                .map((m) => ({
                  role: (m.role === 'student' ? 'user' : 'assistant') as 'user' | 'assistant',
                  content: m.content,
                }))
            : undefined;
        const result = await aiService.execute(
          {
            requestId: `req-${Date.now()}`,
            userId: currentUser.uid,
            task,
            prompt,
            sourceIds: sourceIds ?? selectedSourceIds,
            cloudModel,
            thinkingLevel: neonThinkingLevel,
            conversationHistory,
            policy: {
              executionMode,
              cloudConsentGranted,
              zeroEgressEnforced: zeroEgressActive,
            },
          },
          connectivity,
          controller.signal
        );
        if (cloudModel === 'gemini-4-neon' && result.modelId === 'gemini-4-neon') {
          if (result.ok) {
            setNeonStatus('ready');
            setNeonStatusMessage('Gemini 4 Neon responded successfully.');
          } else if (
            result.status === 'access_not_enabled' ||
            result.status === 'config_missing' ||
            result.status === 'auth_required' ||
            result.status === 'rate_limited'
          ) {
            setNeonStatus(result.status);
            setNeonStatusMessage(result.errorMessage ?? 'Gemini 4 Neon is unavailable.');
          } else if (result.status === 'error') {
            setNeonStatus('error');
            setNeonStatusMessage(result.errorMessage ?? 'Gemini 4 Neon API error.');
          }
        }
        setExecutionEvents(aiService.getExecutionLedger().list(currentUser.uid));
        domainEventBus.emit(result.ok ? 'InferenceCompleted' : 'InferenceFailed', {
          task,
          status: result.status,
          durationMs: result.durationMs,
        });
        return result;
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Inference failed unexpectedly.';
        if (cloudModel === 'gemini-4-neon') {
          setNeonStatus('error');
          setNeonStatusMessage(message);
        }
        domainEventBus.emit('InferenceFailed', {
          task,
          status: 'error',
          durationMs: 0,
        });
        return {
          requestId: `req-${Date.now()}`,
          ok: false,
          text: '',
          executionLocation: 'none' as const,
          modelId: 'unavailable',
          durationMs: 0,
          citations: [],
          status: 'error' as const,
          errorMessage: message,
        };
      } finally {
        if (activeAbortRef.current === controller) {
          activeAbortRef.current = null;
        }
      }
    },
    [aiService, currentUser.uid, selectedSourceIds, executionMode, cloudModel, neonThinkingLevel, cloudConsentGranted, zeroEgressActive, connectivity, tutorMessages]
  );

  const regenerateSourceSummary = useCallback(
    async (sourceId: string): Promise<{ ok: boolean; mode: 'ai' | 'extractive'; message: string }> => {
      const src = sources.find((s) => s.id === sourceId);
      const chunks = getSourceChunks(sourceId);
      if (!src) {
        return { ok: false, mode: 'extractive', message: 'Source document not found.' };
      }
      const rawText = chunks.length > 0 ? chunks.map((c) => c.text).join('\n\n') : src.excerpt;
      const sentences = rawText
        .split(/(?<=[.!?।。！？])\s+/u)
        .map((s) => s.trim())
        .filter((s) => s.length > 10);

      // Try AI synthesis when policy allows; otherwise fall back to deterministic extractive synthesis
      const aiRes = await runGroundedInference(
        'summarize',
        `Summarize "${src.title}" concisely into key concepts and exam focus points using only this source.`,
        [sourceId]
      );
      if (aiRes.ok && aiRes.text.trim()) {
        const entry: PersistedSourceSummary = {
          summary: aiRes.text.trim(),
          keyConcepts: sentences.slice(0, 4),
          examFocus: sentences[0] ?? src.excerpt,
          mode: 'ai',
          updatedAt: Date.now(),
        };
        setSourceSummaries((prev) => ({ ...prev, [sourceId]: entry }));
        return { ok: true, mode: 'ai', message: `AI summary generated (${aiRes.modelId}).` };
      }

      const extractiveSummary =
        sentences.slice(0, 5).join(' ') || src.excerpt || 'No extractable text available.';
      const entry: PersistedSourceSummary = {
        summary: extractiveSummary,
        keyConcepts: sentences.slice(0, 4),
        examFocus: sentences[sentences.length - 1] ?? extractiveSummary,
        mode: 'extractive',
        updatedAt: Date.now(),
      };
      setSourceSummaries((prev) => ({ ...prev, [sourceId]: entry }));
      return {
        ok: true,
        mode: 'extractive',
        message: 'Extractive local summary generated from source passages.',
      };
    },
    [sources, getSourceChunks, runGroundedInference]
  );

  const synthesizeFlashcardsFromSources = useCallback(
    async (sourceIds: string[]): Promise<{ ok: boolean; count: number; mode: 'ai' | 'extractive'; message: string }> => {
      const targetIds = sourceIds.length > 0 ? sourceIds : selectedSourceIds;
      const newCards: FlashcardItem[] = [];
      const existingQuestions = new Set(flashcards.map((c) => c.question.trim().toLowerCase()));

      for (const sid of targetIds) {
        const src = sources.find((s) => s.id === sid);
        if (!src) continue;
        const chunks = getSourceChunks(sid);
        const text = chunks.length > 0 ? chunks.map((c) => c.text).join('\n\n') : src.excerpt;
        const sentences = text
          .split(/(?<=[.!?।。！？])\s+/u)
          .map((s) => s.trim())
          .filter((s) => s.length > 15);

        for (let i = 0; i < Math.min(4, sentences.length); i++) {
          const sent = sentences[i];
          const q = `From "${src.title}" (concept ${i + 1}): What key principle is stated regarding ${sent.split(/\s+/).slice(0, 4).join(' ')}...?`;
          if (existingQuestions.has(q.toLowerCase())) continue;
          existingQuestions.add(q.toLowerCase());
          newCards.push({
            id: `fc-${sid}-${Date.now()}-${i}`,
            deckId: src.title,
            difficulty: 'Medium',
            question: q,
            answer: sent,
            hint: `Review ${src.title} (${src.citationAnchor}).`,
            keyInvariant: sent,
            sourceCitation: `${src.title} • ${src.citationAnchor}`,
            stabilityDays: 1.5,
            retrievability: 0.9,
            tags: ['Source-Grounded', src.subjectCode],
          });
        }
      }

      if (newCards.length === 0) {
        return {
          ok: false,
          count: 0,
          mode: 'extractive',
          message: 'No new unique concepts found in the selected sources.',
        };
      }

      setFlashcards((prev) => [...newCards, ...prev]);
      setFlashcardState((prev) => ({ ...prev, currentIndex: 0, isFlipped: false }));
      return {
        ok: true,
        count: newCards.length,
        mode: 'extractive',
        message: `Synthesized ${newCards.length} source-grounded flashcards.`,
      };
    },
    [selectedSourceIds, flashcards, sources, getSourceChunks]
  );

  const toggleFlashcardShuffle = useCallback(() => {
    setFlashcardState((prev) => ({ ...prev, shuffled: !prev.shuffled }));
  }, []);

  const completeOnboarding = useCallback(
    (options?: { learningGoal?: string; dailyStudyMinutes?: number }) => {
      if (options?.learningGoal !== undefined) {
        setLearningGoal(options.learningGoal.trim());
      }
      if (options?.dailyStudyMinutes !== undefined) {
        setDailyStudyMinutes(options.dailyStudyMinutes);
      }
      setOnboardingStatus('completed');
    },
    []
  );

  const skipOnboarding = useCallback(() => {
    setOnboardingStatus('skipped');
  }, []);

  const resumeOnboarding = useCallback(() => {
    setOnboardingStatus('pending');
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
  }, []);

  return (
    <AppStateContext.Provider
      value={{
        sidebarCollapsed,
        setSidebarCollapsed,
        commandPaletteOpen,
        setCommandPaletteOpen,
        executionMode,
        setExecutionMode,
        cloudModel,
        setCloudModel,
        neonThinkingLevel,
        setNeonThinkingLevel,
        neonStatus,
        neonStatusMessage,
        refreshNeonStatus,
        connectivity,
        setConnectivity,
        zeroEgressActive,
        setZeroEgressActive,
        cloudConsentGranted,
        setCloudConsentGranted,
        currentUser,
        signOutAndReset,
        onboardingStatus,
        learningGoal,
        dailyStudyMinutes,
        completeOnboarding,
        skipOnboarding,
        resumeOnboarding,
        runGroundedInference,
        executionEvents,
        pendingSyncCount,
        quizAttempts,
        abortActiveInference,
        reducedMotion,
        setReducedMotion,
        highContrast,
        setHighContrast,
        mathEngine,
        setMathEngine,
        activeSubjectId,
        setActiveSubjectId,
        subjects,
        subjectsById,
        createSubject,
        modulesBySubject,
        addSubjectModule,
        selectedSourceIds,
        toggleSourceSelection,
        sources,
        sourcesById,
        searchLibraryContent,
        getSourceChunks,
        sourceSummaries,
        regenerateSourceSummary,
        deleteUserSource,
        addImportedSource,
        ingestDocumentAsync,
        generatedQuizzes,
        startGeneratedQuiz,
        activeLibrarySourceId,
        setActiveLibrarySourceId,
        tutorMessages,
        appendTutorMessage,
        resetTutorConversation,
        quizWorkflowStatus,
        advanceQuizWorkflow,
        importWorkflowStatus,
        advanceImportWorkflow,
        quizState,
        selectQuizAnswer,
        toggleQuizFlag,
        setQuizIndex,
        setQuizConfidence,
        setQuizScratchpad,
        submitQuiz,
        resetQuiz,
        retakeQuiz,
        flashcardState,
        flashcards,
        flashcardSchedule,
        addManualFlashcard,
        deleteFlashcard,
        synthesizeFlashcardsFromSources,
        flipFlashcard,
        rateFlashcard,
        toggleFlashcardShuffle,
        notifications,
        markAllNotificationsRead,
        toasts,
        pushToast,
        dismissToast,
      }}
    >
      {children}
    </AppStateContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAppState(): AppStateContextValue {
  const ctx = useContext(AppStateContext);
  if (!ctx) throw new Error('useAppState must be used inside AppStateProvider');
  return ctx;
}
