import type {
  Citation,
  NeonAvailabilityStatus,
  NeonThinkingLevel,
} from '../types/domain';
import { getFirebaseAuth } from './firebaseClient';

export interface NeonProbeResult {
  status: NeonAvailabilityStatus;
  message: string;
}

export interface NeonInferenceResponse {
  ok: boolean;
  status: NeonAvailabilityStatus;
  modelId: string;
  text: string;
  thoughtSignature?: string;
  message: string;
}

/**
 * Probes the server-side `/api/ai/neon` endpoint without sending any study content.
 */
export async function probeNeonStatus(): Promise<NeonProbeResult> {
  try {
    const res = await fetch('/api/ai/neon', {
      method: 'GET',
      headers: { Accept: 'application/json' },
    });
    const data = (await res.json()) as {
      ok?: boolean;
      status?: NeonAvailabilityStatus;
      message?: string;
    };
    if (res.ok && data.ok) {
      return {
        status: 'ready',
        message: data.message ?? 'Gemini 4 Neon is configured and ready.',
      };
    }
    return {
      status: data.status ?? (res.status === 403 ? 'access_not_enabled' : 'config_missing'),
      message: data.message ?? 'Gemini 4 Neon is not enabled on this deployment.',
    };
  } catch {
    return {
      status: 'config_missing',
      message: 'Gemini 4 Neon server endpoint is unreachable in this environment.',
    };
  }
}

/**
 * Calls the trusted server-side `/api/ai/neon` endpoint with a verified Firebase Auth ID token
 * and minimum relevant grounded citations. Never falls back to another model.
 */
export async function executeNeonInference(params: {
  userId: string;
  task: string;
  prompt: string;
  thinkingLevel?: NeonThinkingLevel;
  maxOutputTokens?: number;
  conversationHistory?: Array<{
    role: 'user' | 'assistant';
    content: string;
    thoughtSignature?: string;
  }>;
  citations: Citation[];
  signal?: AbortSignal;
}): Promise<NeonInferenceResponse> {
  const auth = getFirebaseAuth();
  const fbUser = auth?.currentUser;
  if (!fbUser || fbUser.isAnonymous) {
    return {
      ok: false,
      status: 'auth_required',
      modelId: 'gemini-4-neon',
      text: '',
      message: 'Sign in with a Firebase account to use Gemini 4 Neon (Guest mode cannot call server-side Neon).',
    };
  }

  let idToken: string;
  try {
    idToken = await fbUser.getIdToken();
  } catch {
    return {
      ok: false,
      status: 'auth_required',
      modelId: 'gemini-4-neon',
      text: '',
      message: 'Unable to obtain a valid Firebase Auth ID token.',
    };
  }

  try {
    const res = await fetch('/api/ai/neon', {
      method: 'POST',
      signal: params.signal,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${idToken}`,
      },
      body: JSON.stringify({
        userId: params.userId,
        task: params.task,
        prompt: params.prompt,
        thinkingLevel: params.thinkingLevel ?? 'HIGH',
        maxOutputTokens: params.maxOutputTokens ?? 2048,
        conversationHistory: params.conversationHistory,
        citations: params.citations.slice(0, 4).map((c) => ({
          sourceTitle: c.sourceTitle,
          page: c.page,
          excerpt: c.excerpt.slice(0, 1500),
        })),
      }),
    });

    const data = (await res.json()) as {
      ok?: boolean;
      status?: NeonAvailabilityStatus;
      modelId?: string;
      text?: string;
      thoughtSignature?: string;
      message?: string;
    };

    if (res.ok && data.ok) {
      return {
        ok: true,
        status: 'ready',
        modelId: 'gemini-4-neon',
        text: (data.text ?? '').trim(),
        thoughtSignature: data.thoughtSignature,
        message: 'ok',
      };
    }

    return {
      ok: false,
      status:
        data.status ??
        (res.status === 401
          ? 'auth_required'
          : res.status === 403
            ? 'access_not_enabled'
            : res.status === 429
              ? 'rate_limited'
              : res.status === 503
                ? 'config_missing'
                : 'error'),
      modelId: 'gemini-4-neon',
      text: '',
      message: data.message ?? `Gemini 4 Neon request failed (HTTP ${res.status}).`,
    };
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw err;
    }
    return {
      ok: false,
      status: 'error',
      modelId: 'gemini-4-neon',
      text: '',
      message: 'Network error reaching the Gemini 4 Neon server endpoint.',
    };
  }
}
