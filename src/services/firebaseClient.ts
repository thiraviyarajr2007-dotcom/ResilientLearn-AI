import { getApp, getApps, initializeApp, type FirebaseApp } from 'firebase/app';
import {
  getAnalytics,
  isSupported as isAnalyticsSupported,
  setAnalyticsCollectionEnabled,
  type Analytics,
} from 'firebase/analytics';
import {
  initializeAppCheck,
  ReCaptchaEnterpriseProvider,
  ReCaptchaV3Provider,
  type AppCheck,
} from 'firebase/app-check';
import { DEFAULT_CLOUD_AI_MODEL, isSupportedGeminiModel } from './modelConfig';
import {
  createUserWithEmailAndPassword,
  browserLocalPersistence,
  deleteUser,
  getAuth,
  getRedirectResult,
  GoogleAuthProvider,
  initializeAuth,
  onAuthStateChanged,
  reload,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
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
  projectId: string | null;
  measurementId: string | null;
  missingKeys: string[];
  invalidKeys: string[];
}

function readEnvConfig() {
  const apiKey = import.meta.env.VITE_FIREBASE_API_KEY as string | undefined;
  const authDomain = import.meta.env.VITE_FIREBASE_AUTH_DOMAIN as string | undefined;
  const projectId = import.meta.env.VITE_FIREBASE_PROJECT_ID as string | undefined;
  const storageBucket = import.meta.env.VITE_FIREBASE_STORAGE_BUCKET as string | undefined;
  const messagingSenderId = import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID as string | undefined;
  const appId = import.meta.env.VITE_FIREBASE_APP_ID as string | undefined;
  const measurementId = import.meta.env.VITE_FIREBASE_MEASUREMENT_ID as string | undefined;
  const recaptchaKey = (
    (import.meta.env.VITE_FIREBASE_APPCHECK_SITE_KEY as string | undefined) ||
    (import.meta.env.VITE_RECAPTCHA_SITE_KEY as string | undefined)
  )?.trim();

  const missingKeys: string[] = [];
  if (!apiKey) missingKeys.push('VITE_FIREBASE_API_KEY');
  if (!authDomain) missingKeys.push('VITE_FIREBASE_AUTH_DOMAIN');
  if (!projectId) missingKeys.push('VITE_FIREBASE_PROJECT_ID');
  if (!appId) missingKeys.push('VITE_FIREBASE_APP_ID');
  const invalidKeys: string[] = [];
  if (projectId && projectId !== 'resilientlearn-ai') invalidKeys.push('VITE_FIREBASE_PROJECT_ID');

  return {
    apiKey,
    authDomain,
    projectId,
    storageBucket,
    messagingSenderId,
    appId,
    measurementId,
    recaptchaKey,
    missingKeys,
    invalidKeys,
  };
}

export function getFirebaseConfigStatus(): FirebaseConfigStatus {
  const { missingKeys, invalidKeys, projectId, measurementId } = readEnvConfig();
  return {
    configured: missingKeys.length === 0 && invalidKeys.length === 0,
    projectId: projectId ?? null,
    measurementId: measurementId ?? null,
    missingKeys,
    invalidKeys,
  };
}

let cachedApp: FirebaseApp | null = null;
let cachedAuth: Auth | null = null;
let cachedDb: Firestore | null = null;
let cachedAi: AI | null = null;
let cachedAppCheck: AppCheck | null = null;
let cachedAnalytics: Analytics | null = null;
let analyticsInitPromise: Promise<Analytics | null> | null = null;

/**
 * Initializes the singleton Firebase App once (HMR / StrictMode safe).
 */
export function getFirebaseApp(): FirebaseApp | null {
  const cfg = readEnvConfig();
  if (cfg.missingKeys.length > 0 || cfg.invalidKeys.length > 0) return null;

  if (!cachedApp) {
    cachedApp =
      getApps().length > 0
        ? getApp()
        : initializeApp({
            apiKey: cfg.apiKey,
            authDomain: cfg.authDomain,
            projectId: cfg.projectId,
            storageBucket: cfg.storageBucket,
            messagingSenderId: cfg.messagingSenderId,
            appId: cfg.appId,
            measurementId: cfg.measurementId,
          });
  }
  return cachedApp;
}

export function getFirebaseAuth(): Auth | null {
  const app = getFirebaseApp();
  if (!app) return null;
  if (!cachedAuth) {
    try {
      // Keep account sessions across reloads in this browser. Guest mode is a
      // separate local profile and is never upgraded or merged automatically.
      cachedAuth = initializeAuth(app, { persistence: browserLocalPersistence });
    } catch {
      // HMR / another Firebase module may already have initialized Auth.
      try {
        cachedAuth = getAuth(app);
      } catch {
        return null;
      }
    }
  }
  return cachedAuth;
}

