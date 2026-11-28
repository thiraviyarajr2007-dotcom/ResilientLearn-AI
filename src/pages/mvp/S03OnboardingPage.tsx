import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, HardDrive, Shield, Sparkles } from 'lucide-react';
import { BrandMark } from '../../components/ui/BrandMark';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { ExecutionBadge } from '../../components/ui/ExecutionBadge';
import { ThemeSwitcher } from '../../components/ui/ThemeSwitcher';
import { useAppState } from '../../context/AppStateContext';

const DISCIPLINES = [
  { id: 'dsa', title: 'Data Structures & Algorithms', desc: 'Asymptotic bounds, trees, dynamic programming' },
  { id: 'dbms', title: 'DBMS & Distributed Systems', desc: 'Raft consensus, WAL, sharding, ACID semantics' },
  { id: 'ml', title: 'Machine Learning & Neural Nets', desc: 'Attention invariants, backprop, optimization' },
  { id: 'os', title: 'Operating Systems & Concurrency', desc: 'Virtual memory, futex locks, deadlocks' },
  { id: 'math', title: 'Discrete Mathematics', desc: 'Graph theory, combinatorics, formal proofs' },
  { id: 'comp', title: 'Competitive Problem Solving', desc: 'Segment trees, bitmasks, invariants' },
];

const PARADIGMS = [
  { id: 'socratic', title: 'Socratic Guided Dialogue', desc: 'AI probes your rationale before revealing solutions.' },
  { id: 'recall', title: 'Spaced Active Recall', desc: 'FSRS-4.5 scheduling for derivations and key terms.' },
  { id: 'grounding', title: 'Document Deep Grounding', desc: 'Restricts responses strictly to indexed local sources.' },
  { id: 'timed', title: 'Timed Diagnostic Sets', desc: 'Exam-style practice with post-session error audit.' },
];

