import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  INITIAL_FLASHCARDS,
  INITIAL_NOTIFICATIONS,
  INITIAL_QUIZ_QUESTIONS,
  INITIAL_SOURCES,
  INITIAL_TUTOR_MESSAGES,
  SUBJECTS_DATA,
} from '../data/mockData';
import { loadPersistedState, savePersistedState } from '../storage/persistence';
import type {
  ConnectivityStatus,
  ExecutionMode,
  LibrarySource,
  MathEngine,
  NotificationItem,
  SubjectRecord,
  TutorMessage,
} from '../types/domain';
import {
  indexById,
  transitionImportStatus,
  transitionQuizStatus,
  type ImportWorkflowStatus,
  type QuizWorkflowStatus,
} from '../utils/dsa';
import { HybridAIService } from '../services/aiService';
import { domainEventBus } from '../services/domainEvents';
import { subscribeAuthState } from '../services/firebaseClient';
import { scheduleNextReview, type FSRSCardState } from '../services/fsrsEngine';
import { chunkText } from '../services/ingestionEngine';
import { MultiTabCoordinator } from '../services/multiTabSync';
import { PersistentSyncQueue } from '../services/offlineStorage';
import { scoreQuizAttempt } from '../services/quizEngine';
import { BM25RetrievalEngine } from '../services/retrievalEngine';
import type { ExecutionEvent, InferenceRequest, InferenceResult, QuizAttempt, UserProfile } from '../types/domain';

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant: 'info' | 'success' | 'warning' | 'error';
}

interface QuizSessionState {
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
  connectivity: ConnectivityStatus;
  setConnectivity: (status: ConnectivityStatus) => void;
  zeroEgressActive: boolean;
  setZeroEgressActive: (v: boolean) => void;
  cloudConsentGranted: boolean;
  setCloudConsentGranted: (v: boolean) => void;
  currentUser: UserProfile;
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
  subjectsById: Map<string, SubjectRecord>;
  selectedSourceIds: string[];
  toggleSourceSelection: (id: string) => void;
  sources: LibrarySource[];
  sourcesById: Map<string, LibrarySource>;
  addImportedSource: (source: LibrarySource) => void;
  activeLibrarySourceId: string;
  setActiveLibrarySourceId: (id: string) => void;
  tutorMessages: TutorMessage[];
  appendTutorMessage: (msg: TutorMessage) => void;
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
  submitQuiz: () => void;
  resetQuiz: () => void;
  flashcardState: FlashcardSessionState;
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
  const [connectivity, setConnectivity] = useState<ConnectivityStatus>(
    initial.connectivity ??
      (typeof navigator !== 'undefined' && navigator.onLine === false ? 'offline' : 'online')
  );
  const [zeroEgressActive, setZeroEgressActive] = useState(initial.zeroEgressActive ?? true);
  const [cloudConsentGranted, setCloudConsentGranted] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(initial.reducedMotion ?? false);
  const [highContrast, setHighContrast] = useState(initial.highContrast ?? false);
  const [mathEngine, setMathEngine] = useState<MathEngine>(initial.mathEngine ?? 'katex');
  const [activeSubjectId, setActiveSubjectId] = useState<string>(
    initial.activeSubjectId ?? SUBJECTS_DATA[0].id
  );
  const [currentUser, setCurrentUser] = useState<UserProfile>({
    uid: 'guest-local',
    email: null,
    displayName: 'Local Guest Scholar',
    isGuest: true,
    createdAt: Date.now(),
  });
  const [executionEvents, setExecutionEvents] = useState<ExecutionEvent[]>([]);
  const [pendingSyncCount, setPendingSyncCount] = useState(0);
  const [quizAttempts, setQuizAttempts] = useState<QuizAttempt[]>([]);
  const activeAbortRef = useRef<AbortController | null>(null);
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

  // Real-time privacy enforcement: abort in-flight cloud requests immediately when local-only is enabled
  useEffect(() => {
    if (zeroEgressActive || executionMode === 'local-only') {
      activeAbortRef.current?.abort();
      activeAbortRef.current = null;
    }
    domainEventBus.emit('PrivacyPolicyChanged', { zeroEgressActive, executionMode });
    multiTab.broadcast({ kind: 'privacy_policy', zeroEgressActive, executionMode });
  }, [zeroEgressActive, executionMode, multiTab]);

  const retrievalEngine = useMemo(() => {
    const engine = new BM25RetrievalEngine();
    for (const src of INITIAL_SOURCES) {
      engine.addChunks(
        chunkText(src.excerpt, {
          sourceId: src.id,
          sourceTitle: src.title,
          pageCount: 1,
        })
      );
    }
    return engine;
  }, []);

