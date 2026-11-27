/**
 * DSA & Finite-State Machine Utilities
 * Normalized entity indexing, deduplicated membership helpers, ranked search, and FSM transition guards.
 */

export type QuizWorkflowStatus =
  | 'idle'
  | 'configured'
  | 'loading'
  | 'active'
  | 'submitting'
  | 'completed'
  | 'error';

export type ImportWorkflowStatus =
  | 'idle'
  | 'validating'
  | 'parsing'
  | 'preview'
  | 'saving'
  | 'completed'
  | 'error';

const QUIZ_TRANSITIONS: Record<QuizWorkflowStatus, ReadonlySet<QuizWorkflowStatus>> = {
  idle: new Set(['configured', 'active']),
  configured: new Set(['loading', 'active', 'idle']),
  loading: new Set(['active', 'error']),
  active: new Set(['submitting', 'completed', 'idle']),
  submitting: new Set(['completed', 'error']),
  completed: new Set(['idle', 'configured', 'active']),
  error: new Set(['idle', 'configured']),
};

const IMPORT_TRANSITIONS: Record<ImportWorkflowStatus, ReadonlySet<ImportWorkflowStatus>> = {
  idle: new Set(['validating', 'error']),
  validating: new Set(['parsing', 'preview', 'error']),
  parsing: new Set(['preview', 'error']),
  preview: new Set(['saving', 'idle', 'error']),
  saving: new Set(['completed', 'error']),
  completed: new Set(['idle', 'validating']),
  error: new Set(['idle', 'validating']),
};

/**
 * Validates and executes a Quiz FSM state transition.
 * Time complexity: O(1) average via Set lookup.
 */
export function transitionQuizStatus(
  current: QuizWorkflowStatus,
  next: QuizWorkflowStatus
): QuizWorkflowStatus {
  if (current === next) return current;
  return QUIZ_TRANSITIONS[current].has(next) ? next : current;
}

/**
 * Validates and executes an Import FSM state transition.
 * Time complexity: O(1) average via Set lookup.
 */
export function transitionImportStatus(
  current: ImportWorkflowStatus,
  next: ImportWorkflowStatus
): ImportWorkflowStatus {
  if (current === next) return current;
  return IMPORT_TRANSITIONS[current].has(next) ? next : current;
}

/**
 * Builds a normalized Map<string, T> keyed by `id` for fast ID lookups.
 * Time complexity: O(N), Space complexity: O(N).
 */
export function indexById<T extends { id: string }>(items: readonly T[]): Map<string, T> {
  const map = new Map<string, T>();
  for (const item of items) {
    map.set(item.id, item);
  }
  return map;
}

/**
 * Case-insensitive ranked filter over items with `title` and optional `tags`/`description`.
 * Exact prefix matches rank above substring matches.
 * Time complexity: O(N * M) where N = items, M = average text length; Space complexity: O(K) for K matches.
 */
export function rankSearchItems<T>(
  items: readonly T[],
  query: string,
  getFields: (item: T) => { primary: string; secondary?: string[] }
): T[] {
  const q = query.trim().toLowerCase();
  if (!q) return [...items];

  const scored: { item: T; score: number }[] = [];
  for (const item of items) {
    const { primary, secondary = [] } = getFields(item);
    const pLower = primary.toLowerCase();
    let score = 0;
    if (pLower.startsWith(q)) score += 3;
    else if (pLower.includes(q)) score += 2;
    else if (secondary.some((s) => s.toLowerCase().includes(q))) score += 1;

    if (score > 0) {
      scored.push({ item, score });
    }
  }

  scored.sort((a, b) => b.score - a.score);
  return scored.map((s) => s.item);
}

/**
 * Returns true when an interactive keyboard event originates inside an editable field
 * so global shortcuts (e.g., Space, 1-4) do not hijack typing.
 */
export function isEditableTarget(target: EventTarget | null): boolean {
  const el = target as HTMLElement | null;
  if (!el) return false;
  const tag = el.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable;
}
