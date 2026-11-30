import { createVerify } from 'node:crypto';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';

export const NEON_MODEL_ID = 'gemini-4-neon';
export const MAX_NEON_BODY_BYTES = 64_000;
export const MAX_NEON_PROMPT_CHARS = 24_000;
export const MAX_NEON_HISTORY_TURNS = 12;

export type NeonServerStatus =
  | 'ready'
  | 'config_missing'
  | 'access_not_enabled'
  | 'auth_required'
  | 'rate_limited'
  | 'error';

export type NeonThinkingLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'XHIGH';

export interface NeonServerRequestBody {
  userId?: string;
  task?: string;
  prompt?: string;
  thinkingLevel?: string;
  maxOutputTokens?: number;
  conversationHistory?: Array<{
    role: 'user' | 'assistant';
    content: string;
    thoughtSignature?: string;
  }>;
  citations?: Array<{
    sourceTitle: string;
    page: number;
    excerpt: string;
  }>;
}

export interface NeonServerResponseBody {
  ok: boolean;
  status: NeonServerStatus;
  modelId: string;
  text?: string;
  thoughtSignature?: string;
  errorCode?: string;
  message: string;
  retryAfterSeconds?: number;
}

export interface VerifiedFirebaseToken {
  uid: string;
  email?: string;
  signInProvider?: string;
}

interface CertCache {
  certs: Record<string, string>;
  expiresAt: number;
}

let certCache: CertCache | null = null;

async function fetchGoogleCerts(): Promise<Record<string, string>> {
  const now = Date.now();
  if (certCache && now < certCache.expiresAt) {
    return certCache.certs;
  }
  const res = await fetch(
    'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com'
  );
  if (!res.ok) {
    throw new Error(`Failed to fetch Firebase public keys (${res.status})`);
  }
  const cacheControl = res.headers.get('cache-control') ?? '';
  const maxAgeMatch = /max-age=(\d+)/i.exec(cacheControl);
  const maxAgeMs = maxAgeMatch ? Number(maxAgeMatch[1]) * 1000 : 300_000;
  const certs = (await res.json()) as Record<string, string>;
  certCache = { certs, expiresAt: now + maxAgeMs };
  return certs;
}

function decodeBase64Url(segment: string): Buffer {
  const normalized = segment.replace(/-/g, '+').replace(/_/g, '/');
  const pad = normalized.length % 4 === 0 ? '' : '='.repeat(4 - (normalized.length % 4));
  return Buffer.from(`${normalized}${pad}`, 'base64');
}

export async function verifyFirebaseIdToken(
  authHeader: string | undefined,
  projectId: string,
  certLoader: () => Promise<Record<string, string>> = fetchGoogleCerts
): Promise<VerifiedFirebaseToken> {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new Error('AUTH_MISSING');
  }
  const token = authHeader.slice('Bearer '.length).trim();
  const parts = token.split('.');
  if (parts.length !== 3) {
    throw new Error('AUTH_MALFORMED');
  }

  const [headerB64, payloadB64, sigB64] = parts;
  const header = JSON.parse(decodeBase64Url(headerB64).toString('utf8')) as {
    alg?: string;
    kid?: string;
  };
  if (header.alg !== 'RS256' || !header.kid) {
    throw new Error('AUTH_INVALID_ALG');
  }

  const certs = await certLoader();
  const certPem = certs[header.kid];
  if (!certPem) {
    throw new Error('AUTH_UNKNOWN_KID');
  }

  const verifier = createVerify('RSA-SHA256');
  verifier.update(`${headerB64}.${payloadB64}`);
  verifier.end();
  const validSig = verifier.verify(certPem, decodeBase64Url(sigB64));
  if (!validSig) {
    throw new Error('AUTH_BAD_SIGNATURE');
  }

  const payload = JSON.parse(decodeBase64Url(payloadB64).toString('utf8')) as {
    aud?: string;
    iss?: string;
    sub?: string;
    exp?: number;
    iat?: number;
    email?: string;
    firebase?: { sign_in_provider?: string };
  };

  const nowSec = Math.floor(Date.now() / 1000);
  if (payload.aud !== projectId) throw new Error('AUTH_BAD_AUD');
  if (payload.iss !== `https://securetoken.google.com/${projectId}`) throw new Error('AUTH_BAD_ISS');
  if (!payload.sub || typeof payload.sub !== 'string') throw new Error('AUTH_BAD_SUB');
  if (typeof payload.exp !== 'number' || payload.exp <= nowSec) throw new Error('AUTH_EXPIRED');
  if (typeof payload.iat !== 'number' || payload.iat > nowSec + 300) throw new Error('AUTH_BAD_IAT');
  if (payload.firebase?.sign_in_provider === 'anonymous') {
    throw new Error('AUTH_ANONYMOUS_FORBIDDEN');
  }

  return {
    uid: payload.sub,
    email: payload.email,
    signInProvider: payload.firebase?.sign_in_provider,
  };
}

