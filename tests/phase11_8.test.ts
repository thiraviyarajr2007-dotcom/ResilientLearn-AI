import { describe, expect, it } from 'vitest';
import { getAppCheckProviderType, getFirebaseAppCheck } from '../src/services/firebaseClient';

describe('Phase 11.8 — Fraud Defense App Check & Production Readiness', () => {
  it('defaults App Check provider to enterprise (Fraud Defense / ReCaptchaEnterpriseProvider)', () => {
    expect(getAppCheckProviderType()).toBe('enterprise');
  });

  it('handles missing VITE_FIREBASE_APPCHECK_SITE_KEY gracefully without crashing app boot', () => {
    expect(() => getFirebaseAppCheck()).not.toThrow();
  });
});
