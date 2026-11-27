import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Cpu,
  Eye,
  EyeOff,
  GitBranch,
  Lock,
  ShieldCheck,
  UserX,
} from 'lucide-react';
import { BrandMark } from '../../components/ui/BrandMark';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { ExecutionBadge } from '../../components/ui/ExecutionBadge';
import { ThemeSwitcher } from '../../components/ui/ThemeSwitcher';
import { useAppState } from '../../context/AppStateContext';

export function S02AuthPage() {
  const navigate = useNavigate();
  const { pushToast } = useAppState();
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [rememberDevice, setRememberDevice] = useState(true);

  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

  const pwScore = (() => {
    let score = 0;
    if (password.length > 3) score = 1;
    if (password.length > 7) score = 2;
    if (password.length > 11 && /[A-Z]/.test(password) && /[0-9]/.test(password)) score = 3;
    if (password.length > 14 && /[^A-Za-z0-9]/.test(password)) score = 4;
    return score;
  })();

  const strengthLabels = ['Empty', 'Weak', 'Standard', 'Strong', 'High Entropy'];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    pushToast({
      title: mode === 'signin' ? 'Workspace Shell Opened' : 'Profile Draft Initialized',
      description: 'Phase 01 UI preview: continuing to personalized onboarding.',
      variant: 'info',
    });
    navigate('/onboarding');
  };

  return (
    <div
      style={{ backgroundColor: 'var(--rl-canvas)', color: 'var(--rl-text-primary)' }}
      className="min-h-dvh grid grid-cols-1 lg:grid-cols-12"
    >
      {/* Left Architectural Value Column */}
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
              <div className="font-mono text-[10px] uppercase tracking-wider" style={{ color: 'var(--rl-text-muted)' }}>
                Intelligence without interruption
              </div>
            </div>
          </Link>
          <div className="flex items-center gap-2">
            <ExecutionBadge mode="on-device" label="Local Vault Ready" />
            <ThemeSwitcher variant="compact" />
          </div>
        </div>

        <div className="max-w-xl space-y-6">
          <div
            style={{
              backgroundColor: 'var(--rl-surface)',
              border: '1px solid var(--rl-border-default)',
              color: 'var(--rl-cloud-fg)',
            }}
            className="inline-block px-2.5 py-1 rounded-[6px] font-mono text-[11px]"
          >
            // HYBRID RESILIENT WORKSPACE
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight leading-tight">
            Autonomous Learning.{' '}
            <span style={{ color: 'var(--rl-primary-subtle-fg)' }}>Unbroken Continuity.</span>
          </h1>
          <p className="text-sm sm:text-base leading-relaxed" style={{ color: 'var(--rl-text-secondary)' }}>
            Authenticate to sync across devices, or use Guest Local-Only Access to study directly inside your browser sandbox without creating an account.
          </p>

          <div className="space-y-3">
            {[
              {
                icon: <ShieldCheck className="w-5 h-5" style={{ color: 'var(--rl-on-device-fg)' }} aria-hidden="true" />,
                title: 'Zero-Egress Local Privacy',
                desc: 'Keep documents, notes, and active recall progress inside local browser storage.',
              },
              {
                icon: <Cpu className="w-5 h-5" style={{ color: 'var(--rl-primary-subtle-fg)' }} aria-hidden="true" />,
                title: 'Hybrid Resilience Engine',
                desc: 'Pair on-device WebGPU inference with optional cloud fallback when explicitly enabled.',
              },
              {
                icon: <GitBranch className="w-5 h-5" style={{ color: 'var(--rl-cloud-fg)' }} aria-hidden="true" />,
                title: 'Source-Grounded Knowledge DNA',
                desc: 'Anchor every tutor response, flashcard, and quiz item to verifiable local passages.',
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
            Phase 01 UI Foundation: authentication connects in Phase 02.
          </span>
          <span className="font-mono text-[11px] flex items-center gap-1" style={{ color: 'var(--rl-on-device-fg)' }}>
            <Lock className="w-3.5 h-3.5" aria-hidden="true" />
            Local-First Ready
          </span>
        </div>
      </div>

      {/* Right Focused Auth Card */}
      <main className="lg:col-span-6 xl:col-span-5 flex flex-col justify-center items-center p-6 sm:p-10">
        <div className="w-full max-w-md space-y-5">
          {/* Segmented Tab */}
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
                  onClick={() => setMode(tab)}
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
                {mode === 'signin' ? 'Welcome back' : 'Initialize Local Workspace'}
              </h2>
              <p className="text-xs mt-1" style={{ color: 'var(--rl-text-secondary)' }}>
                {mode === 'signin'
                  ? 'Sign in to mount your study workspace and sync preferences.'
                  : 'Create a learner profile for local-first study and optional cloud sync.'}
              </p>
            </div>

            <Button
              variant="secondary"
              className="w-full"
              onClick={() => navigate('/onboarding')}
            >
              Continue with Google (Prototype)
            </Button>

            <div className="relative flex items-center justify-center">
              <div className="w-full h-px" style={{ backgroundColor: 'var(--rl-border-default)' }} />
              <span
                style={{ backgroundColor: 'var(--rl-surface)', color: 'var(--rl-text-muted)' }}
                className="px-3 text-[10px] font-mono uppercase tracking-wider absolute"
              >
                or continue with email
              </span>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label htmlFor="auth-email" className="text-xs font-medium">
                    Institutional or Personal Email
                  </label>
                  {emailValid && (
                    <span
                      className="inline-flex items-center gap-1 font-mono text-[10px]"
                      style={{ color: 'var(--rl-on-device-fg)' }}
                    >
                      <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
                      Valid Syntax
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
                  placeholder="scholar@university.edu"
                  style={{
                    backgroundColor: 'var(--rl-input-surface)',
                    color: 'var(--rl-text-primary)',
                    border: '1px solid var(--rl-border-default)',
                  }}
                  className="w-full h-10 px-3 rounded-[8px] text-sm focus:border-[var(--rl-primary)]"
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
                      onClick={() =>
                        pushToast({
                          title: 'Password recovery unavailable in Phase 01',
                          description: 'Use Guest Access or Sign In to explore the UI.',
                          variant: 'info',
                        })
                      }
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

                {/* Strength meter */}
                <div className="space-y-1 pt-0.5">
                  <div className="flex items-center justify-between text-[11px]">
                    <span style={{ color: 'var(--rl-text-muted)' }}>Passphrase strength</span>
                    <span
                      className="font-mono font-medium"
                      style={{ color: pwScore >= 3 ? 'var(--rl-on-device-fg)' : 'var(--rl-text-secondary)' }}
                    >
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
              </div>

              <label className="flex items-start gap-2.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberDevice}
                  onChange={(e) => setRememberDevice(e.target.checked)}
                  className="mt-0.5 w-4 h-4 accent-[#635BFF]"
                />
                <span className="text-xs">
                  <span className="font-medium block">Remember this device for offline sessions</span>
                  <span className="text-[11px]" style={{ color: 'var(--rl-text-muted)' }}>
                    Persists workspace preferences in local browser storage
                  </span>
                </span>
              </label>

              <Button
                type="submit"
                variant="primary"
                size="lg"
                className="w-full"
                iconRight={<ArrowRight className="w-4 h-4" aria-hidden="true" />}
              >
                {mode === 'signin' ? 'Sign In to Workspace' : 'Create Local Workspace'}
              </Button>
            </form>

            {/* Guest Local Access */}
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
                  Continue with Guest Access (Local-Only)
                </span>
                <ArrowRight className="w-4 h-4" style={{ color: 'var(--rl-text-muted)' }} aria-hidden="true" />
              </div>
              <p className="text-[11px]" style={{ color: 'var(--rl-text-secondary)' }}>
                Explore study packs, flashcards, and local-first tools without creating a cloud account.
              </p>
            </button>
          </Card>
        </div>
      </main>
    </div>
  );
}