export class ServerRateLimiter {
  private readonly hits = new Map<string, number[]>();
  private readonly maxPerWindow: number;
  private readonly windowMs: number;

  constructor(maxPerWindow = 15, windowMs = 60_000) {
    this.maxPerWindow = maxPerWindow;
    this.windowMs = windowMs;
  }

  consume(uid: string, now = Date.now()): { allowed: boolean; retryAfterSeconds: number } {
    const cutoff = now - this.windowMs;
    const prev = (this.hits.get(uid) ?? []).filter((t) => t > cutoff);
    if (prev.length >= this.maxPerWindow) {
      const oldest = prev[0] ?? now;
      const retryAfterSeconds = Math.max(1, Math.ceil((oldest + this.windowMs - now) / 1000));
      this.hits.set(uid, prev);
      return { allowed: false, retryAfterSeconds };
    }
    prev.push(now);
    this.hits.set(uid, prev);
    return { allowed: true, retryAfterSeconds: 0 };
  }
}

export function resolveNeonServerEnv(env: NodeJS.ProcessEnv = process.env): {
  firebaseProjectId: string;
  gcpProject: string;
  gcpLocation: string;
  neonEnabled: boolean;
  hasVertexCredentials: boolean;
  hasApiKey: boolean;
  serviceAccountJson: Record<string, unknown> | null;
  apiKey: string;
} {
  const firebaseProjectId = (env.FIREBASE_PROJECT_ID || env.GOOGLE_CLOUD_PROJECT || '').trim();
  const gcpProject = (env.GOOGLE_CLOUD_PROJECT || firebaseProjectId).trim();
  const gcpLocation = (env.GOOGLE_CLOUD_LOCATION || 'us-central1').trim();
  const neonEnabled = env.GEMINI_NEON_ENABLED === 'true';
  const rawSa = env.GOOGLE_APPLICATION_CREDENTIALS_JSON?.trim() || '';
  let serviceAccountJson: Record<string, unknown> | null = null;
  if (rawSa) {
    try {
      serviceAccountJson = JSON.parse(rawSa) as Record<string, unknown>;
    } catch {
      serviceAccountJson = null;
    }
  }
  const hasVertexCredentials = Boolean(
    gcpProject && (serviceAccountJson || env.GOOGLE_APPLICATION_CREDENTIALS)
  );
  const apiKey = (env.GEMINI_API_KEY || '').trim();
  const hasApiKey = Boolean(apiKey);

  return {
    firebaseProjectId,
    gcpProject,
    gcpLocation,
    neonEnabled,
    hasVertexCredentials,
    hasApiKey,
    serviceAccountJson,
    apiKey,
  };
}

export function mapThinkingLevelToSdk(level?: string): ThinkingLevel | undefined {
  switch (level) {
    case 'LOW':
      return ThinkingLevel.LOW;
    case 'MEDIUM':
      return ThinkingLevel.MEDIUM;
    case 'HIGH':
      return ThinkingLevel.HIGH;
    case 'XHIGH':
      // Pass through XHIGH as ThinkingLevel when supported by Gemini 4 Neon
      return 'XHIGH' as ThinkingLevel;
    default:
      return undefined;
  }
}

export interface NeonGenerator {
  generate(args: {
    prompt: string;
    thinkingLevel?: NeonThinkingLevel;
    maxOutputTokens?: number;
    conversationHistory?: NeonServerRequestBody['conversationHistory'];
    citations?: NeonServerRequestBody['citations'];
  }): Promise<{ text: string; thoughtSignature?: string }>;
}