export function getFirebaseDb(): Firestore | null {
  const app = getFirebaseApp();
  if (!app) return null;
  if (!cachedDb) {
    try {
      cachedDb = initializeFirestore(app, {
        localCache: persistentLocalCache({
          tabManager: persistentMultipleTabManager(),
        }),
      });
    } catch {
      return null;
    }
  }
  return cachedDb;
}

export function getFirebaseAi(): AI | null {
  const app = getFirebaseApp();
  if (!app) return null;
  // Initialize App Check before Firebase AI Logic so enforced requests carry attestation tokens
  getFirebaseAppCheck();
  if (!cachedAi) {
    try {
      cachedAi = getAI(app, { backend: new GoogleAIBackend() });
    } catch {
      return null;
    }
  }
  return cachedAi;
}

export const DEFAULT_AI_MODEL = DEFAULT_CLOUD_AI_MODEL;

export function validateAiModelId(modelId: string): boolean {
  return isSupportedGeminiModel(modelId);
}

export function getConfiguredAiModel(): { modelId: string; supported: boolean } {
  const raw = (import.meta.env.VITE_FIREBASE_AI_MODEL as string | undefined)?.trim();
  const modelId = raw && raw.length > 0 ? raw : DEFAULT_AI_MODEL;
  return {
    modelId,
    supported: validateAiModelId(modelId),
  };
}

export function getAppCheckProviderType(): 'enterprise' | 'v3' {
  const raw = (import.meta.env.VITE_APPCHECK_PROVIDER as string | undefined)?.trim().toLowerCase();
  return raw === 'v3' ? 'v3' : 'enterprise';
}

export function getFirebaseAppCheck(): AppCheck | null {
  const app = getFirebaseApp();
  const cfg = readEnvConfig();
  if (!app || !cfg.recaptchaKey || typeof window === 'undefined') return null;
  if (!cachedAppCheck) {
    try {
      // Enable App Check debug provider ONLY in local development when explicitly requested
      if (import.meta.env.DEV && import.meta.env.VITE_APPCHECK_DEBUG === 'true') {
        (self as unknown as { FIREBASE_APPCHECK_DEBUG_TOKEN?: boolean }).FIREBASE_APPCHECK_DEBUG_TOKEN =
          true;
      }
      const provider =
        getAppCheckProviderType() === 'enterprise'
          ? new ReCaptchaEnterpriseProvider(cfg.recaptchaKey)
          : new ReCaptchaV3Provider(cfg.recaptchaKey);
      cachedAppCheck = initializeAppCheck(app, {
        provider,
        isTokenAutoRefreshEnabled: true,
      });
    } catch {
      cachedAppCheck = null;
    }
  }
  return cachedAppCheck;
}

export async function setFirebaseAnalyticsConsent(enabled: boolean): Promise<void> {
  if (!cachedAnalytics) return;
  try {
    setAnalyticsCollectionEnabled(cachedAnalytics, enabled);
  } catch {
    // Ignore unsupported environments
  }
}

/**
 * Lazily initializes Firebase Analytics only in supported browser contexts.
 * Failure never blocks authentication, Firestore, or offline learning.
 */
export async function getFirebaseAnalytics(): Promise<Analytics | null> {
  if (cachedAnalytics) return cachedAnalytics;
  if (analyticsInitPromise) return analyticsInitPromise;

  analyticsInitPromise = (async () => {
    try {
      const app = getFirebaseApp();
      const cfg = readEnvConfig();
      if (!app || !cfg.measurementId || typeof window === 'undefined') return null;
      const supported = await isAnalyticsSupported();
      if (!supported) return null;
      cachedAnalytics = getAnalytics(app);
      return cachedAnalytics;
    } catch {
      return null;
    }
  })();

  return analyticsInitPromise;
}

export function getFirebaseServices(): {
  app: FirebaseApp | null;
  auth: Auth | null;
  db: Firestore | null;
  ai: AI | null;
  appCheck: AppCheck | null;
} {
  return {
    app: getFirebaseApp(),
    auth: getFirebaseAuth(),
    db: getFirebaseDb(),
    ai: getFirebaseAi(),
    appCheck: getFirebaseAppCheck(),
  };
}

