import { doc, getDoc, serverTimestamp, setDoc, writeBatch } from 'firebase/firestore';
import type { User } from 'firebase/auth';
import type { SyncOperation } from '../types/domain';
import { getFirebaseDb } from './firebaseClient';

export function buildUserCollectionPath(uid: string, collectionName: string, docId: string): string {
  return `users/${uid}/${collectionName}/${docId}`;
}

/**
 * Idempotently initializes or updates the user's root profile document in Firestore
 * without overwriting existing user preferences.
 */
export async function ensureUserProfile(user: User): Promise<boolean> {
  const db = getFirebaseDb();
  if (!db || user.isAnonymous) return false;
  try {
    const profileRef = doc(db, 'users', user.uid);
    const existing = await getDoc(profileRef);
    const profile: Record<string, unknown> = {
      uid: user.uid,
      userId: user.uid,
      displayName: user.displayName ?? user.email ?? 'Learner',
      email: user.email ?? null,
      photoURL: user.photoURL ?? null,
      emailVerified: user.emailVerified,
      isGuest: false,
      updatedAt: serverTimestamp(),
    };
    // Firestore rules require createdAt for profiles; preserve it on updates.
    if (!existing.exists() || !('createdAt' in existing.data())) {
      profile.createdAt = serverTimestamp();
    }
    await setDoc(
      profileRef,
      profile,
      { merge: true }
    );
    return true;
  } catch {
    return false;
  }
}

/**
 * Maps a local SyncOperation entityType to its UID-scoped Firestore subcollection.
 */
export function resolveSyncCollection(entityType: SyncOperation['entityType']): string {
  switch (entityType) {
    case 'subject':
      return 'subjects';
    case 'source':
      return 'sources';
    case 'quiz_attempt':
      return 'attempts';
    case 'review_event':
      return 'reviews';
    default:
      return 'syncOps';
  }
}

/**
 * Uploads a single queued SyncOperation to its UID-scoped Firestore document.
 * Returns `{ ok: true }` only after Firestore confirms the write.
 */
export async function uploadSyncOperationToFirestore(
  op: SyncOperation
): Promise<{ ok: boolean; conflict?: boolean }> {
  const db = getFirebaseDb();
  if (!db || !op.userId || op.userId === 'guest-local') {
    return { ok: false };
  }

  const col = resolveSyncCollection(op.entityType);
  try {
    const batch = writeBatch(db);
    const targetRef = doc(db, 'users', op.userId, col, op.entityId);
    batch.set(
      targetRef,
      {
        ...(typeof op.payload === 'object' && op.payload !== null ? op.payload : {}),
        id: op.entityId,
        userId: op.userId,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
    await batch.commit();
    return { ok: true };
  } catch {
    return { ok: false };
  }
}