export function createGoogleGenAiNeonGenerator(envCfg: ReturnType<typeof resolveNeonServerEnv>): NeonGenerator {
  const ai = envCfg.hasVertexCredentials
    ? new GoogleGenAI({
        vertexai: true,
        project: envCfg.gcpProject,
        location: envCfg.gcpLocation,
        googleAuthOptions: envCfg.serviceAccountJson
          ? { credentials: envCfg.serviceAccountJson }
          : undefined,
      })
    : new GoogleGenAI({ apiKey: envCfg.apiKey });

  return {
    async generate(args) {
      const contents: Array<{
        role: 'user' | 'model';
        parts: Array<{ text: string; thoughtSignature?: string }>;
      }> = [];

      for (const turn of args.conversationHistory ?? []) {
        const part: { text: string; thoughtSignature?: string } = {
          text: turn.content.slice(0, 2000),
        };
        if (turn.role === 'assistant' && turn.thoughtSignature) {
          part.thoughtSignature = turn.thoughtSignature;
        }
        contents.push({
          role: turn.role === 'assistant' ? 'model' : 'user',
          parts: [part],
        });
      }

      const citationContext =
        args.citations && args.citations.length > 0
          ? args.citations
              .slice(0, 4)
              .map((c, i) => `[Citation ${i + 1} | ${c.sourceTitle} p.${c.page}]:\n${c.excerpt.slice(0, 1500)}`)
              .join('\n\n')
          : 'No local source excerpts provided.';

      contents.push({
        role: 'user',
        parts: [
          {
            text: `${args.prompt}\n\nRetrieved Reference Context:\n${citationContext}`,
          },
        ],
      });

      const sdkThinking = mapThinkingLevelToSdk(args.thinkingLevel);
      const maxOutputTokens = Math.min(65536, Math.max(64, args.maxOutputTokens ?? 2048));

      const response = await ai.models.generateContent({
        model: NEON_MODEL_ID,
        contents,
        config: {
          maxOutputTokens,
          ...(sdkThinking ? { thinkingConfig: { thinkingLevel: sdkThinking } } : {}),
        },
      });

      const candidateParts = response.candidates?.[0]?.content?.parts as
        | Array<{ text?: string; thoughtSignature?: string }>
        | undefined;
      const thoughtSignature = candidateParts?.find((p) => p.thoughtSignature)?.thoughtSignature;
      return {
        text: response.text ?? '',
        thoughtSignature,
      };
    },
  };
}

