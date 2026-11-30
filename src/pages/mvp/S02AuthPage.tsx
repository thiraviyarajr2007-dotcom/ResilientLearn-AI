import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  MailCheck,
  ShieldCheck,
  Sparkles,
  UserX,
} from 'lucide-react';
import { BrandMark } from '../../components/ui/BrandMark';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { ThemeSwitcher } from '../../components/ui/ThemeSwitcher';
import { useAppState } from '../../context/AppStateContext';
import {
  completeGoogleRedirect,
  getFirebaseConfigStatus,
  resendVerificationEmail,
  resetPassword,
  signInWithEmail,
  signInWithGoogle,
  signUpWithEmail,
  subscribeAuthState,
} from '../../services/firebaseClient';

export function S02AuthPage() {
  const navigate = useNavigate();
  const { pushToast } = useAppState();
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [verificationSent, setVerificationSent] = useState(false);
  const [verificationProblem, setVerificationProblem] = useState(false);
  const [authRestoring, setAuthRestoring] = useState(getFirebaseConfigStatus().configured);
  const initialAuthResolved = useRef(false);

  const configStatus = getFirebaseConfigStatus();
  const fbConfigured = configStatus.configured;
  const missingConfigMessage = [
    configStatus.missingKeys.length
      ? `Add these public Firebase web app settings to the deployment environment (or .env.local for local development): ${configStatus.missingKeys.join(', ')}.`
      : '',
    configStatus.invalidKeys.includes('VITE_FIREBASE_PROJECT_ID')
      ? 'VITE_FIREBASE_PROJECT_ID must be resilientlearn-ai for this repository.'
      : '',
  ]
    .filter(Boolean)
    .join(' ');
  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

  useEffect(() => {
    const unsubscribe = subscribeAuthState((user) => {
      if (!initialAuthResolved.current) {
        initialAuthResolved.current = true;
        setAuthRestoring(false);
        if (user) navigate('/dashboard', { replace: true });
      }
    });
    void completeGoogleRedirect()
      .then((user) => {
        if (user) {
          pushToast({
            title: `Welcome, ${user.displayName ?? user.email ?? 'Scholar'}`,
            variant: 'success',
          });
          navigate('/dashboard');
        }
      })
      .catch((err) => {
        setAuthError(err instanceof Error ? err.message : 'Google sign-in could not be completed.');
      });
    return unsubscribe;
  }, [navigate, pushToast]);

  const pwScore = (() => {
    let score = 0;
    if (password.length > 3) score = 1;
    if (password.length > 7) score = 2;
    if (password.length > 11 && /[A-Z]/.test(password) && /[0-9]/.test(password)) score = 3;
    if (password.length > 14 && /[^A-Za-z0-9]/.test(password)) score = 4;
    return score;
  })();

  const strengthLabels = ['Empty', 'Weak', 'Fair', 'Strong', 'Very Strong'];

  const handleGoogleSignIn = async () => {
    setAuthError(null);
    if (!fbConfigured) {
      setAuthError(missingConfigMessage);
      return;
    }
    setLoading(true);
    try {
      const user = await signInWithGoogle();
      if (user) {
        pushToast({
          title: `Signed in as ${user.displayName ?? user.email ?? 'Scholar'}`,
          variant: 'success',
        });
        navigate('/dashboard');
      }
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Google sign-in failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (!fbConfigured) {
      setAuthError(missingConfigMessage);
      return;
    }
    if (!emailValid) {
      setAuthError('Enter a valid email address.');
      return;
    }
    if (mode === 'signup' && password !== confirmPassword) {
      setAuthError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      if (mode === 'signin') {
        const user = await signInWithEmail(email, password);
        pushToast({
          title: `Welcome back, ${user.displayName ?? user.email ?? 'Scholar'}`,
          variant: 'success',
        });
        navigate('/dashboard');
      } else {
        const { verificationSent: didSendVerification } = await signUpWithEmail(email, password, displayName);
        setVerificationSent(true);
        setVerificationProblem(!didSendVerification);
        pushToast({
          title: 'Account created',
          description: didSendVerification
            ? 'Verification email sent. Check your inbox to verify your account.'
            : 'Your account was created, but the verification email could not be sent. Sign in and resend it from your account.',
          variant: didSendVerification ? 'success' : 'warning',
        });
        if (!didSendVerification) {
          setAuthError('Your account was created, but Firebase could not send the verification email. Use the resend action below.');
          setMode('signin');
          return;
        }
        navigate('/onboarding');
      }
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    setAuthError(null);
    if (!fbConfigured) {
      setAuthError(missingConfigMessage);
      return;
    }
    if (!emailValid) {
      setAuthError('Enter your email address above first, then click Forgot password.');
      return;
    }
    setLoading(true);
    try {
      await resetPassword(email);
      pushToast({
        title: 'Password reset link sent',
        description: 'If an account exists for that email, a reset link is on the way.',
        variant: 'info',
      });
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Could not send reset email.');
    } finally {
      setLoading(false);
    }
  };

  const handleResendVerification = async () => {
    setAuthError(null);
    setLoading(true);
    try {
      await resendVerificationEmail();
      setVerificationProblem(false);
      pushToast({ title: 'Verification email sent', variant: 'success' });
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Could not resend verification email.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{ backgroundColor: 'var(--rl-canvas)', color: 'var(--rl-text-primary)' }}
      className="min-h-dvh grid grid-cols-1 lg:grid-cols-12"
    >
      {/* Left Value Column */}
      <div
        style={{
          backgroundColor: 'var(--rl-surface-low)',
          borderRight: '1px solid var(--rl-border-default)',
        }}
        className="lg:col-span-6 xl:col-span-7 p-6 sm:p-10 lg:p-12 flex flex-col justify-between gap-8"
      >
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <Link to="/" className="flex items-center gap-2.5">
            <BrandMark size={36} />
            <div>
              <div className="font-display text-base font-bold leading-tight">ResilientLearn AI</div>
              <div className="text-[11px]" style={{ color: 'var(--rl-text-muted)' }}>
                Your calm, offline-ready study workspace
              </div>
            </div>
          </Link>
          <ThemeSwitcher variant="compact" />
        </div>

        <div className="max-w-xl space-y-6">
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight leading-tight">
            Study deeply.{' '}
            <span style={{ color: 'var(--rl-primary-subtle-fg)' }}>Anywhere, even offline.</span>
          </h1>
          <p className="text-sm sm:text-base leading-relaxed" style={{ color: 'var(--rl-text-secondary)' }}>
            Sign in to sync your notes, flashcards, and quiz progress across devices, or continue as a guest to keep everything private on this device.
          </p>

          <div className="space-y-3">
            {[
              {
                icon: <ShieldCheck className="w-5 h-5" style={{ color: 'var(--rl-on-device-fg)' }} aria-hidden="true" />,
                title: 'Private by Default',
                desc: 'Keep your study materials and notes on your device with optional Private Mode.',
              },
              {
                icon: <Sparkles className="w-5 h-5" style={{ color: 'var(--rl-primary-subtle-fg)' }} aria-hidden="true" />,
                title: 'Source-Grounded Answers',
                desc: 'Every AI explanation and practice quiz links directly back to pages in your library.',
              },
            ].map((p) => (
              <div
                key={p.title}
                style={{
                  backgroundColor: 'var(--rl-surface)',
                  border: '1px solid var(--rl-border-default)',
                }}
                className="p-4 rounded-[12px] flex items-start gap-3"
              >
                <div
                  style={{ backgroundColor: 'var(--rl-surface-low)' }}
                  className="w-9 h-9 rounded-[8px] flex items-center justify-center shrink-0"
                >
                  {p.icon}
                </div>
                <div>
                  <div className="font-display text-sm font-semibold">{p.title}</div>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--rl-text-secondary)' }}>
                    {p.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div
          style={{
            backgroundColor: 'var(--rl-surface)',
            border: '1px solid var(--rl-border-default)',
          }}
          className="rounded-[12px] p-3.5 flex flex-wrap items-center justify-between gap-2 text-xs"
        >
          <span style={{ color: 'var(--rl-text-secondary)' }}>
            {fbConfigured ? 'Firebase client settings loaded' : 'Offline guest mode ready'}
          </span>
          <span className="text-[11px] flex items-center gap-1" style={{ color: 'var(--rl-on-device-fg)' }}>
            <Lock className="w-3.5 h-3.5" aria-hidden="true" />
            Private & Local-First
          </span>
        </div>
      </div>

      {/* Right Focused Auth Card */}
      <main className="lg:col-span-6 xl:col-span-5 flex flex-col justify-center items-center p-6 sm:p-10">
        <div className="w-full max-w-md space-y-5">
          <div
            role="tablist"
            aria-label="Authentication mode"
            style={{
              backgroundColor: 'var(--rl-surface-low)',
              border: '1px solid var(--rl-border-default)',
            }}
            className="p-1 rounded-[12px] grid grid-cols-2 gap-1"
          >
            {(['signin', 'signup'] as const).map((tab) => {
              const active = mode === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setMode(tab);
                    setAuthError(null);
                  }}
                  style={
                    active
                      ? {
                          backgroundColor: 'var(--rl-primary)',
                          color: 'var(--rl-primary-foreground)',
                        }
                      : {
                          backgroundColor: 'transparent',
                          color: 'var(--rl-text-secondary)',
                        }
                  }
                  className="py-2 rounded-[8px] text-xs font-semibold transition-colors cursor-pointer"
                >
                  {tab === 'signin' ? 'Sign In' : 'Create Account'}
                </button>
              );
            })}
          </div>

          <Card padding="lg" className="space-y-5">
            <div>
              <h2 className="font-display text-xl font-bold">
                {mode === 'signin' ? 'Welcome back' : 'Create your account'}
              </h2>
              <p className="text-xs mt-1" style={{ color: 'var(--rl-text-secondary)' }}>
                {mode === 'signin'
                  ? 'Sign in to access your subjects, notes, and progress.'
                  : 'Save your study materials and sync across devices.'}
              </p>
            </div>

            <Button
              variant="secondary"
              className="w-full"
              loading={loading}
              disabled={!fbConfigured || authRestoring}
              onClick={() => void handleGoogleSignIn()}
            >
              Continue with Google
            </Button>

            <div className="relative flex items-center justify-center">
              <div className="w-full h-px" style={{ backgroundColor: 'var(--rl-border-default)' }} />
              <span
                style={{ backgroundColor: 'var(--rl-surface)', color: 'var(--rl-text-muted)' }}
                className="px-3 text-[11px] absolute"
              >
                or continue with email
              </span>
            </div>

            {authError && (
              <div
                role="alert"
                style={{
                  backgroundColor: 'var(--rl-error-bg)',
                  border: '1px solid var(--rl-error-border)',
                  color: 'var(--rl-error-fg)',
                }}
                className="p-3 rounded-[8px] text-xs"
              >
                {authError}
              </div>
            )}

            {!fbConfigured && (
              <div
                role="status"
                style={{
                  backgroundColor: 'var(--rl-warning-bg)',
                  border: '1px solid var(--rl-warning-border)',
                  color: 'var(--rl-warning-fg)',
                }}
                className="p-3 rounded-[8px] text-xs"
              >
                Firebase sign-in setup is incomplete. {missingConfigMessage}
              </div>
            )}

            {authRestoring && (
              <div role="status" aria-live="polite" className="text-xs" style={{ color: 'var(--rl-text-secondary)' }}>
                Checking for a saved Firebase session…
              </div>
            )}

            {verificationSent && (
              <div
                style={{
                  backgroundColor: 'var(--rl-on-device-bg)',
                  border: '1px solid var(--rl-on-device-border)',
                  color: 'var(--rl-on-device-fg)',
                }}
                className="p-3 rounded-[8px] text-xs flex items-center justify-between gap-2"
              >
                <span className="inline-flex items-center gap-1.5">
                  <MailCheck className="w-4 h-4" aria-hidden="true" />
                  {verificationProblem
                    ? 'Verification email could not be sent.'
                    : 'Verification email sent.'}
                </span>
                <button
                  type="button"
                  onClick={() => void handleResendVerification()}
                  disabled={loading}
                  className="underline font-medium cursor-pointer"
                >
                  Resend
                </button>
              </div>
            )}

            <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
              {mode === 'signup' && (
                <div className="space-y-1.5">
                  <label htmlFor="auth-name" className="text-xs font-medium">
                    Full Name
                  </label>
                  <input
                    id="auth-name"
                    type="text"
                    autoComplete="name"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="Your name"
                    style={{
                      backgroundColor: 'var(--rl-input-surface)',
                      color: 'var(--rl-text-primary)',
                      border: '1px solid var(--rl-border-default)',
                    }}
                    className="w-full h-10 px-3 rounded-[8px] text-sm"
                  />
                </div>
              )}

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label htmlFor="auth-email" className="text-xs font-medium">
                    Email
                  </label>
                  {emailValid && (
                    <span
                      className="inline-flex items-center gap-1 text-[11px]"
                      style={{ color: 'var(--rl-on-device-fg)' }}
                    >
                      <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
                      Valid
                    </span>
                  )}
                </div>
                <input
                  id="auth-email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  style={{
                    backgroundColor: 'var(--rl-input-surface)',
                    color: 'var(--rl-text-primary)',
                    border: '1px solid var(--rl-border-default)',
                  }}
                  className="w-full h-10 px-3 rounded-[8px] text-sm"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label htmlFor="auth-password" className="text-xs font-medium">
                    Password
                  </label>
                  {mode === 'signin' && (
                    <button
                      type="button"
                      onClick={() => void handleForgotPassword()}
                      className="text-[11px] font-medium hover:underline cursor-pointer"
                      style={{ color: 'var(--rl-primary-subtle-fg)' }}
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <input
                    id="auth-password"
                    type={showPw ? 'text' : 'password'}
                    autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    style={{
                      backgroundColor: 'var(--rl-input-surface)',
                      color: 'var(--rl-text-primary)',
                      border: '1px solid var(--rl-border-default)',
                    }}
                    className="w-full h-10 pl-3 pr-10 rounded-[8px] text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw((s) => !s)}
                    aria-label={showPw ? 'Hide password' : 'Show password'}
                    style={{ color: 'var(--rl-text-muted)' }}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 cursor-pointer"
                  >
                    {showPw ? <EyeOff className="w-4 h-4" aria-hidden="true" /> : <Eye className="w-4 h-4" aria-hidden="true" />}
                  </button>
                </div>

                {mode === 'signup' && (
                  <div className="space-y-1 pt-0.5">
                    <div className="flex items-center justify-between text-[11px]">
                      <span style={{ color: 'var(--rl-text-muted)' }}>Password strength</span>
                      <span style={{ color: pwScore >= 3 ? 'var(--rl-on-device-fg)' : 'var(--rl-text-secondary)' }}>
                        {strengthLabels[pwScore]}
                      </span>
                    </div>
                    <div className="grid grid-cols-4 gap-1.5 h-1">
                      {[1, 2, 3, 4].map((step) => (
                        <div
                          key={step}
                          className="rounded-full transition-colors"
                          style={{
                            backgroundColor:
                              pwScore >= step ? 'var(--rl-on-device-brand)' : 'var(--rl-surface-container)',
                          }}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {mode === 'signup' && (
                <div className="space-y-1.5">
                  <label htmlFor="auth-confirm-password" className="text-xs font-medium">
                    Confirm Password
                  </label>
                  <input
                    id="auth-confirm-password"
                    type={showPw ? 'text' : 'password'}
                    autoComplete="new-password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••••••"
                    style={{
                      backgroundColor: 'var(--rl-input-surface)',
                      color: 'var(--rl-text-primary)',
                      border: '1px solid var(--rl-border-default)',
                    }}
                    className="w-full h-10 px-3 rounded-[8px] text-sm"
                  />
                </div>
              )}

              <Button
                type="submit"
                variant="primary"
                size="lg"
                loading={loading}
                disabled={!fbConfigured || authRestoring}
                className="w-full"
                iconRight={<ArrowRight className="w-4 h-4" aria-hidden="true" />}
              >
                {mode === 'signin' ? 'Sign In' : 'Create Account'}
              </Button>
            </form>

            <button
              type="button"
              onClick={() => navigate('/onboarding')}
              style={{
                backgroundColor: 'var(--rl-surface-low)',
                border: '1px solid var(--rl-border-default)',
              }}
              className="w-full p-3.5 rounded-[12px] text-left hover:border-[var(--rl-on-device-border)] transition-colors cursor-pointer space-y-1"
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-xs font-semibold">
                  <UserX className="w-4 h-4" style={{ color: 'var(--rl-on-device-fg)' }} aria-hidden="true" />
                  Continue as Guest
                </span>
                <ArrowRight className="w-4 h-4" style={{ color: 'var(--rl-text-muted)' }} aria-hidden="true" />
              </div>
              <p className="text-[11px]" style={{ color: 'var(--rl-text-secondary)' }}>
                Study locally on this device without creating an account.
              </p>
            </button>
          </Card>
        </div>
      </main>
    </div>
  );
}
