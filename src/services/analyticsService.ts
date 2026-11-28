import { logEvent } from 'firebase/analytics';
import { getFirebaseAnalytics, setFirebaseAnalyticsConsent } from './firebaseClient';

export type AnalyticsEventName =
  | 'onboarding_completed'
  | 'study_session_started'
  | 'document_imported'
  | 'summary_generated'
  | 'tutor_session_started'
  | 'quiz_started'
  | 'quiz_completed'
  | 'flashcard_reviewed'
  | 'offline_learning_started'
  | 'feature_used';

const ANALYTICS_CONSENT_KEY = 'rl_analytics_consent_v1';

const BLOCKED_PARAM_KEYS = new Set([
  'email',
  'password',
  'otp',
  'token',
  'prompt',
  'content',
  'excerpt',
  'documentText',
]);

/**
 * Opt-in Analytics consent state (defaults to `false` until user grants consent).
 */
export function getAnalyticsConsent(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(ANALYTICS_CONSENT_KEY) === 'granted';
  } catch {
    return false;
  }
}

export function setAnalyticsConsent(granted: boolean): void {
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(ANALYTICS_CONSENT_KEY, granted ? 'granted' : 'declined');
    } catch {
      // Ignore private-mode storage restrictions
    }
  }
  void setFirebaseAnalyticsConsent(granted);
}

/**
 * Strips any potentially sensitive keys before forwarding analytics params.
 */
export function sanitizeAnalyticsParams(
  params?: Record<string, string | number | boolean>
): Record<string, string | number | boolean> {
  if (!params) return {};
  const clean: Record<string, string | number | boolean> = {};
  for (const [k, v] of Object.entries(params)) {
    if (BLOCKED_PARAM_KEYS.has(k)) continue;
    clean[k] = typeof v === 'string' ? v.slice(0, 64) : v;
  }
  return clean;
}

const recentEvents = new Map<string, number>();

/**
 * Consent-aware, privacy-conscious analytics logger.
 * - Never initializes Analytics or logs events unless `getAnalyticsConsent() === true`.
 * - Never sends events when Private Mode (`zeroEgressActive`) is enabled.
 * - Deduplicates identical events within 1500ms (StrictMode / rerender guard).
 */
export async function trackLearningEvent(
  name: AnalyticsEventName,
  options?: {
    zeroEgressActive?: boolean;
    params?: Record<string, string | number | boolean>;
  }
): Promise<boolean> {
  if (options?.zeroEgressActive) return false;
  if (!getAnalyticsConsent()) return false;

  const dedupeKey = `${name}:${JSON.stringify(options?.params ?? {})}`;
  const now = Date.now();
  const prev = recentEvents.get(dedupeKey);
  if (prev !== undefined && now - prev < 1500) {
    return false;
  }
  recentEvents.set(dedupeKey, now);
  if (recentEvents.size > 100) {
    const oldest = recentEvents.keys().next().value;
    if (oldest !== undefined) recentEvents.delete(oldest);
  }

  try {
    const analytics = await getFirebaseAnalytics();
    if (!analytics) return false;
    logEvent(analytics, name, sanitizeAnalyticsParams(options?.params));
    return true;
  } catch {
    return false;
  }
}