export function S03OnboardingPage() {
  const navigate = useNavigate();
  const { setZeroEgressActive, setExecutionMode, setCloudConsentGranted } = useAppState();
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [selectedDisciplines, setSelectedDisciplines] = useState<string[]>(['dsa', 'dbms', 'ml']);
  const [milestone, setMilestone] = useState('Research & Deep Derivation');
  const [paradigm, setParadigm] = useState('socratic');
  const [cadence, setCadence] = useState<'15' | '30' | '60'>('30');
  const [quotaGb, setQuotaGb] = useState(4.0);
  const [egressRule, setEgressRule] = useState<'hybrid' | 'airgap'>('airgap');
  const [explicitCloudConsent, setExplicitCloudConsent] = useState(false);

  const toggleDiscipline = (id: string) => {
    setSelectedDisciplines((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleFinish = () => {
    const isPrivate = egressRule === 'airgap';
    setZeroEgressActive(isPrivate);
    setExecutionMode(isPrivate ? 'local-only' : 'auto');
    setCloudConsentGranted(isPrivate ? false : explicitCloudConsent);
    navigate('/setup');
  };

  const stepLabels = [
    { num: 1 as const, label: 'Learning Focus' },
    { num: 2 as const, label: 'Study Cadence' },
    { num: 3 as const, label: 'Privacy & Engine' },
    { num: 4 as const, label: 'Review & Launch' },
  ];

  return (
    <div
      style={{ backgroundColor: 'var(--rl-canvas)', color: 'var(--rl-text-primary)' }}
      className="min-h-dvh"
    >
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5">
            <BrandMark size={34} />
            <div>
              <div className="font-display text-sm font-bold">ResilientLearn AI</div>
              <div className="text-[11px]" style={{ color: 'var(--rl-text-muted)' }}>
                Personalized Onboarding (S03)
              </div>
            </div>
          </Link>
          <div className="flex items-center gap-2">
            <ExecutionBadge mode={egressRule === 'airgap' ? 'airgap' : 'on-device'} />
            <ThemeSwitcher variant="compact" />
          </div>
        </header>

        {/* Stepper */}
        <Card padding="md" className="space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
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
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${(step / 4) * 100}%`,
                backgroundColor: 'var(--rl-primary)',
              }}
            />
          </div>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <section className="lg:col-span-8 space-y-5">
            {step === 1 && (
              <Card padding="lg" className="space-y-5">
                <div>
                  <h1 className="font-display text-xl font-bold">Target Learning Goals & Core Disciplines</h1>
                  <p className="text-xs mt-1" style={{ color: 'var(--rl-text-secondary)' }}>
                    Select domains to organize your local subjects and recommended study packs.
                  </p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {DISCIPLINES.map((d) => {
                    const selected = selectedDisciplines.includes(d.id);
                    return (
                      <button
                        key={d.id}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => toggleDiscipline(d.id)}
                        style={{
                          backgroundColor: selected ? 'var(--rl-primary-subtle)' : 'var(--rl-surface-low)',
                          border: `1px solid ${selected ? 'var(--rl-primary)' : 'var(--rl-border-default)'}`,
                        }}
                        className="p-3.5 rounded-[12px] text-left transition-colors cursor-pointer"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold">{d.title}</span>
                          {selected && <Check className="w-3.5 h-3.5" style={{ color: 'var(--rl-primary-subtle-fg)' }} aria-hidden="true" />}
                        </div>
                        <p className="text-[11px] mt-1" style={{ color: 'var(--rl-text-secondary)' }}>
                          {d.desc}
                        </p>
                      </button>
                    );
                  })}
                </div>
                <div className="space-y-2">
                  <div className="text-xs font-semibold">Primary Milestone</div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {[
                      'Technical Interviews',
                      'Research & Deep Derivation',
                      'University Coursework',
                      'Self-Paced Mastery',
                    ].map((m) => (
                      <button
                        key={m}
                        type="button"
                        aria-pressed={milestone === m}
                        onClick={() => setMilestone(m)}
                        style={{
                          backgroundColor: milestone === m ? 'var(--rl-primary-subtle)' : 'var(--rl-surface-low)',
                          border: `1px solid ${milestone === m ? 'var(--rl-primary)' : 'var(--rl-border-default)'}`,
                        }}
                        className="p-3 rounded-[10px] text-left text-xs font-medium cursor-pointer"
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                </div>
              </Card>
            )}

            {step === 2 && (
              <Card padding="lg" className="space-y-5">
                <div>
                  <h1 className="font-display text-xl font-bold">Study Format & Daily Cadence</h1>
                  <p className="text-xs mt-1" style={{ color: 'var(--rl-text-secondary)' }}>
                    Choose your default tutoring paradigm and target daily study budget.
                  </p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {PARADIGMS.map((p) => {
                    const active = paradigm === p.id;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setParadigm(p.id)}
                        style={{
                          backgroundColor: active ? 'var(--rl-primary-subtle)' : 'var(--rl-surface-low)',
                          border: `1px solid ${active ? 'var(--rl-primary)' : 'var(--rl-border-default)'}`,
                        }}
                        className="p-4 rounded-[12px] text-left cursor-pointer"
                      >
                        <div className="text-xs font-semibold">{p.title}</div>
                        <p className="text-[11px] mt-1" style={{ color: 'var(--rl-text-secondary)' }}>
                          {p.desc}
                        </p>
                      </button>
                    );
                  })}
                </div>
                <div className="space-y-2">
                  <div className="text-xs font-semibold">Daily Target Commitment</div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {(
                      [
                        { id: '15', label: '15 min / day', sub: 'Maintenance recall' },
                        { id: '30', label: '30 min / day', sub: 'Balanced (Recommended)' },
                        { id: '60', label: '60+ min / day', sub: 'Deep synthesis sprint' },
                      ] as const
                    ).map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        aria-pressed={cadence === c.id}
                        onClick={() => setCadence(c.id)}
                        style={{
                          backgroundColor: cadence === c.id ? 'var(--rl-primary-subtle)' : 'var(--rl-surface-low)',
                          border: `1px solid ${cadence === c.id ? 'var(--rl-primary)' : 'var(--rl-border-default)'}`,
                        }}
                        className="p-3.5 rounded-[12px] text-center cursor-pointer"
                      >
                        <div className="font-display text-sm font-bold">{c.label}</div>
                        <div className="text-[11px] mt-0.5" style={{ color: 'var(--rl-text-secondary)' }}>
                          {c.sub}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </Card>
            )}

            {step === 3 && (
              <Card padding="lg" className="space-y-5">
                <div>
                  <h1 className="font-display text-xl font-bold">Offline Engine & Privacy Governance</h1>
                  <p className="text-xs mt-1" style={{ color: 'var(--rl-text-secondary)' }}>
                    Define local browser OPFS storage quota targets and outbound cloud policy.
                  </p>
                </div>

                <div
                  style={{ backgroundColor: 'var(--rl-surface-low)', border: '1px solid var(--rl-border-default)' }}
                  className="p-4 rounded-[12px] space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <label htmlFor="quota-range" className="text-xs font-semibold block">
                        Local Cache Size Target
                      </label>
                      <span className="text-[11px]" style={{ color: 'var(--rl-text-secondary)' }}>
                        Allocates browser storage target for quantized weights and vector shards
                      </span>
                    </div>
                    <span
                      style={{ backgroundColor: 'var(--rl-surface)', border: '1px solid var(--rl-border-default)', color: 'var(--rl-on-device-fg)' }}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[8px] font-mono text-xs font-semibold"
                    >
                      <HardDrive className="w-3.5 h-3.5" aria-hidden="true" />
                      {quotaGb.toFixed(1)} GB
                    </span>
                  </div>
                  <input
                    id="quota-range"
                    type="range"
                    min={1.5}
                    max={16}
                    step={0.5}
                    value={quotaGb}
                    onChange={(e) => setQuotaGb(parseFloat(e.target.value))}
                    className="w-full accent-[#635BFF]"
                  />
                  <div className="flex justify-between font-mono text-[10px]" style={{ color: 'var(--rl-text-muted)' }}>
                    <span>1.5 GB (Minimal)</span>
                    <span>4.0 GB (Recommended)</span>
                    <span>8.0 GB</span>
                    <span>16.0 GB</span>
                  </div>
                </div>

                <div className="space-y-2.5">
                  <div className="text-xs font-semibold">AI Egress Policy</div>
                  {[
                    {
                      id: 'airgap' as const,
                      title: 'Strict Application-Level Zero-Egress',
                      desc: 'Block outbound AI network calls in the application layer. Pure on-device / cached study.',
                      badge: 'Local Only',
                    },
                    {
                      id: 'hybrid' as const,
                      title: 'Allow Opt-In Cloud Fallback (Hybrid Mode)',
                      desc: 'Prefer on-device inference and prompt before escalating large synthesis tasks to cloud.',
                      badge: 'Opt-In Hybrid',
                    },
                  ].map((opt) => {
                    const active = egressRule === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => {
                          setEgressRule(opt.id);
                          if (opt.id === 'airgap') {
                            setExplicitCloudConsent(false);
                          }
                        }}
                        style={{
                          backgroundColor: active ? 'var(--rl-on-device-bg)' : 'var(--rl-surface-low)',
                          border: `1px solid ${active ? 'var(--rl-on-device-border)' : 'var(--rl-border-default)'}`,
                        }}
                        className="w-full p-4 rounded-[12px] text-left cursor-pointer space-y-1"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold">{opt.title}</span>
                          <span className="font-mono text-[10px]" style={{ color: 'var(--rl-on-device-fg)' }}>
                            {opt.badge}
                          </span>
                        </div>
                        <p className="text-[11px]" style={{ color: 'var(--rl-text-secondary)' }}>
                          {opt.desc}
                        </p>
                      </button>
                    );
                  })}
                  {egressRule === 'hybrid' && (
                    <label
                      style={{
                        backgroundColor: 'var(--rl-surface-low)',
                        border: '1px solid var(--rl-border-default)',
                      }}
                      className="flex items-start gap-2.5 p-3.5 rounded-[10px] text-[11px] cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={explicitCloudConsent}
                        onChange={(e) => setExplicitCloudConsent(e.target.checked)}
                        className="mt-0.5 accent-[#635BFF]"
                      />
                      <span style={{ color: 'var(--rl-text-secondary)' }}>
                        <strong className="font-semibold" style={{ color: 'var(--rl-text-primary)' }}>
                          Explicit Cloud AI Consent (Optional):
                        </strong>{' '}
                        Authorize transmitting your current prompt, up to 6 recent conversation messages, and up to 4 locally retrieved source excerpts to Google&apos;s Gemini API via Firebase AI Logic when no on-device model is available. You can revoke this anytime.
                      </span>
                    </label>
                  )}
                </div>
              </Card>
            )}

            {step === 4 && (
              <Card padding="lg" className="space-y-5">
                <div>
                  <h1 className="font-display text-xl font-bold">Review & Launch Hardware Check</h1>
                  <p className="text-xs mt-1" style={{ color: 'var(--rl-text-secondary)' }}>
                    Confirm your preferences before probing browser WebGPU and OPFS capabilities in Device Setup (S04).
                  </p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div style={{ backgroundColor: 'var(--rl-surface-low)', border: '1px solid var(--rl-border-default)' }} className="p-3.5 rounded-[12px]">
                    <div className="text-[11px]" style={{ color: 'var(--rl-text-muted)' }}>Selected Domains</div>
                    <div className="font-display text-base font-bold mt-1">{selectedDisciplines.length} Disciplines</div>
                    <div className="text-[11px] mt-0.5" style={{ color: 'var(--rl-primary-subtle-fg)' }}>{milestone}</div>
                  </div>
                  <div style={{ backgroundColor: 'var(--rl-surface-low)', border: '1px solid var(--rl-border-default)' }} className="p-3.5 rounded-[12px]">
                    <div className="text-[11px]" style={{ color: 'var(--rl-text-muted)' }}>Daily Cadence</div>
                    <div className="font-display text-base font-bold mt-1">{cadence} min / day</div>
                    <div className="text-[11px] mt-0.5" style={{ color: 'var(--rl-on-device-fg)' }}>
                      {PARADIGMS.find((p) => p.id === paradigm)?.title}
                    </div>
                  </div>
                  <div style={{ backgroundColor: 'var(--rl-surface-low)', border: '1px solid var(--rl-border-default)' }} className="p-3.5 rounded-[12px]">
                    <div className="text-[11px]" style={{ color: 'var(--rl-text-muted)' }}>Storage Target</div>
                    <div className="font-display text-base font-bold mt-1">{quotaGb.toFixed(1)} GB</div>
                    <div className="text-[11px] mt-0.5" style={{ color: 'var(--rl-cloud-fg)' }}>
                      {egressRule === 'airgap' ? 'Zero-Egress Locked' : 'Hybrid Opt-In'}
                    </div>
                  </div>
                </div>
              </Card>
            )}

            {/* Footer Actions */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                {step > 1 && (
                  <Button
                    variant="secondary"
                    iconLeft={<ArrowLeft className="w-4 h-4" aria-hidden="true" />}
                    onClick={() => setStep((s) => (s > 1 ? ((s - 1) as 1 | 2 | 3 | 4) : s))}
                  >
                    Back
                  </Button>
                )}
                <Button variant="ghost" onClick={() => navigate('/dashboard')}>
                  Skip to Dashboard
                </Button>
              </div>
              {step < 4 ? (
                <Button
                  variant="primary"
                  iconRight={<ArrowRight className="w-4 h-4" aria-hidden="true" />}
                  onClick={() => setStep((s) => ((s + 1) as 1 | 2 | 3 | 4))}
                >
                  Continue
                </Button>
              ) : (
                <Button
                  variant="primary"
                  iconRight={<Sparkles className="w-4 h-4" aria-hidden="true" />}
                  onClick={handleFinish}
                >
                  Run Device Compatibility Check
                </Button>
              )}
            </div>
          </section>

          {/* Right Live Manifest Summary */}
          <aside className="lg:col-span-4 space-y-4">
            <Card padding="md" className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-sm font-semibold">Configuration Draft</h2>
                <span className="font-mono text-[10px]" style={{ color: 'var(--rl-on-device-fg)' }}>
                  LIVE STATE
                </span>
              </div>
              <div className="space-y-2.5 text-xs">
                <div style={{ backgroundColor: 'var(--rl-surface-low)' }} className="p-3 rounded-[10px]">
                  <div className="text-[10px] uppercase tracking-wider mb-1.5" style={{ color: 'var(--rl-text-muted)' }}>
                    Active Disciplines
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedDisciplines.map((id) => (
                      <span
                        key={id}
                        style={{ backgroundColor: 'var(--rl-surface)', border: '1px solid var(--rl-border-default)' }}
                        className="px-2 py-0.5 rounded-[6px] font-mono text-[10px]"
                      >
                        {id.toUpperCase()}
                      </span>
                    ))}
                  </div>
                </div>
                <div style={{ backgroundColor: 'var(--rl-surface-low)' }} className="p-3 rounded-[10px] flex justify-between">
                  <span style={{ color: 'var(--rl-text-secondary)' }}>Daily Goal</span>
                  <span className="font-semibold">{cadence} mins</span>
                </div>
                <div style={{ backgroundColor: 'var(--rl-surface-low)' }} className="p-3 rounded-[10px] flex justify-between">
                  <span style={{ color: 'var(--rl-text-secondary)' }}>Egress Policy</span>
                  <span className="font-semibold" style={{ color: 'var(--rl-on-device-fg)' }}>
                    {egressRule === 'airgap' ? 'Zero-Egress' : 'Hybrid Opt-In'}
                  </span>
                </div>
                <div style={{ backgroundColor: 'var(--rl-surface-low)' }} className="p-3 rounded-[10px] flex justify-between">
                  <span style={{ color: 'var(--rl-text-secondary)' }}>OPFS Allocation</span>
                  <span className="font-mono font-semibold">{quotaGb.toFixed(1)} GB</span>
                </div>
              </div>
              <div className="flex items-start gap-2 text-[11px]" style={{ color: 'var(--rl-text-muted)' }}>
                <Shield className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--rl-on-device-fg)' }} aria-hidden="true" />
                <span>Preferences are local configuration targets for Phase 01 UI preview.</span>
              </div>
            </Card>
          </aside>
        </div>
      </div>
    </div>
  );
}
