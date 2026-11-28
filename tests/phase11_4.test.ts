import { describe, expect, it } from 'vitest';
import {
  DEFAULT_AI_MODEL,
  getConfiguredAiModel,
  mapAuthError,
  mapServiceError,
  validateAiModelId,
} from '../src/services/firebaseClient';

describe('Phase 11.4 — Model Compatibility, App Check & Production Error Mapping', () => {
  it('validates supported Gemini model identifiers and defaults to gemini-2.5-flash', () => {
    expect(validateAiModelId('gemini-2.5-flash')).toBe(true);
    expect(validateAiModelId('gemini-2.5-flash-lite')).toBe(true);
    expect(validateAiModelId('gemini-3.5-flash-lite')).toBe(true);
    expect(validateAiModelId('unknown-model-xyz')).toBe(false);

    const cfg = getConfiguredAiModel();
    expect(cfg.modelId).toBe(DEFAULT_AI_MODEL);
    expect(cfg.supported).toBe(true);
  });

  it('maps auth/operation-not-allowed and auth/popup-blocked cleanly', () => {
    expect(mapAuthError({ code: 'auth/operation-not-allowed' })).toContain('Sign-in method');
    expect(mapAuthError({ code: 'auth/popup-blocked' })).toContain('blocked');
  });

  it('maps Firestore, App Check, quota, and unsupported-model errors without raw stack traces', () => {
    expect(mapServiceError(new Error('permission-denied'))).toContain('security rules');
    expect(mapServiceError(new Error('resource-exhausted'))).toContain('quota');
    expect(mapServiceError(new Error('AppCheck token invalid'))).toContain('App Check');
    expect(mapServiceError(new Error('Unsupported AI model'))).toContain('VITE_FIREBASE_AI_MODEL');
  });
});
