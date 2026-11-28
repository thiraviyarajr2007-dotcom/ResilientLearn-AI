import { describe, expect, it } from 'vitest';
import {
  getAnalyticsConsent,
  setAnalyticsConsent,
  trackLearningEvent,
} from '../src/services/analyticsService';
import { getAppCheckProviderType } from '../src/services/firebaseClient';
import {
  buildSafeGenerationConfig,
  getModelCapabilities,
} from '../src/services/modelConfig';

describe('Phase 11.5 — Model Transition, App Check Provider & Analytics Consent', () => {
  it('omits thinkingBudget on gemini-3.5-flash-lite while preserving it on gemini-2.5-flash when requested', () => {
    const caps25 = getModelCapabilities('gemini-2.5-flash');
    expect(caps25.supportsThinkingBudget).toBe(true);
    const cfg25 = buildSafeGenerationConfig('gemini-2.5-flash', {
      temperature: 0.3,
      maxOutputTokens: 512,
      thinkingBudget: 0,
    });
    expect(cfg25.thinkingConfig).toEqual({ thinkingBudget: 0 });

    const caps35 = getModelCapabilities('gemini-3.5-flash-lite');
    expect(caps35.supportsThinkingBudget).toBe(false);
    expect(caps35.supportsThinkingLevel).toBe(true);
    const cfg35 = buildSafeGenerationConfig('gemini-3.5-flash-lite', {
      temperature: 0.3,
      maxOutputTokens: 512,
      thinkingBudget: 0,
    });
    expect(cfg35.thinkingConfig).toBeUndefined();
  });

  it('defaults Analytics consent to false and blocks events until granted', async () => {
    setAnalyticsConsent(false);
    expect(getAnalyticsConsent()).toBe(false);
    const sentWhenDeclined = await trackLearningEvent('study_session_started', {
      zeroEgressActive: false,
      params: { subjectCode: 'CS-408' },
    });
    expect(sentWhenDeclined).toBe(false);
  });

  it('resolves App Check provider type cleanly', () => {
    expect(['v3', 'enterprise']).toContain(getAppCheckProviderType());
  });
});
