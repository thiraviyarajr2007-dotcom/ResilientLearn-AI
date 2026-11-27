/**
 * Centralized Route Registry & Dynamic Route Builders
 * Single source of truth for canonical routes, parameter encoding, and safe internal navigation.
 */

export const ROUTES = {
  landing: '/',
  auth: '/auth',
  onboarding: '/onboarding',
  setup: '/setup',
  dashboard: '/dashboard',
  subjectsIndex: '/subjects',
  subject: (id: string) => `/subjects/${encodeURIComponent(id)}`,
  library: '/library',
  import: '/import',
  summarizeIndex: '/summarize',
  summarize: (id: string) => `/summarize/${encodeURIComponent(id)}`,
  tutor: '/tutor',
  quizNew: '/quiz/new',
  quiz: (id: string) => `/quiz/${encodeURIComponent(id)}`,
  quizResults: (id: string) => `/quiz/${encodeURIComponent(id)}/results`,
  flashcards: '/flashcards',
  knowledgeDna: '/knowledge-dna',
  offline: '/offline',
  observability: '/observability',
  settings: '/settings',
  roadmap: {
    mindmap: '/roadmap/v2.5/mindmap',
    planner: '/roadmap/v2.5/planner',
    exam: '/roadmap/v2.5/exam',
    revision: '/roadmap/v2.5/revision',
    analytics: '/roadmap/v2.5/analytics',
    focus: '/roadmap/v2.5/focus',
    rooms: '/roadmap/v3.0/rooms',
    market: '/roadmap/v3.0/market',
    teacher: '/roadmap/v3.0/teacher',
    admin: '/roadmap/v3.0/admin',
    billing: '/roadmap/v3.0/billing',
    support: '/roadmap/v3.0/support',
  },
} as const;

export const VALID_QUIZ_IDS = new Set<string>(['q-04', 'q-01', 'q-02', 'q-03', 'custom']);

/**
 * Validates that a redirect target is a safe relative internal path (prevents open redirects).
 */
export function isSafeInternalPath(path: string): boolean {
  return path.startsWith('/') && !path.startsWith('//') && !path.includes('://');
}
