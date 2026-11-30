export type ThemePreference = 'clean-alabaster' | 'dark-slate';
export type ResolvedTheme = 'dark' | 'light';

export type ExecutionMode = 'auto' | 'local-only' | 'cloud';
export type ConnectivityStatus = 'online' | 'offline' | 'degraded';
export type MathEngine = 'katex' | 'mathjax-fallback';

export type ScreenTier = 'mvp' | 'v2.5' | 'v3.0';
export type ShellArchetype = 'landing' | 'blank' | 'dashboard';

export interface ScreenDefinition {
  id: string; // e.g. 'S01' .. 'S30'
  title: string;
  shortTitle: string;
  route: string;
  tier: ScreenTier;
  shell: ShellArchetype;
  category:
    | 'Public & Setup'
    | 'Learning Workspace'
    | 'Assessment & Evaluation'
    | 'Analytics & Mastery'
    | 'System & Infrastructure'
    | 'Enterprise & Roadmap (v3.0)';
  iconName: string;
  description: string;
  keywords: string[];
}

export type MasteryState =
  | 'unassessed'
  | 'learning'
  | 'needs-practice'
  | 'developing'
  | 'demonstrated';

export interface SubjectRecord {
  id: string;
  code: string;
  title: string;
  term: string;
  track: string;
  description: string;
  masteryPercent: number;
  statusLabel: string;
  sourcesCount: number;
  conceptsMastered: number;
  conceptsTotal: number;
  flashcardsDue: number;
  nextTopic: string;
  accentVariant: 'primary' | 'on-device' | 'cloud';
}

export interface LibrarySource {
  id: string;
  title: string;
  fileType: 'PDF' | 'Markdown' | 'Text' | 'OCR Image' | 'Audio' | 'Code';
  subjectId: string;
  subjectCode: string;
  sizeLabel: string;
  pagesOrDuration: string;
  chunksCount: number;
  status: 'indexed' | 'ocr-extracted' | 'synthesized' | 'embedding' | 'failed';
  progress?: number;
  sha256Short: string;
  updatedAt: string;
  tags: string[];
  excerpt: string;
  citationAnchor: string;
  similarityScore: number;
}

export interface CitationChunk {
  id: string;
  sourceTitle: string;
  anchor: string;
  similarity: number;
  excerpt: string;
  sha256: string;
  tokenWindow: string;
}

export interface TutorMessage {
  id: string;
  role: 'tutor' | 'student';
  timestamp: string;
  engine: 'on-device' | 'cloud' | 'retrieval-only' | 'unavailable';
  latencyMs?: number;
  content: string;
  formula?: string;
  citations?: CitationChunk[];
  hypotheses?: { id: string; label: string; text: string; isRecommended?: boolean }[];
}

export interface QuizQuestion {
  id: string;
  index: number;
  topic: string;
  difficulty: 'Foundational' | 'Rigorous / Graduate' | 'Frontier / Research';
  sourceCitation: CitationChunk;
  prompt: string;
  formula?: string;
  options: { id: string; label: string; text: string }[];
  correctOptionId: string;
  hint: string;
  explanation: string;
}

export interface FlashcardItem {
  id: string;
  deckId: string;
  tags: string[];
  difficulty: string;
  question: string;
  formula?: string;
  hint: string;
  answer: string;
  keyInvariant: string;
  sourceCitation: string;
  stabilityDays: number;
  retrievability: number;
}

export interface KnowledgeNode {
  id: string;
  code: string;
  title: string;
  cluster: string;
  mastery: number;
  state: MasteryState;
  x: number;
  y: number;
  prerequisites: string[];
  quizzesTaken: number;
  socraticRuns: number;
  cardsSolved: number;
  misconception?: string;
  retentionCurve: number[];
}

export interface TelemetryEntry {
  id: string;
  timestamp: string;
  operation: string;
  contextDetail: string;
  policy: 'Local Only' | 'Auto-Adaptive' | 'Cloud Opt-In';
  substrate: 'on-device' | 'cloud';
  model: string;
  latencyLabel: string;
  egressLabel: string;
  fallbackReason: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  description: string;
  timestamp: string;
  category: 'decay' | 'sync' | 'hardware' | 'roadmap';
  unread: boolean;
  route?: string;
}

/* ==========================================================================
   Phase 03 Domain Contracts
   ========================================================================== */

export interface UserProfile {
  uid: string;
  email: string | null;
  displayName: string;
  isGuest: boolean;
  createdAt: number;
}

export interface ChapterRecord {
  id: string;
  subjectId: string;
  order: number;
  title: string;
  objective: string;
  masteryPercent: number;
  status: 'locked' | 'active' | 'mastered';
}

