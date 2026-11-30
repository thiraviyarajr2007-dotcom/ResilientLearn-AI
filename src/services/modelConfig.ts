import { ThinkingLevel, type GenerationConfig } from 'firebase/ai';
import type { NeonThinkingLevel } from '../types/domain';

export const DEFAULT_CLOUD_AI_MODEL = 'gemini-3.5-flash-lite';
export const GEMINI_4_NEON_MODEL_ID = 'gemini-4-neon';

export interface ModelCapabilityProfile {
  modelId: string;
  family: 'gemini-2.5' | 'gemini-3.x' | 'gemini-4.x' | 'gemini-other';
  supportsThinkingBudget: boolean;
  supportsThinkingLevel: boolean;
  supportsCustomSampling: boolean;
  supportsStreaming: boolean;
  supportsStructuredOutput: boolean;
  maxOutputTokensCap: number;
  requiresServerEndpoint?: boolean;
}

const KNOWN_PROFILES: Record<string, ModelCapabilityProfile> = {
  'gemini-2.5-flash': {
    modelId: 'gemini-2.5-flash',
    family: 'gemini-2.5',
    supportsThinkingBudget: true,
    supportsThinkingLevel: false,
    supportsCustomSampling: true,
    supportsStreaming: true,
    supportsStructuredOutput: true,
    maxOutputTokensCap: 8192,
  },
  'gemini-2.5-flash-lite': {
    modelId: 'gemini-2.5-flash-lite',
    family: 'gemini-2.5',
    supportsThinkingBudget: true,
    supportsThinkingLevel: false,
    supportsCustomSampling: true,
    supportsStreaming: true,
    supportsStructuredOutput: true,
    maxOutputTokensCap: 8192,
  },
  'gemini-2.5-pro': {
    modelId: 'gemini-2.5-pro',
    family: 'gemini-2.5',
    supportsThinkingBudget: true,
    supportsThinkingLevel: false,
    supportsCustomSampling: true,
    supportsStreaming: true,
    supportsStructuredOutput: true,
    maxOutputTokensCap: 8192,
  },
  'gemini-3.5-flash-lite': {
    modelId: 'gemini-3.5-flash-lite',
    family: 'gemini-3.x',
    supportsThinkingBudget: false,
    supportsThinkingLevel: true,
    supportsCustomSampling: true,
    supportsStreaming: true,
    supportsStructuredOutput: true,
    maxOutputTokensCap: 8192,
  },
  [GEMINI_4_NEON_MODEL_ID]: {
    modelId: GEMINI_4_NEON_MODEL_ID,
    family: 'gemini-4.x',
    supportsThinkingBudget: false,
    supportsThinkingLevel: true,
    supportsCustomSampling: false,
    supportsStreaming: true,
    supportsStructuredOutput: true,
    maxOutputTokensCap: 65536,
    requiresServerEndpoint: true,
  },
};

export function isSupportedGeminiModel(modelId: string): boolean {
  const trimmed = modelId.trim();
  return trimmed in KNOWN_PROFILES || /^gemini-[0-9]+(\.[0-9]+)?-[a-z0-9-]+$/i.test(trimmed);
}

/**
 * Resolves model capabilities cleanly across Gemini 2.5, 3.x, and 4.x transitions
 * (omitting `thinkingBudget` on 3.x+ and omitting custom sampling on Gemini 4 Neon).
 */
export function getModelCapabilities(modelId: string): ModelCapabilityProfile {
  const trimmed = modelId.trim();
  if (KNOWN_PROFILES[trimmed]) {
    return KNOWN_PROFILES[trimmed];
  }
  const is4x = /^gemini-4/i.test(trimmed);
  const is3xOrNewer = /^gemini-([3-9]|[1-9][0-9]+)/i.test(trimmed);
  return {
    modelId: trimmed,
    family: is4x ? 'gemini-4.x' : is3xOrNewer ? 'gemini-3.x' : 'gemini-other',
    supportsThinkingBudget: !is3xOrNewer,
    supportsThinkingLevel: is3xOrNewer,
    supportsCustomSampling: !is4x,
    supportsStreaming: true,
    supportsStructuredOutput: true,
    maxOutputTokensCap: is4x ? 65536 : 8192,
    requiresServerEndpoint: is4x,
  };
}

/**
 * Builds model-safe generationConfig for Firebase AI Logic models.
 */
export function buildSafeGenerationConfig(
  modelId: string,
  opts: {
    temperature?: number;
    maxOutputTokens?: number;
    thinkingBudget?: number;
    thinkingLevel?: ThinkingLevel;
    responseMimeType?: string;
    responseSchema?: GenerationConfig['responseSchema'];
  }
): GenerationConfig {
  const caps = getModelCapabilities(modelId);
  const maxOutputTokens = Math.min(
    caps.maxOutputTokensCap,
    Math.max(64, opts.maxOutputTokens ?? 1024)
  );

  const config: GenerationConfig = { maxOutputTokens };
  if (caps.supportsCustomSampling) {
    config.temperature = Math.min(2, Math.max(0, opts.temperature ?? 0.2));
  }
  if (opts.responseMimeType) {
    config.responseMimeType = opts.responseMimeType;
  }
  if (opts.responseSchema) {
    config.responseSchema = opts.responseSchema;
  }

  if (caps.supportsThinkingLevel && opts.thinkingLevel) {
    config.thinkingConfig = { thinkingLevel: opts.thinkingLevel };
  } else if (caps.supportsThinkingBudget && typeof opts.thinkingBudget === 'number') {
    config.thinkingConfig = { thinkingBudget: opts.thinkingBudget };
  }

  return config;
}

const VALID_NEON_THINKING_LEVELS = new Set<NeonThinkingLevel>(['LOW', 'MEDIUM', 'HIGH', 'XHIGH']);

/**
 * Builds server-side `@google/genai` config strictly conforming to Gemini 4 Neon constraints:
 * - Uses `thinkingLevel` (`LOW` | `MEDIUM` | `HIGH` | `XHIGH`) only; never sends `MINIMAL` or `thinkingBudget`.
 * - Omits unsupported sampling parameters (`temperature`, `topP`, `topK`).
 */
export function buildNeonGenerationConfig(opts: {
  thinkingLevel?: NeonThinkingLevel;
  maxOutputTokens?: number;
}): {
  maxOutputTokens: number;
  thinkingConfig?: { thinkingLevel: NeonThinkingLevel };
} {
  const maxOutputTokens = Math.min(65536, Math.max(64, opts.maxOutputTokens ?? 2048));
  const out: {
    maxOutputTokens: number;
    thinkingConfig?: { thinkingLevel: NeonThinkingLevel };
  } = { maxOutputTokens };

  if (opts.thinkingLevel && VALID_NEON_THINKING_LEVELS.has(opts.thinkingLevel)) {
    out.thinkingConfig = { thinkingLevel: opts.thinkingLevel };
  }
  return out;
}
