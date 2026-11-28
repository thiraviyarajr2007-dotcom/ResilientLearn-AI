# Authentication Architecture

## Supported Providers (`src/services/firebaseClient.ts` & `src/pages/mvp/S02AuthPage.tsx`)
1. **Google Sign-In:** `signInWithGoogle()` using `GoogleAuthProvider` (`prompt: 'select_account'`) with `signInWithPopup` and automatic `signInWithRedirect` + `completeGoogleRedirect()` fallback when popups are blocked.
2. **Email & Password:**
   - `signUpWithEmail(email, password, displayName)` creates the Firebase user, updates profile display name, and triggers `sendEmailVerification()`.
   - `signInWithEmail(email, password)` authenticates existing users.
   - `resetPassword(email)` sends Firebase password reset emails.
   - `resendVerificationEmail()` resends verification emails for signed-in users.
3. **Guest Mode:** Local-only workspace under `guest-local` UID without cloud writes.

## Error & Enumeration Protection
`mapAuthError()` translates Firebase Auth error codes (`auth/invalid-credential`, `auth/user-not-found`, `auth/wrong-password`, `auth/too-many-requests`, `auth/unauthorized-domain`, `auth/popup-closed-by-user`, etc.) into safe, user-friendly messages.
