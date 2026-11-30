import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  FileUp,
  Lock,
  Shield,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { BrandMark } from '../../components/ui/BrandMark';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { ExecutionBadge } from '../../components/ui/ExecutionBadge';
import { ThemeSwitcher } from '../../components/ui/ThemeSwitcher';
import { useAppState } from '../../context/AppStateContext';

export function S03OnboardingPage() {
  const navigate = useNavigate();
  const {
    currentUser,
    subjects,
    sources,
    learningGoal: savedGoal,
    dailyStudyMinutes: savedMinutes,
    zeroEgressActive,
    setZeroEgressActive,
    setExecutionMode,
    setCloudConsentGranted,
    createSubject,
    completeOnboarding,
    skipOnboarding,
    pushToast,
  } = useAppState();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [goalInput, setGoalInput] = useState(savedGoal);
  const [cadence, setCadence] = useState<15 | 30 | 60>(
    savedMinutes === 15 || savedMinutes === 60 ? savedMinutes : 30
  );
  const [subjectCode, setSubjectCode] = useState('');
  const [subjectTitle, setSubjectTitle] = useState('');
  const [egressRule, setEgressRule] = useState<'airgap' | 'hybrid'>(
    zeroEgressActive ? 'airgap' : 'hybrid'
  );
  const [explicitCloudConsent, setExplicitCloudConsent] = useState(false);

  const handleSkip = () => {
    skipOnboarding();
    navigate('/dashboard');
  };

  const applyPrivacySelection = () => {
    const isPrivate = egressRule === 'airgap';
    setZeroEgressActive(isPrivate);
    setExecutionMode(isPrivate ? 'local-only' : 'auto');
    setCloudConsentGranted(isPrivate ? false : explicitCloudConsent);
  };

  const handleSaveGoalAndOptionalSubject = () => {
    if (subjectTitle.trim()) {
      createSubject({
        code: subjectCode.trim() || 'COURSE-01',
        title: subjectTitle.trim(),
      });
      setSubjectCode('');
      setSubjectTitle('');
      pushToast({ title: 'Subject created in your workspace', variant: 'success' });
    }
    setStep(3);
  };

  const handleFinish = (destination: '/dashboard' | '/import') => {
    applyPrivacySelection();
    completeOnboarding({
      learningGoal: goalInput.trim(),
      dailyStudyMinutes: cadence,
    });
    navigate(destination);
  };

  const stepLabels = [
    { num: 1 as const, label: 'Workspace & Privacy' },
    { num: 2 as const, label: 'Goal & First Subject' },
    { num: 3 as const, label: 'Add Study Material' },
  ];

  return (
    <div
      style={{ backgroundColor: 'var(--rl-canvas)', color: 'var(--rl-text-primary)' }}
      className="min-h-dvh"
    >
      <div className="max-w-[960px] mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5">
            <BrandMark size={34} />
            <div>
              <div className="font-display text-sm font-bold">ResilientLearn AI</div>
              <div className="text-[11px]" style={{ color: 'var(--rl-text-muted)' }}>
                Workspace Setup
              </div>
            </div>
          </Link>
          <div className="flex items-center gap-2">
            <ExecutionBadge mode={egressRule === 'airgap' ? 'airgap' : 'on-device'} />
            <ThemeSwitcher variant="compact" />
            <Button variant="ghost" size="sm" onClick={handleSkip}>
              Skip for now
            </Button>
          </div>
        </header>

        {/* Stepper */}
        <Card padding="md" className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {stepLabels.map((s) => {
              const done = step > s.num;
              const active = step === s.num;
              return (
                <button
                  key={s.num}
                  type="button"
                  onClick={() => setStep(s.num)}
                  className="flex items-center gap-2.5 text-left cursor-pointer"
                >
                  <span
                    style={{
                      backgroundColor: done
                        ? 'var(--rl-on-device-brand)'
                        : active
                          ? 'var(--rl-primary)'
                          : 'var(--rl-surface-container)',
                      color: done || active ? '#FFFFFF' : 'var(--rl-text-secondary)',
                    }}
                    className="w-8 h-8 rounded-[8px] flex items-center justify-center text-xs font-bold shrink-0"
                  >
                    {done ? <Check className="w-4 h-4" aria-hidden="true" /> : s.num}
                  </span>
                  <div className="min-w-0">
                    <div className="font-mono text-[10px] uppercase" style={{ color: 'var(--rl-text-muted)' }}>
                      Step 0{s.num}
                    </div>
                    <div
                      className="text-xs font-semibold truncate"
                      style={{ color: active ? 'var(--rl-text-primary)' : 'var(--rl-text-secondary)' }}
                    >
                      {s.label}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
          <div className="w-full h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--rl-surface-container)' }}>
            <div
              className="h-full rounded-full transition-[width] duration-200 ease-out"
              style={{
                width: `${(step / 3) * 100}%`,
                backgroundColor: 'var(--rl-primary)',
              }}
            />
          </div>
        </Card>

        {step === 1 && (
          <Card padding="lg" className="space-y-5">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2 text-xs font-semibold" style={{ color: 'var(--rl-primary-subtle-fg)' }}>
                <UserCheck className="w-4 h-4" aria-hidden="true" />
                {currentUser.isGuest
                  ? 'Guest Local Workspace (This Browser Only)'
                  : `Signed In as ${currentUser.displayName}`}
              </div>
              <h1 className="font-display text-xl sm:text-2xl font-bold">
                Welcome to your private study workspace
              </h1>
              <p className="text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--rl-text-secondary)' }}>
                Your workspace starts completely empty — no prefilled notes, fake scores, or sample PDFs. Everything you import or create is isolated to{' '}
                {currentUser.isGuest
                  ? 'this browser’s local Guest storage (separate from any signed-in Firebase account).'
                  : 'your own Firebase account.'}
              </p>
            </div>

            <div className="space-y-2.5">
              <div className="text-xs font-semibold">Choose your default AI privacy policy</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  aria-pressed={egressRule === 'airgap'}
                  onClick={() => setEgressRule('airgap')}
                  style={{
                    backgroundColor: egressRule === 'airgap' ? 'var(--rl-on-device-bg)' : 'var(--rl-surface-low)',
                    border: `1px solid ${egressRule === 'airgap' ? 'var(--rl-on-device-border)' : 'var(--rl-border-default)'}`,
                  }}
                  className="p-4 rounded-[12px] text-left space-y-1.5 cursor-pointer"
                >
                  <div className="flex items-center gap-2 text-xs font-semibold">
                    <Lock className="w-4 h-4" style={{ color: 'var(--rl-on-device-fg)' }} aria-hidden="true" />
                    Private Local-Only (Recommended)
                  </div>
                  <p className="text-[11px]" style={{ color: 'var(--rl-text-secondary)' }}>
                    Blocks outbound cloud AI calls. Uses local extraction and on-device capabilities.
                  </p>
                </button>

                <button
                  type="button"
                  aria-pressed={egressRule === 'hybrid'}
                  onClick={() => setEgressRule('hybrid')}
                  style={{
                    backgroundColor: egressRule === 'hybrid' ? 'var(--rl-cloud-bg)' : 'var(--rl-surface-low)',
                    border: `1px solid ${egressRule === 'hybrid' ? 'var(--rl-cloud-border)' : 'var(--rl-border-default)'}`,
                  }}
                  className="p-4 rounded-[12px] text-left space-y-1.5 cursor-pointer"
                >
                  <div className="flex items-center gap-2 text-xs font-semibold">
                    <Sparkles className="w-4 h-4" style={{ color: 'var(--rl-cloud-fg)' }} aria-hidden="true" />
                    Hybrid Opt-In AI
                  </div>
                  <p className="text-[11px]" style={{ color: 'var(--rl-text-secondary)' }}>
                    Allows cloud Gemini synthesis only when you are online and grant explicit consent.
                  </p>
                </button>
              </div>

              {egressRule === 'hybrid' && (
                <label
                  style={{ backgroundColor: 'var(--rl-surface-low)', border: '1px solid var(--rl-border-default)' }}
                  className="flex items-start gap-2.5 p-3 rounded-[10px] text-xs cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={explicitCloudConsent}
                    onChange={(e) => setExplicitCloudConsent(e.target.checked)}
                    className="mt-0.5 accent-[#635BFF]"
                  />
                  <span>
                    I consent to sending relevant study snippets to Firebase AI Logic (Gemini) when I request cloud synthesis.
                  </span>
                </label>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <Button variant="ghost" onClick={handleSkip}>
                Skip setup
              </Button>
              <Button
                variant="primary"
                onClick={() => {
                  applyPrivacySelection();
                  setStep(2);
                }}
                iconRight={<ArrowRight className="w-4 h-4" aria-hidden="true" />}
              >
                Continue
              </Button>
            </div>
          </Card>
        )}

        {step === 2 && (
          <Card padding="lg" className="space-y-5">
            <div>
              <h1 className="font-display text-xl font-bold">Optional Goal & First Subject</h1>
              <p className="text-xs mt-1" style={{ color: 'var(--rl-text-secondary)' }}>
                Both fields are optional — leave them blank or add your first subject now.
              </p>
            </div>

            <div className="space-y-3">
              <div className="space-y-1.5">
                <label htmlFor="onboarding-goal" className="text-xs font-medium">
                  Learning Goal (optional)
                </label>
                <input
                  id="onboarding-goal"
                  type="text"
                  value={goalInput}
                  onChange={(e) => setGoalInput(e.target.value)}
                  placeholder="e.g. Prepare for Distributed Systems midterm"
                  style={{
                    backgroundColor: 'var(--rl-input-surface)',
                    color: 'var(--rl-text-primary)',
                    border: '1px solid var(--rl-border-default)',
                  }}
                  className="w-full h-10 px-3 rounded-[8px] text-sm"
                />
              </div>

              <div className="space-y-1.5">
                <div className="text-xs font-medium">Daily Study Target</div>
                <div className="flex flex-wrap gap-2">
                  {([15, 30, 60] as const).map((mins) => (
                    <button
                      key={mins}
                      type="button"
                      aria-pressed={cadence === mins}
                      onClick={() => setCadence(mins)}
                      style={
                        cadence === mins
                          ? { backgroundColor: 'var(--rl-primary)', color: 'var(--rl-primary-foreground)' }
                          : {
                              backgroundColor: 'var(--rl-surface-low)',
                              color: 'var(--rl-text-secondary)',
                              border: '1px solid var(--rl-border-default)',
                            }
                      }
                      className="px-3 py-1.5 rounded-[8px] text-xs font-medium cursor-pointer"
                    >
                      {mins} min / day
                    </button>
                  ))}
                </div>
              </div>

              <div
                style={{ backgroundColor: 'var(--rl-surface-low)', border: '1px solid var(--rl-border-default)' }}
                className="p-4 rounded-[12px] space-y-3"
              >
                <div className="flex items-center gap-2 text-xs font-semibold">
                  <BookOpen className="w-4 h-4" style={{ color: 'var(--rl-primary-subtle-fg)' }} aria-hidden="true" />
                  Create First Subject (optional)
                </div>
                {subjects.length > 0 ? (
                  <p className="text-xs" style={{ color: 'var(--rl-on-device-fg)' }}>
                    You already have {subjects.length} subject(s) in your workspace. You can add another below or continue.
                  </p>
                ) : null}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <input
                    type="text"
                    aria-label="Subject code"
                    value={subjectCode}
                    onChange={(e) => setSubjectCode(e.target.value)}
                    placeholder="Code (e.g. CS-101)"
                    style={{
                      backgroundColor: 'var(--rl-input-surface)',
                      color: 'var(--rl-text-primary)',
                      border: '1px solid var(--rl-border-default)',
                    }}
                    className="h-9 px-3 rounded-[8px] text-xs"
                  />
                  <input
                    type="text"
                    aria-label="Subject title"
                    value={subjectTitle}
                    onChange={(e) => setSubjectTitle(e.target.value)}
                    placeholder="Subject title (e.g. Operating Systems)"
                    style={{
                      backgroundColor: 'var(--rl-input-surface)',
                      color: 'var(--rl-text-primary)',
                      border: '1px solid var(--rl-border-default)',
                    }}
                    className="sm:col-span-2 h-9 px-3 rounded-[8px] text-xs"
                  />
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <Button
                variant="secondary"
                onClick={() => setStep(1)}
                iconLeft={<ArrowLeft className="w-4 h-4" aria-hidden="true" />}
              >
                Back
              </Button>
              <div className="flex items-center gap-2">
                <Button variant="ghost" onClick={handleSkip}>
                  Skip setup
                </Button>
                <Button
                  variant="primary"
                  onClick={handleSaveGoalAndOptionalSubject}
                  iconRight={<ArrowRight className="w-4 h-4" aria-hidden="true" />}
                >
                  Continue
                </Button>
              </div>
            </div>
          </Card>
        )}

        {step === 3 && (
          <Card padding="lg" className="space-y-5">
            <div className="space-y-1.5">
              <h1 className="font-display text-xl font-bold">Add Your First Real Study Material</h1>
              <p className="text-xs sm:text-sm" style={{ color: 'var(--rl-text-secondary)' }}>
                Import a PDF, Markdown file, or paste your own lecture notes to power grounded summaries, flashcards, and quizzes.
              </p>
            </div>

            <div
              style={{ backgroundColor: 'var(--rl-surface-low)', border: '1px solid var(--rl-border-default)' }}
              className="p-4 rounded-[12px] space-y-2 text-xs"
            >
              <div className="font-semibold flex items-center gap-2">
                <Shield className="w-4 h-4" style={{ color: 'var(--rl-on-device-fg)' }} aria-hidden="true" />
                Current Workspace Status
              </div>
              <ul className="space-y-1 m-0 pl-4" style={{ color: 'var(--rl-text-secondary)' }}>
                <li>Subjects created: <strong style={{ color: 'var(--rl-text-primary)' }}>{subjects.length}</strong></li>
                <li>Study materials imported: <strong style={{ color: 'var(--rl-text-primary)' }}>{sources.length}</strong></li>
                <li>Learning goal: <strong style={{ color: 'var(--rl-text-primary)' }}>{goalInput.trim() || 'Not set'}</strong></li>
              </ul>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <Button
                variant="secondary"
                onClick={() => setStep(2)}
                iconLeft={<ArrowLeft className="w-4 h-4" aria-hidden="true" />}
              >
                Back
              </Button>
              <div className="flex flex-wrap items-center gap-2">
                <Button variant="secondary" onClick={() => handleFinish('/dashboard')}>
                  Go to Empty Dashboard
                </Button>
                <Button
                  variant="primary"
                  iconLeft={<FileUp className="w-4 h-4" aria-hidden="true" />}
                  onClick={() => handleFinish('/import')}
                >
                  Import First Material
                </Button>
              </div>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
