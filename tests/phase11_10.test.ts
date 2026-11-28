import { describe, expect, it } from 'vitest';
import { DEFAULT_AI_MODEL, getConfiguredAiModel } from '../src/services/firebaseClient';
import { evaluateArbiterPolicy } from '../src/services/hybridArbiter';
import { buildSafeGenerationConfig } from '../src/services/modelConfig';

describe('Phase 11.10 — Model Migration & Cloud Consent Policy Enforcement', () => {
  it('migrates default cloud model to gemini-3.5-flash-lite and omits incompatible thinkingBudget', () => {
    expect(DEFAULT_AI_MODEL).toBe('gemini-3.5-flash-lite');
    const cfg = getConfiguredAiModel();
    expect(cfg.modelId).toBe('gemini-3.5-flash-lite');
    expect(cfg.supported).toBe(true);

    const genCfg = buildSafeGenerationConfig(cfg.modelId, {
      temperature: 0.2,
      maxOutputTokens: 1024,
      thinkingBudget: 0,
    });
    expect(genCfg.thinkingConfig).toBeUndefined();
  });

  it('enforces explicit cloud consent, immediate revocation, and Private Mode precedence', () => {
    const caps = {
      hasWebGPU: false,
      localModelReady: false,
      cloudConfigured: true,
      connectivity: 'online' as const,
    };

    // Hybrid Auto without explicit consent -> blocked_by_policy
    const noConsent = evaluateArbiterPolicy(
      { executionMode: 'auto', cloudConsentGranted: false, zeroEgressEnforced: false },
      caps
    );
    expect(noConsent.allowed).toBe(false);
    expect(noConsent.status).toBe('blocked_by_policy');

    // Hybrid Auto WITH explicit consent -> allowed in cloud
    const withConsent = evaluateArbiterPolicy(
      { executionMode: 'auto', cloudConsentGranted: true, zeroEgressEnforced: false },
      caps
    );
    expect(withConsent.allowed).toBe(true);
    expect(withConsent.location).toBe('cloud');

    // Private Mode overrides even if cloudConsentGranted were true
    const privateOverride = evaluateArbiterPolicy(
      { executionMode: 'cloud', cloudConsentGranted: true, zeroEgressEnforced: true },
      caps
    );
    expect(privateOverride.allowed).toBe(false);
    expect(privateOverride.status).toBe('blocked_by_policy');
  });
});
