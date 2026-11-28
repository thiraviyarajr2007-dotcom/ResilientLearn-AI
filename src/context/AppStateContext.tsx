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
import { trackLearningEvent } from '../services/analyticsService';
import { HybridAIService } from '../services/aiService';
import { domainEventBus } from '../services/domainEvents';
import { signOutAccount, subscribeAuthState } from '../services/firebaseClient';
import { ensureUserProfile } from '../services/firestoreRepository';
import { scheduleNextReview, type FSRSCardState } from '../services/fsrsEngine';
import { chunkText, ingestSourceInput } from '../services/ingestionEngine';
import { MultiTabCoordinator } from '../services/multiTabSync';
import { idbPut, PersistentSyncQueue, writeOpfsFile } from '../services/offlineStorage';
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
  connectivity: ConnectivityStatus;
  setConnectivity: (status: ConnectivityStatus) => void;
  zeroEgressActive: boolean;
  setZeroEgressActive: (v: boolean) => void;
  cloudConsentGranted: boolean;
  setCloudConsentGranted: (v: boolean) => void;
  currentUser: UserProfile;
  signOutAndReset: () => Promise<void>;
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
  const [cloudConsentGranted, setCloudConsentGranted] = useState(
    (initial.zeroEgressActive ?? true) ? false : (initial.cloudConsentGranted ?? false)
  );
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
    for (const src of INITIAL_SOURCES) {
      const chunks = chunkText(src.excerpt, {
        sourceId: src.id,
        sourceTitle: src.title,
        pageCount: 1,
      });
      indexedChunksRef.current.set(src.id, chunks);
      engine.addChunks(chunks);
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
      const nextUid = fbUser ? fbUser.uid : 'guest-local';
      if (nextUid !== hydratedUidRef.current) {
        activeAbortRef.current?.abort();
        activeAbortRef.current = null;
        aiService.invalidateUserCache(hydratedUidRef.current);

        // Hydrate account-scoped preferences & consent strictly from nextUid's storage
        const nextPersisted = loadPersistedState(nextUid);
        const nextZeroEgress = nextPersisted.zeroEgressActive ?? true;
        const nextMode = nextPersisted.executionMode ?? 'auto';
        const nextConsent = nextZeroEgress ? false : (nextPersisted.cloudConsentGranted ?? false);

        hydratedUidRef.current = nextUid;
        setZeroEgressActive(nextZeroEgress);
        setExecutionMode(nextMode);
        setCloudConsentGranted(nextConsent);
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
  }, [aiService]);

  const signOutAndReset = useCallback(async () => {
    activeAbortRef.current?.abort();
    activeAbortRef.current = null;
    aiService.invalidateUserCache(currentUser.uid);
    await signOutAccount();
    setCloudConsentGranted(false);
    setTutorMessages(INITIAL_TUTOR_MESSAGES);
    setQuizAttempts([]);
    setExecutionEvents([]);
  }, [aiService, currentUser.uid]);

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
    const initialDuration = 684;
    return {
      activeQuizId: initial.activeQuizId ?? 'q-04',
      startedAt: initial.quizStartedAt ?? now,
      deadlineAt: initial.quizDeadlineAt ?? now + initialDuration * 1000,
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
      remainingSeconds: initialDuration,
      submitted: initial.quizSubmitted ?? false,
    };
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

  // Persist lightweight domain & UI preferences per userId across navigation & reloads
  useEffect(() => {
    if (hydratedUidRef.current !== currentUser.uid) return;
    savePersistedState(
      {
        activeSubjectId,
        selectedSourceIds,
        activeLibrarySourceId,
        executionMode,
        connectivity,
        zeroEgressActive,
        cloudConsentGranted,
        reducedMotion,
        highContrast,
        mathEngine,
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
    activeSubjectId,
    selectedSourceIds,
    activeLibrarySourceId,
    executionMode,
    connectivity,
    zeroEgressActive,
    cloudConsentGranted,
    reducedMotion,
    highContrast,
    mathEngine,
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
      setSources((prev) => {
        if (prev.some((s) => s.id === source.id)) return prev;
        return [source, ...prev];
      });
      setActiveLibrarySourceId(source.id);
      setSelectedSourceIds((prev) => (prev.includes(source.id) ? prev : [source.id, ...prev]));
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

      setSources((prev) => [libraryEntry, ...prev.filter((s) => s.id !== libraryEntry.id)]);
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
        fallbackQuestions: INITIAL_QUIZ_QUESTIONS,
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

  const submitQuiz = useCallback(
    (quizId?: string) => {
      const targetId = quizId ?? quizState.activeQuizId ?? 'q-04';
      const activeQuestions = generatedQuizzes[targetId]?.questions ?? INITIAL_QUIZ_QUESTIONS;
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
      activeQuizId: 'q-04',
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
        signOutAndReset,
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
        ingestDocumentAsync,
        generatedQuizzes,
        startGeneratedQuiz,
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

// eslint-disable-next-line react-refresh/only-export-components
export function useAppState(): AppStateContextValue {
  const ctx = useContext(AppStateContext);
  if (!ctx) throw new Error('useAppState must be used inside AppStateProvider');
  return ctx;
}