export function mapAuthError(err: unknown): string {
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code?: unknown }).code)
      : '';
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/user-not-found':
    case 'auth/wrong-password':
      return 'Invalid email or password. Please check your credentials and try again.';
    case 'auth/invalid-api-key':
      return 'Firebase rejected the web API key. Check VITE_FIREBASE_API_KEY in the deployment environment.';
    case 'auth/invalid-auth-domain':
      return 'Firebase rejected this auth domain. Check VITE_FIREBASE_AUTH_DOMAIN and the authorized domains in Firebase Console.';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists. Try signing in instead.';
    case 'auth/weak-password':
      return 'Choose a stronger password (at least 6 characters).';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a moment before trying again.';
    case 'auth/operation-not-allowed':
      return 'This sign-in method is not enabled yet in Firebase Console -> Authentication -> Sign-in method.';
    case 'auth/popup-blocked':
      return 'Sign-in popup was blocked by the browser. Redirecting or allow popups for this site.';
    case 'auth/popup-closed-by-user':
      return 'Google sign-in popup was closed before completion.';
    case 'auth/unauthorized-domain':
      return 'This domain is not authorized in Firebase Console -> Authentication -> Settings.';
    case 'auth/account-exists-with-different-credential':
      return 'An account already exists with this email using another sign-in method.';
    case 'auth/network-request-failed':
      return 'Network unavailable. Check your connection or continue as Guest offline.';
    default:
      return err instanceof Error ? err.message : 'Authentication could not be completed.';
  }
}

export function mapServiceError(err: unknown): string {
  const msg = err instanceof Error ? err.message : String(err);
  const lower = msg.toLowerCase();
  if (lower.includes('permission-denied')) {
    return 'Access denied by database security rules. Please sign in with the owning account.';
  }
  if (lower.includes('resource-exhausted') || lower.includes('quota') || lower.includes('429')) {
    return 'Service quota temporarily reached. Local study tools remain available.';
  }
  if (lower.includes('app-check') || lower.includes('appcheck')) {
    return 'App Check verification is required for online AI. Check your App Check configuration.';
  }
  if (lower.includes('unsupported') && lower.includes('model')) {
    return 'Configured AI model is unsupported. Update VITE_FIREBASE_AI_MODEL to a supported model.';
  }
  if (lower.includes('timed out')) {
    return 'Request timed out. Please try again or switch to offline study tools.';
  }
  return msg || 'Service temporarily unavailable.';
}

export async function signInWithGoogle(): Promise<User | null> {
  const auth = getFirebaseAuth();
  if (!auth) throw new Error('Firebase Auth is not configured.');
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  try {
    const cred = await signInWithPopup(auth, provider);
    return cred.user;
  } catch (err) {
    const code =
      typeof err === 'object' && err !== null && 'code' in err
        ? String((err as { code?: unknown }).code)
        : '';
    if (code === 'auth/popup-blocked') {
      await signInWithRedirect(auth, provider);
      return null;
    }
    throw new Error(mapAuthError(err));
  }
}

export async function completeGoogleRedirect(): Promise<User | null> {
  const auth = getFirebaseAuth();
  if (!auth) return null;
  const res = await getRedirectResult(auth);
  return res?.user ?? null;
}

export async function signInWithEmail(email: string, password: string): Promise<User> {
  const auth = getFirebaseAuth();
  if (!auth) throw new Error('Firebase Auth is not configured.');
  try {
    const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
    return cred.user;
  } catch (err) {
    throw new Error(mapAuthError(err));
  }
}

export async function signUpWithEmail(
  email: string,
  password: string,
  displayName?: string
): Promise<{ user: User; verificationSent: boolean }> {
  const auth = getFirebaseAuth();
  if (!auth) throw new Error('Firebase Auth is not configured.');
  try {
    const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
    if (displayName?.trim()) {
      await updateProfile(cred.user, { displayName: displayName.trim() });
    }
    let verificationSent = true;
    try {
      await sendEmailVerification(cred.user);
    } catch {
      verificationSent = false;
    }
    return { user: cred.user, verificationSent };
  } catch (err) {
    throw new Error(mapAuthError(err));
  }
}

export async function resendVerificationEmail(): Promise<void> {
  const auth = getFirebaseAuth();
  if (!auth?.currentUser) throw new Error('Sign in first to resend the verification email.');
  try {
    await sendEmailVerification(auth.currentUser);
  } catch (err) {
    throw new Error(mapAuthError(err));
  }
}

export async function refreshCurrentUser(): Promise<User | null> {
  const auth = getFirebaseAuth();
  if (!auth?.currentUser) return null;
  await reload(auth.currentUser);
  return auth.currentUser;
}

export async function resetPassword(email: string): Promise<void> {
  const auth = getFirebaseAuth();
  if (!auth) throw new Error('Firebase Auth is not configured.');
  try {
    await sendPasswordResetEmail(auth, email.trim());
  } catch (err) {
    throw new Error(mapAuthError(err));
  }
}

export async function signOutAccount(): Promise<void> {
  const auth = getFirebaseAuth();
  if (!auth) return;
  await signOut(auth);
}

export async function deleteCurrentAccount(): Promise<void> {
  const auth = getFirebaseAuth();
  if (!auth?.currentUser) throw new Error('No authenticated user session to delete.');
  await deleteUser(auth.currentUser);
}

export function subscribeAuthState(cb: (user: User | null) => void): () => void {
  const auth = getFirebaseAuth();
  if (!auth) {
    cb(null);
    return () => {};
  }
  return onAuthStateChanged(auth, cb);
}
