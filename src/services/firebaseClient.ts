import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import {
  initializeAppCheck,
  ReCaptchaV3Provider,
  type AppCheck,
} from 'firebase/app-check';
import {
  createUserWithEmailAndPassword,
  deleteUser,
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type Auth,
  type User,
} from 'firebase/auth';
import {
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  type Firestore,
} from 'firebase/firestore';
import { getAI, GoogleAIBackend, type AI } from 'firebase/ai';

export interface FirebaseConfigStatus {
  configured: boolean;
  missingKeys: string[];
}

function readEnvConfig() {
  const apiKey = import.meta.env.VITE_FIREBASE_API_KEY as string | undefined;
  const authDomain = import.meta.env.VITE_FIREBASE_AUTH_DOMAIN as string | undefined;
  const projectId = import.meta.env.VITE_FIREBASE_PROJECT_ID as string | undefined;
  const appId = import.meta.env.VITE_FIREBASE_APP_ID as string | undefined;
  const recaptchaKey = import.meta.env.VITE_RECAPTCHA_SITE_KEY as string | undefined;

  const missingKeys: string[] = [];
  if (!apiKey) missingKeys.push('VITE_FIREBASE_API_KEY');
  if (!authDomain) missingKeys.push('VITE_FIREBASE_AUTH_DOMAIN');
  if (!projectId) missingKeys.push('VITE_FIREBASE_PROJECT_ID');
  if (!appId) missingKeys.push('VITE_FIREBASE_APP_ID');

  return { apiKey, authDomain, projectId, appId, recaptchaKey, missingKeys };
}

export function getFirebaseConfigStatus(): FirebaseConfigStatus {
  const { missingKeys } = readEnvConfig();
  return { configured: missingKeys.length === 0, missingKeys };
}

let cachedApp: FirebaseApp | null = null;
let cachedAuth: Auth | null = null;
let cachedDb: Firestore | null = null;
let cachedAi: AI | null = null;
let cachedAppCheck: AppCheck | null = null;

export function getFirebaseServices(): {
  app: FirebaseApp | null;
  auth: Auth | null;
  db: Firestore | null;
  ai: AI | null;
  appCheck: AppCheck | null;
} {
  const cfg = readEnvConfig();
  if (cfg.missingKeys.length > 0) {
    return { app: null, auth: null, db: null, ai: null, appCheck: null };
  }

  if (!cachedApp) {
    cachedApp =
      getApps()[0] ??
      initializeApp({
        apiKey: cfg.apiKey,
        authDomain: cfg.authDomain,
        projectId: cfg.projectId,
        appId: cfg.appId,
      });
  }

  if (!cachedAuth) {
    cachedAuth = getAuth(cachedApp);
  }

  if (!cachedDb) {
    cachedDb = initializeFirestore(cachedApp, {
      localCache: persistentLocalCache({
        tabManager: persistentMultipleTabManager(),
      }),
    });
  }

  if (!cachedAppCheck && cfg.recaptchaKey && typeof window !== 'undefined') {
    try {
      cachedAppCheck = initializeAppCheck(cachedApp, {
        provider: new ReCaptchaV3Provider(cfg.recaptchaKey),
        isTokenAutoRefreshEnabled: true,
      });
    } catch {
      cachedAppCheck = null;
    }
  }

  if (!cachedAi) {
    cachedAi = getAI(cachedApp, { backend: new GoogleAIBackend() });
  }

  return {
    app: cachedApp,
    auth: cachedAuth,
    db: cachedDb,
    ai: cachedAi,
    appCheck: cachedAppCheck,
  };
}

export async function signInWithGoogle(): Promise<User> {
  const { auth } = getFirebaseServices();
  if (!auth) throw new Error('Firebase Auth is not configured (missing VITE_FIREBASE_* keys).');
  const provider = new GoogleAuthProvider();
  const cred = await signInWithPopup(auth, provider);
  return cred.user;
}

export async function signInWithEmail(email: string, password: string): Promise<User> {
  const { auth } = getFirebaseServices();
  if (!auth) throw new Error('Firebase Auth is not configured (missing VITE_FIREBASE_* keys).');
  const cred = await signInWithEmailAndPassword(auth, email, password);
  return cred.user;
}

export async function signUpWithEmail(
  email: string,
  password: string,
  displayName?: string
): Promise<User> {
  const { auth } = getFirebaseServices();
  if (!auth) throw new Error('Firebase Auth is not configured (missing VITE_FIREBASE_* keys).');
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  if (displayName?.trim()) {
    await updateProfile(cred.user, { displayName: displayName.trim() });
  }
  return cred.user;
}

export async function resetPassword(email: string): Promise<void> {
  const { auth } = getFirebaseServices();
  if (!auth) throw new Error('Firebase Auth is not configured (missing VITE_FIREBASE_* keys).');
  await sendPasswordResetEmail(auth, email);
}

export async function signOutAccount(): Promise<void> {
  const { auth } = getFirebaseServices();
  if (!auth) return;
  await signOut(auth);
}

export async function deleteCurrentAccount(): Promise<void> {
  const { auth } = getFirebaseServices();
  if (!auth?.currentUser) throw new Error('No authenticated user session to delete.');
  await deleteUser(auth.currentUser);
}

export function subscribeAuthState(cb: (user: User | null) => void): () => void {
  const { auth } = getFirebaseServices();
  if (!auth) {
    cb(null);
    return () => {};
  }
  return onAuthStateChanged(auth, cb);
}