export async function handleNeonRequest(params: {
  method: string;
  authHeader?: string;
  rawBodyBytes?: number;
  body?: NeonServerRequestBody;
  env?: NodeJS.ProcessEnv;
  rateLimiter: ServerRateLimiter;
  verifyToken?: (authHeader: string | undefined, projectId: string) => Promise<VerifiedFirebaseToken>;
  createGenerator?: (envCfg: ReturnType<typeof resolveNeonServerEnv>) => NeonGenerator;
}): Promise<{ httpStatus: number; body: NeonServerResponseBody }> {
  const envCfg = resolveNeonServerEnv(params.env);

  if (params.method === 'GET') {
    if (!envCfg.hasVertexCredentials && !envCfg.hasApiKey) {
      return {
        httpStatus: 503,
        body: {
          ok: false,
          status: 'config_missing',
          modelId: NEON_MODEL_ID,
          errorCode: 'NEON_CONFIG_MISSING',
          message:
            'Gemini 4 Neon server credentials are not configured (requires Google Cloud Vertex AI service credentials or paid Gemini API key in server environment).',
        },
      };
    }
    if (!envCfg.neonEnabled) {
      return {
        httpStatus: 403,
        body: {
          ok: false,
          status: 'access_not_enabled',
          modelId: NEON_MODEL_ID,
          errorCode: 'NEON_ACCESS_NOT_ENABLED',
          message:
            'Gemini 4 Neon entitlement is not enabled on this deployment (requires verified paid/enterprise Google Cloud access and GEMINI_NEON_ENABLED=true).',
        },
      };
    }
    return {
      httpStatus: 200,
      body: {
        ok: true,
        status: 'ready',
        modelId: NEON_MODEL_ID,
        message: 'Gemini 4 Neon server endpoint is configured and ready.',
      },
    };
  }

  if (params.method !== 'POST') {
    return {
      httpStatus: 405,
      body: {
        ok: false,
        status: 'error',
        modelId: NEON_MODEL_ID,
        errorCode: 'METHOD_NOT_ALLOWED',
        message: 'Method not allowed.',
      },
    };
  }

  if (!envCfg.firebaseProjectId || (!envCfg.hasVertexCredentials && !envCfg.hasApiKey)) {
    return {
      httpStatus: 503,
      body: {
        ok: false,
        status: 'config_missing',
        modelId: NEON_MODEL_ID,
        errorCode: 'NEON_CONFIG_MISSING',
        message:
          'Gemini 4 Neon server configuration is incomplete (missing FIREBASE_PROJECT_ID or Vertex AI / paid API credentials).',
      },
    };
  }

  if (!envCfg.neonEnabled) {
    return {
      httpStatus: 403,
      body: {
        ok: false,
        status: 'access_not_enabled',
        modelId: NEON_MODEL_ID,
        errorCode: 'NEON_ACCESS_NOT_ENABLED',
        message:
          'Gemini 4 Neon access is not enabled for this project. Paid Cloud Billing and enterprise entitlement are required.',
      },
    };
  }

  let verified: VerifiedFirebaseToken;
  try {
    const verifier = params.verifyToken ?? ((hdr, pid) => verifyFirebaseIdToken(hdr, pid));
    verified = await verifier(params.authHeader, envCfg.firebaseProjectId);
  } catch {
    return {
      httpStatus: 401,
      body: {
        ok: false,
        status: 'auth_required',
        modelId: NEON_MODEL_ID,
        errorCode: 'AUTH_REQUIRED',
        message: 'A valid non-anonymous Firebase Auth ID token is required to call Gemini 4 Neon.',
      },
    };
  }

  const body = params.body ?? {};
  if (body.userId && body.userId !== verified.uid) {
    return {
      httpStatus: 403,
      body: {
        ok: false,
        status: 'auth_required',
        modelId: NEON_MODEL_ID,
        errorCode: 'UID_MISMATCH',
        message: 'Authenticated user does not match requested workspace userId.',
      },
    };
  }

  if ((params.rawBodyBytes ?? 0) > MAX_NEON_BODY_BYTES) {
    return {
      httpStatus: 413,
      body: {
        ok: false,
        status: 'error',
        modelId: NEON_MODEL_ID,
        errorCode: 'PAYLOAD_TOO_LARGE',
        message: `Request exceeds maximum payload size (${MAX_NEON_BODY_BYTES} bytes).`,
      },
    };
  }

  const prompt = typeof body.prompt === 'string' ? body.prompt.trim() : '';
  if (!prompt || prompt.length > MAX_NEON_PROMPT_CHARS) {
    return {
      httpStatus: 400,
      body: {
        ok: false,
        status: 'error',
        modelId: NEON_MODEL_ID,
        errorCode: 'INVALID_PROMPT',
        message: `Prompt must be between 1 and ${MAX_NEON_PROMPT_CHARS} characters.`,
      },
    };
  }

  if (body.thinkingLevel === 'MINIMAL') {
    return {
      httpStatus: 400,
      body: {
        ok: false,
        status: 'error',
        modelId: NEON_MODEL_ID,
        errorCode: 'UNSUPPORTED_THINKING_LEVEL',
        message: 'Gemini 4 Neon does not support thinking_level="MINIMAL". Use LOW, MEDIUM, HIGH, or XHIGH.',
      },
    };
  }

  const history = Array.isArray(body.conversationHistory)
    ? body.conversationHistory.slice(-MAX_NEON_HISTORY_TURNS)
    : [];

  const rate = params.rateLimiter.consume(verified.uid);
  if (!rate.allowed) {
    return {
      httpStatus: 429,
      body: {
        ok: false,
        status: 'rate_limited',
        modelId: NEON_MODEL_ID,
        errorCode: 'RATE_LIMITED',
        retryAfterSeconds: rate.retryAfterSeconds,
        message: `Rate limit exceeded for user. Retry in ${rate.retryAfterSeconds}s.`,
      },
    };
  }

  try {
    const generator = (params.createGenerator ?? createGoogleGenAiNeonGenerator)(envCfg);
    const thinkingLevel = (
      body.thinkingLevel === 'LOW' ||
      body.thinkingLevel === 'MEDIUM' ||
      body.thinkingLevel === 'HIGH' ||
      body.thinkingLevel === 'XHIGH'
        ? body.thinkingLevel
        : 'HIGH'
    ) as NeonThinkingLevel;

    const result = await generator.generate({
      prompt,
      thinkingLevel,
      maxOutputTokens: body.maxOutputTokens,
      conversationHistory: history,
      citations: body.citations,
    });

    return {
      httpStatus: 200,
      body: {
        ok: true,
        status: 'ready',
        modelId: NEON_MODEL_ID,
        text: result.text,
        thoughtSignature: result.thoughtSignature,
        message: 'ok',
      },
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Upstream Gemini 4 Neon error';
    const lower = msg.toLowerCase();
    if (lower.includes('permission') || lower.includes('403') || lower.includes('entitl') || lower.includes('billing')) {
      return {
        httpStatus: 403,
        body: {
          ok: false,
          status: 'access_not_enabled',
          modelId: NEON_MODEL_ID,
          errorCode: 'NEON_UPSTREAM_ACCESS_DENIED',
          message: 'Google Cloud denied access to gemini-4-neon (verify paid billing and enterprise model entitlement).',
        },
      };
    }
    if (lower.includes('429') || lower.includes('resource_exhausted') || lower.includes('quota')) {
      return {
        httpStatus: 429,
        body: {
          ok: false,
          status: 'rate_limited',
          modelId: NEON_MODEL_ID,
          errorCode: 'NEON_UPSTREAM_RATE_LIMIT',
          message: 'Gemini 4 Neon upstream quota or rate limit exceeded.',
        },
      };
    }
    return {
      httpStatus: 502,
      body: {
        ok: false,
        status: 'error',
        modelId: NEON_MODEL_ID,
        errorCode: 'NEON_API_ERROR',
        message: 'Gemini 4 Neon request failed at upstream API.',
      },
    };
  }
}