export interface SourceDocument {
  id: string;
  userId: string;
  subjectId: string;
  title: string;
  fileType: 'PDF' | 'Markdown' | 'Text' | 'Paste';
  sha256: string;
  byteLength: number;
  pageCount: number;
  createdAt: number;
  updatedAt: number;
}

export interface SourceChunk {
  id: string;
  sourceId: string;
  sourceTitle: string;
  page: number;
  startOffset: number;
  endOffset: number;
  text: string;
  tokenCount: number;
}

export interface Citation {
  chunkId: string;
  sourceId: string;
  sourceTitle: string;
  page: number;
  startOffset: number;
  endOffset: number;
  excerpt: string;
  score: number;
}

export interface ConceptNode {
  id: string;
  code: string;
  title: string;
  subjectId: string;
  masteryState: MasteryState;
  masteryScore: number;
  evidenceCount: number;
}

export interface ConceptRelationship {
  fromId: string;
  toId: string;
  type: 'prerequisite' | 'related' | 'extends';
}

export interface QuestionRecord {
  id: string;
  prompt: string;
  type: 'mcq' | 'true-false';
  options: { id: string; label: string; text: string }[];
  correctOptionId: string;
  difficulty: 'Foundational' | 'Rigorous / Graduate' | 'Frontier / Research';
  topic: string;
  explanation: string;
  citation?: Citation;
}

export interface QuizRecord {
  id: string;
  userId: string;
  subjectId: string;
  title: string;
  questions: QuestionRecord[];
  createdAt: number;
}

export interface QuizAttempt {
  id: string;
  quizId: string;
  userId: string;
  subjectId: string;
  answers: Record<string, string>;
  flaggedIds: string[];
  scorePercent: number;
  correctCount: number;
  totalCount: number;
  completedAt: number;
}

export interface ReviewEvent {
  id: string;
  cardId: string;
  userId: string;
  rating: 1 | 2 | 3 | 4;
  stabilityDays: number;
  difficulty: number;
  dueAt: number;
  reviewedAt: number;
}

export interface LearningPack {
  id: string;
  title: string;
  subjectId: string;
  version: string;
  sourceIds: string[];
  byteLength: number;
  downloadedAt: number | null;
}

export interface SyncOperation {
  opId: string;
  userId: string;
  entityType: 'subject' | 'source' | 'quiz_attempt' | 'review_event' | 'summary';
  entityId: string;
  action: 'upsert' | 'delete';
  payload: unknown;
  idempotencyKey: string;
  createdAt: number;
  retryCount: number;
  nextRetryAt: number;
  status: 'queued' | 'syncing' | 'completed' | 'conflict' | 'failed';
  version: number;
}

export interface PrivacyPolicy {
  executionMode: ExecutionMode;
  cloudConsentGranted: boolean;
  zeroEgressEnforced: boolean;
}

export type CloudModelSelection = 'gemini-3.5-flash-lite' | 'gemini-4-neon';
export type NeonThinkingLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'XHIGH';
export type NeonAvailabilityStatus =
  | 'ready'
  | 'access_not_enabled'
  | 'config_missing'
  | 'auth_required'
  | 'rate_limited'
  | 'in_progress'
  | 'error';

export interface InferenceRequest {
  requestId: string;
  userId: string;
  task: 'summarize' | 'tutor' | 'quiz_generate' | 'flashcards';
  prompt: string;
  sourceIds: string[];
  policy: PrivacyPolicy;
  cloudModel?: CloudModelSelection;
  thinkingLevel?: NeonThinkingLevel;
  temperature?: number;
  conversationId?: string;
  conversationHistory?: Array<{
    role: 'user' | 'assistant';
    content: string;
    thoughtSignature?: string;
  }>;
}

export interface InferenceResult {
  requestId: string;
  ok: boolean;
  text: string;
  executionLocation: 'on-device' | 'cloud' | 'none';
  modelId: string;
  durationMs: number;
  citations: Citation[];
  status:
    | 'success'
    | 'setup_required'
    | 'blocked_by_policy'
    | 'offline'
    | 'access_not_enabled'
    | 'config_missing'
    | 'auth_required'
    | 'rate_limited'
    | 'error';
  cached?: boolean;
  thoughtSignature?: string;
  errorMessage?: string;
}

export interface ExecutionEvent {
  id: string;
  timestamp: number;
  userId: string;
  task: InferenceRequest['task'];
  requestedMode: ExecutionMode;
  verifiedLocation: 'on-device' | 'cloud' | 'none';
  modelId: string;
  durationMs: number | null;
  success: boolean;
  fallbackReason: string;
  connectivity: ConnectivityStatus;
}
