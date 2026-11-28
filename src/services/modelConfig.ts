import { ThinkingLevel, type GenerationConfig } from 'firebase/ai';

export const DEFAULT_CLOUD_AI_MODEL = 'gemini-3.5-flash-lite';

export interface ModelCapabilityProfile {
  modelId: string;
  family: 'gemini-2.5' | 'gemini-3.x' | 'gemini-other';
  supportsThinkingBudget: boolean;
  supportsThinkingLevel: boolean;
  supportsStreaming: boolean;
  supportsStructuredOutput: boolean;
  maxOutputTokensCap: number;
}

const KNOWN_PROFILES: Record<string, ModelCapabilityProfile> = {
  'gemini-2.5-flash': {
    modelId: 'gemini-2.5-flash',
    family: 'gemini-2.5',
    supportsThinkingBudget: true,
    supportsThinkingLevel: false,
    supportsStreaming: true,
    supportsStructuredOutput: true,
    maxOutputTokensCap: 8192,
  },
  'gemini-2.5-flash-lite': {
    modelId: 'gemini-2.5-flash-lite',
    family: 'gemini-2.5',
    supportsThinkingBudget: true,
    supportsThinkingLevel: false,
    supportsStreaming: true,
    supportsStructuredOutput: true,
    maxOutputTokensCap: 8192,
  },
  'gemini-2.5-pro': {
    modelId: 'gemini-2.5-pro',
    family: 'gemini-2.5',
    supportsThinkingBudget: true,
    supportsThinkingLevel: false,
    supportsStreaming: true,
    supportsStructuredOutput: true,
    maxOutputTokensCap: 8192,
  },
  'gemini-3.5-flash-lite': {
    modelId: 'gemini-3.5-flash-lite',
    family: 'gemini-3.x',
    supportsThinkingBudget: false,
    supportsThinkingLevel: true,
    supportsStreaming: true,
    supportsStructuredOutput: true,
    maxOutputTokensCap: 8192,
  },
};

export function isSupportedGeminiModel(modelId: string): boolean {
  const trimmed = modelId.trim();
  return trimmed in KNOWN_PROFILES || /^gemini-[0-9]+(\.[0-9]+)?-[a-z0-9-]+$/i.test(trimmed);
}

/**
 * Resolves model capabilities cleanly across Gemini 2.5 and Gemini 3.x+ transitions
 * (e.g., preventing incompatible `thinkingBudget: 0` on Gemini 3.5 Flash-Lite).
 */
export function getModelCapabilities(modelId: string): ModelCapabilityProfile {
  const trimmed = modelId.trim();
  if (KNOWN_PROFILES[trimmed]) {
    return KNOWN_PROFILES[trimmed];
  }
  const is3xOrNewer = /^gemini-([3-9]|[1-9][0-9]+)/i.test(trimmed);
  return {
    modelId: trimmed,
    family: is3xOrNewer ? 'gemini-3.x' : 'gemini-other',
    supportsThinkingBudget: !is3xOrNewer,
    supportsThinkingLevel: is3xOrNewer,
    supportsStreaming: true,
    supportsStructuredOutput: true,
    maxOutputTokensCap: 8192,
  };
}

/**
 * Builds model-safe generationConfig, omitting `thinkingBudget` on Gemini 3.x+
 * models (which use `thinkingLevel` instead and error if both are set).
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
  const temperature = Math.min(2, Math.max(0, opts.temperature ?? 0.2));

  const config: GenerationConfig = { temperature, maxOutputTokens };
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