  const aiService = useMemo(() => new HybridAIService(retrievalEngine), [retrievalEngine]);
  const syncQueue = useMemo(() => new PersistentSyncQueue(), []);

  useEffect(() => {
    let active = true;
    void syncQueue.hydrateFromStorage().then((restoredCount) => {
      if (active && restoredCount > 0) {
        setPendingSyncCount(syncQueue.pendingCount);
      }
    });
    return () => {
      active = false;
    };
  }, [syncQueue]);

  useEffect(() => {
    return subscribeAuthState((fbUser) => {
      if (fbUser) {
        setCurrentUser({
          uid: fbUser.uid,
          email: fbUser.email,
          displayName: fbUser.displayName ?? fbUser.email ?? 'Authenticated Scholar',
          isGuest: false,
          createdAt: Date.now(),
        });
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
  }, []);

  const [sources, setSources] = useState<LibrarySource[]>(INITIAL_SOURCES);
  const [selectedSourceIds, setSelectedSourceIds] = useState<string[]>(
    initial.selectedSourceIds ?? ['src-vaswani', 'src-goodfellow', 'src-cs224n']
  );
  const [activeLibrarySourceId, setActiveLibrarySourceId] = useState<string>(
    initial.activeLibrarySourceId ?? 'src-vaswani'
  );
  const [tutorMessages, setTutorMessages] = useState<TutorMessage[]>(INITIAL_TUTOR_MESSAGES);

  const [quizWorkflowStatus, setQuizWorkflowStatus] = useState<QuizWorkflowStatus>('active');
  const [importWorkflowStatus, setImportWorkflowStatus] = useState<ImportWorkflowStatus>('idle');

  const [quizState, setQuizState] = useState<QuizSessionState>({
    currentIndex: initial.quizCurrentIndex ?? 3,
    answers: initial.quizAnswers ?? {
      'q-1': 'b',
      'q-2': 'a',
      'q-3': 'c',
      'q-4': 'b',
    },
    flaggedIds: initial.quizFlaggedIds ?? ['q-4', 'q-5'],
    confidenceByQuestion: { 'q-4': 3 },
    scratchpadNotes: {},
    remainingSeconds: 684,
    submitted: initial.quizSubmitted ?? false,
  });

  const [flashcardState, setFlashcardState] = useState<FlashcardSessionState>({
    currentIndex: initial.flashcardCurrentIndex ?? 0,
    isFlipped: false,
    ratings: initial.flashcardRatings ?? {},
    shuffled: true,
  });

  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const subjectsById = useMemo(() => indexById(SUBJECTS_DATA), []);
  const sourcesById = useMemo(() => indexById(sources), [sources]);

  useEffect(() => {
    document.documentElement.setAttribute('data-reduced-motion', String(reducedMotion));
  }, [reducedMotion]);

  useEffect(() => {
    document.documentElement.setAttribute('data-high-contrast', String(highContrast));
  }, [highContrast]);

  // Persist lightweight domain & UI preferences across navigation & reloads
  useEffect(() => {
    savePersistedState({
      activeSubjectId,
      selectedSourceIds,
      activeLibrarySourceId,
      executionMode,
      connectivity,
      zeroEgressActive,
      reducedMotion,
      highContrast,
      mathEngine,
      quizAnswers: quizState.answers,
      quizFlaggedIds: quizState.flaggedIds,
      quizCurrentIndex: quizState.currentIndex,
      quizSubmitted: quizState.submitted,
      flashcardRatings: flashcardState.ratings,
      flashcardCurrentIndex: flashcardState.currentIndex,
    });
  }, [
    activeSubjectId,
    selectedSourceIds,
    activeLibrarySourceId,
    executionMode,
    connectivity,
    zeroEgressActive,
    reducedMotion,
    highContrast,
    mathEngine,
    quizState.answers,
    quizState.flaggedIds,
    quizState.currentIndex,
    quizState.submitted,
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
      retrievalEngine.addChunks(
        chunkText(source.excerpt, {
          sourceId: source.id,
          sourceTitle: source.title,
          pageCount: 1,
        })
      );
      aiService.invalidateSourceCache(source.id);
      setSources((prev) => {
        if (prev.some((s) => s.id === source.id)) return prev;
        return [source, ...prev];
      });
      setActiveLibrarySourceId(source.id);
      setSelectedSourceIds((prev) => (prev.includes(source.id) ? prev : [source.id, ...prev]));
    },
    [retrievalEngine, aiService]
  );

  const appendTutorMessage = useCallback((msg: TutorMessage) => {
    setTutorMessages((prev) => [...prev, msg]);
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

  const setQuizIndex = useCallback((idx: number) => {
    const bounded = Math.max(0, Math.min(INITIAL_QUIZ_QUESTIONS.length - 1, idx));
    setQuizState((prev) => ({ ...prev, currentIndex: bounded }));
  }, []);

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

  const submitQuiz = useCallback(() => {
    const { attempt } = scoreQuizAttempt({
      quizId: 'q-04',
      userId: currentUser.uid,
      subjectId: activeSubjectId,
      questions: INITIAL_QUIZ_QUESTIONS,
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
    setNotifications((prev) => [
      {
        id: `notif-quiz-${attempt.completedAt}`,
        title: `Quiz Completed: ${attempt.scorePercent}%`,
        description: `${attempt.correctCount}/${attempt.totalCount} correct • Mastery evidence updated.`,
        timestamp: 'Just now',
        category: 'sync',
        unread: true,
        route: '/quiz/q-04/results',
      },
      ...prev,
    ]);
  }, [currentUser.uid, activeSubjectId, quizState.answers, quizState.flaggedIds]);

  const resetQuiz = useCallback(() => {
    setQuizWorkflowStatus('active');
    setQuizState({
      currentIndex: 0,
      answers: {},
      flaggedIds: [],
      confidenceByQuestion: {},
      scratchpadNotes: {},
      remainingSeconds: 900,
      submitted: false,
    });
  }, []);

  const flipFlashcard = useCallback(() => {
    setFlashcardState((prev) => ({ ...prev, isFlipped: !prev.isFlipped }));
  }, []);

  const rateFlashcard = useCallback(
    (cardId: string, rating: 1 | 2 | 3 | 4) => {
      const card = INITIAL_FLASHCARDS.find((c) => c.id === cardId);
      const baseState: FSRSCardState = {
        cardId,
        stabilityDays: card?.stabilityDays ?? 2,
        difficulty: 5,
        reps: 1,
        lapses: 0,
        dueAt: Date.now(),
        lastReviewedAt: Date.now() - 86_400_000,
      };
      const nextFsrs = scheduleNextReview(baseState, rating);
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
        currentIndex: (prev.currentIndex + 1) % INITIAL_FLASHCARDS.length,
      }));
    },
    [currentUser, syncQueue]
  );

  const abortActiveInference = useCallback(() => {
    activeAbortRef.current?.abort();
    activeAbortRef.current = null;
  }, []);

  const runGroundedInference = useCallback(
    async (task: InferenceRequest['task'], prompt: string, sourceIds?: string[]) => {
      activeAbortRef.current?.abort();
      const controller = new AbortController();
      activeAbortRef.current = controller;

      try {
        domainEventBus.emit('InferenceStarted', { task, executionMode });
        const result = await aiService.execute(
          {
            requestId: `req-${Date.now()}`,
            userId: currentUser.uid,
            task,
            prompt,
            sourceIds: sourceIds ?? selectedSourceIds,
            policy: {
              executionMode,
              cloudConsentGranted,
              zeroEgressEnforced: zeroEgressActive,
            },
          },
          connectivity,
          controller.signal
        );
        setExecutionEvents(aiService.getExecutionLedger().list(currentUser.uid));
        domainEventBus.emit(result.ok ? 'InferenceCompleted' : 'InferenceFailed', {
          task,
          status: result.status,
          durationMs: result.durationMs,
        });
        return result;
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Inference failed unexpectedly.';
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
    [aiService, currentUser.uid, selectedSourceIds, executionMode, cloudConsentGranted, zeroEgressActive, connectivity]
  );

  const toggleFlashcardShuffle = useCallback(() => {
    setFlashcardState((prev) => ({ ...prev, shuffled: !prev.shuffled }));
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
        connectivity,
        setConnectivity,
        zeroEgressActive,
        setZeroEgressActive,
        cloudConsentGranted,
        setCloudConsentGranted,
        currentUser,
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
        subjectsById,
        selectedSourceIds,
        toggleSourceSelection,
        sources,
        sourcesById,
        addImportedSource,
        activeLibrarySourceId,
        setActiveLibrarySourceId,
        tutorMessages,
        appendTutorMessage,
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
        flashcardState,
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

export function useAppState(): AppStateContextValue {
  const ctx = useContext(AppStateContext);
  if (!ctx) throw new Error('useAppState must be used inside AppStateProvider');
  return ctx;
}
