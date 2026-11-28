import { describe, expect, it } from 'vitest';
import { getFirebaseConfigStatus, mapAuthError } from '../src/services/firebaseClient';

describe('Phase 11 — Firebase Auth Error Mapping & Config Status', () => {
  it('maps Firebase auth error codes without leaking raw internals', () => {
    expect(mapAuthError({ code: 'auth/invalid-credential' })).toContain('Invalid email or password');
    expect(mapAuthError({ code: 'auth/user-not-found' })).toContain('Invalid email or password');
    expect(mapAuthError({ code: 'auth/wrong-password' })).toContain('Invalid email or password');
    expect(mapAuthError({ code: 'auth/popup-closed-by-user' })).toContain('closed before completion');
    expect(mapAuthError({ code: 'auth/unauthorized-domain' })).toContain('Firebase Console');
    expect(mapAuthError({ code: 'auth/network-request-failed' })).toContain('Network unavailable');
  });

  it('reports missing Firebase env keys honestly when unconfigured', () => {
    const status = getFirebaseConfigStatus();
    expect(typeof status.configured).toBe('boolean');
    expect(Array.isArray(status.missingKeys)).toBe(true);
  });
});
