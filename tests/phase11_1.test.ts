import { describe, expect, it } from 'vitest';
import { sanitizeAnalyticsParams, trackLearningEvent } from '../src/services/analyticsService';
import { getFirebaseConfigStatus } from '../src/services/firebaseClient';
import { buildUserCollectionPath, resolveSyncCollection } from '../src/services/firestoreRepository';

describe('Phase 11.1 — Live Firebase Config, Analytics Privacy & Firestore Repository', () => {
  it('sanitizeAnalyticsParams strips PII and sensitive prompt/token fields', () => {
    const clean = sanitizeAnalyticsParams({
      email: 'user@example.com',
      password: 'secret',
      prompt: 'private study prompt',
      token: 'jwt-123',
      subjectCode: 'CS-408',
      scorePercent: 92,
    });
    expect(clean).toEqual({ subjectCode: 'CS-408', scorePercent: 92 });
  });

  it('trackLearningEvent respects Private Mode (zeroEgressActive)', async () => {
    const sent = await trackLearningEvent('study_session_started', {
      zeroEgressActive: true,
      params: { subjectCode: 'CS-408' },
    });
    expect(sent).toBe(false);
  });

  it('firestoreRepository maps entity types to UID-scoped subcollections', () => {
    expect(buildUserCollectionPath('uid-123', 'subjects', 'cs-408')).toBe(
      'users/uid-123/subjects/cs-408'
    );
    expect(resolveSyncCollection('quiz_attempt')).toBe('attempts');
    expect(resolveSyncCollection('review_event')).toBe('reviews');
    expect(resolveSyncCollection('source')).toBe('sources');
  });

  it('getFirebaseConfigStatus reports project configuration state cleanly', () => {
    const status = getFirebaseConfigStatus();
    expect(Array.isArray(status.missingKeys)).toBe(true);
    if (status.configured) {
      expect(status.projectId).toBe('resilientlearn-ai');
      expect(status.measurementId).toBe('G-L51VDKMS7S');
    }
  });
});
