import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Cloud,
  Cpu,
  Database,
  GraduationCap,
  Layers,
  Lock,
  Plane,
  PlayCircle,
  ShieldCheck,
  Sparkles,
  Zap,
} from 'lucide-react';
import { BrandMark } from '../../components/ui/BrandMark';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { ExecutionBadge } from '../../components/ui/ExecutionBadge';
import { ThemeSwitcher } from '../../components/ui/ThemeSwitcher';
import { HybridCoreInteractive } from '../../components/shared/HybridCoreInteractive';
import { useAppState } from '../../context/AppStateContext';

export function S01LandingPage() {
  const navigate = useNavigate();
  const { reducedMotion } = useAppState();
  const [privacyToggles, setPrivacyToggles] = useState({
    localEmbeddings: true,
    cloudOptIn: false,
    zeroTelemetry: true,
  });

  return (
    <div
      style={{ backgroundColor: 'var(--rl-canvas)', color: 'var(--rl-text-primary)' }}
      className="min-h-dvh flex flex-col overflow-x-hidden"
    >
      {/* Top Navigation */}
      <header
        style={{
          backgroundColor: 'var(--rl-overlay-surface)',
          borderBottom: '1px solid var(--rl-border-default)',
        }}
        className="sticky top-0 z-40 h-16 backdrop-blur-xl backdrop-saturate-150"
      >
        <div className="max-w-[1320px] mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link to="/" className="flex items-center gap-2.5">
              <BrandMark size={32} />
              <span className="font-display text-base font-bold tracking-tight">
                ResilientLearn <span style={{ color: 'var(--rl-primary)' }}>AI</span>
              </span>
            </Link>
            <div className="hidden lg:inline-flex">
              <ExecutionBadge mode="on-device" label="Local-First Architecture" />
            </div>
          </div>

          <nav aria-label="Landing navigation" className="hidden md:flex items-center gap-6 text-[13px] font-medium">
            <a href="#demo-preview" className="hover:text-[var(--rl-primary-subtle-fg)] transition-colors" style={{ color: 'var(--rl-text-secondary)' }}>
              How It Works
            </a>
            <a href="#hybrid-architecture" className="hover:text-[var(--rl-primary-subtle-fg)] transition-colors" style={{ color: 'var(--rl-text-secondary)' }}>
              Hybrid Architecture
            </a>
            <Link to="/setup" className="hover:text-[var(--rl-primary-subtle-fg)] transition-colors" style={{ color: 'var(--rl-text-secondary)' }}>
              Device Readiness
            </Link>
            <Link to="/dashboard" className="hover:text-[var(--rl-primary-subtle-fg)] transition-colors" style={{ color: 'var(--rl-text-secondary)' }}>
              App Shell
            </Link>
          </nav>

          <div className="flex items-center gap-2.5">
            <ThemeSwitcher variant="compact" />
            <Button variant="ghost" size="sm" onClick={() => navigate('/auth')}>
              Sign In
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => navigate('/dashboard')}
              iconRight={<ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />}
            >
              Launch App
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-36 left-1/2 -translate-x-1/2 w-[820px] h-[420px] rounded-full blur-[140px] opacity-25"
            style={{ backgroundColor: 'var(--rl-primary)' }}
          />
          <div className="relative max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8 pt-12 sm:pt-16 pb-10 text-center flex flex-col items-center">
            <div
              style={{
                backgroundColor: 'var(--rl-surface)',
                border: '1px solid var(--rl-border-strong)',
              }}
              className="inline-flex flex-wrap items-center justify-center gap-2 px-3.5 py-1.5 rounded-full text-xs mb-6"
            >
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: 'var(--rl-on-device-brand)' }} />
              <span className="font-mono font-semibold" style={{ color: 'var(--rl-on-device-fg)' }}>
                OFFLINE-FIRST COGNITIVE OS
              </span>
              <span style={{ color: 'var(--rl-border-strong)' }}>•</span>
              <span style={{ color: 'var(--rl-text-secondary)' }}>Intelligence without interruption</span>
            </div>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-[54px] font-bold tracking-tight leading-[1.1] max-w-4xl">
              Learn without cloud dependency.{' '}
              <span style={{ color: 'var(--rl-primary-subtle-fg)' }}>Reason anywhere.</span>
            </h1>

            <div className="mt-4 flex items-center justify-center gap-2 text-sm font-semibold min-h-[28px]">
              <span style={{ color: 'var(--rl-text-muted)' }}>Built to</span>
              <span
                className="px-2.5 py-0.5 rounded-[8px] font-display"
                style={{
                  backgroundColor: 'var(--rl-primary-subtle)',
                  color: 'var(--rl-primary-subtle-fg)',
                }}
              >
                Learn Smarter. Study Offline. Master Concepts.
              </span>
            </div>

            <p
              className="mt-4 text-base sm:text-lg max-w-2xl leading-relaxed"
              style={{ color: 'var(--rl-text-secondary)' }}
            >
              Local-first adaptive learning combining browser storage, on-device capabilities, and opt-in cloud synthesis.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Button
                variant="primary"
                size="lg"
                onClick={() => navigate('/auth')}
                iconRight={<ArrowRight className="w-4 h-4" aria-hidden="true" />}
              >
                Start Learning
              </Button>
              <Button
                variant="secondary"
                size="lg"
                onClick={() => {
                  const el = document.getElementById('demo-preview');
                  el?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
                }}
                iconLeft={<PlayCircle className="w-4 h-4" style={{ color: 'var(--rl-on-device-fg)' }} aria-hidden="true" />}
              >
                Explore How It Works
              </Button>
            </div>

            <div
              className="mt-7 flex flex-wrap items-center justify-center gap-x-8 gap-y-2 text-xs font-medium"
              style={{ color: 'var(--rl-text-secondary)' }}
            >
              <span className="inline-flex items-center gap-1.5">
                <Cpu className="w-4 h-4" style={{ color: 'var(--rl-on-device-fg)' }} aria-hidden="true" />
                WebGPU Capability Probing
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Lock className="w-4 h-4" style={{ color: 'var(--rl-primary-subtle-fg)' }} aria-hidden="true" />
                Zero-Egress Application Fence
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Database className="w-4 h-4" style={{ color: 'var(--rl-cloud-fg)' }} aria-hidden="true" />
                OPFS & Local Vector Store Target
              </span>
            </div>
          </div>
        </section>

        {/* Interactive Hybrid Intelligence Core Simulation */}
        <section className="max-w-[1100px] mx-auto px-4 sm:px-6 lg:px-8 pb-12">
          <HybridCoreInteractive />
        </section>

        {/* Non-Interactive Product Workflow Overview */}
        <section id="demo-preview" className="max-w-[1100px] mx-auto px-4 sm:px-6 lg:px-8 pb-16">
          <div className="space-y-6">
            <div className="text-center space-y-2 max-w-2xl mx-auto">
              <ExecutionBadge mode="on-device" label="Empty-Start Private Workspace" />
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
                Your materials, your pace — zero prefilled sample clutter
              </h2>
              <p className="text-sm" style={{ color: 'var(--rl-text-secondary)' }}>
                Every new account and guest workspace begins genuinely empty. Import your own notes or PDFs to unlock grounded summaries, flashcards, and quizzes.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card padding="lg" className="space-y-2.5">
                <div className="font-mono text-[11px] font-semibold" style={{ color: 'var(--rl-primary-subtle-fg)' }}>
                  01 • IMPORT LOCALLY
                </div>
                <h3 className="font-display text-base font-semibold">Add PDFs, Markdown, or Notes</h3>
                <p className="text-xs leading-relaxed" style={{ color: 'var(--rl-text-secondary)' }}>
                  Files are parsed and indexed locally in your browser with BM25 lexical search so citations always trace back to your own uploaded text.
                </p>
              </Card>

              <Card padding="lg" className="space-y-2.5">
                <div className="font-mono text-[11px] font-semibold" style={{ color: 'var(--rl-on-device-fg)' }}>
                  02 • PRACTICE & RETAIN
                </div>
                <h3 className="font-display text-base font-semibold">Socratic Tutor, Quizzes & FSRS</h3>
                <p className="text-xs leading-relaxed" style={{ color: 'var(--rl-text-secondary)' }}>
                  Generate source-grounded quizzes and FSRS-4.5 flashcards from your library. Mastery scores and schedules update strictly from your real attempts.
                </p>
              </Card>

              <Card padding="lg" className="space-y-2.5">
                <div className="font-mono text-[11px] font-semibold" style={{ color: 'var(--rl-cloud-fg)' }}>
                  03 • ISOLATED BY ACCOUNT
                </div>
                <h3 className="font-display text-base font-semibold">Strict Account & Guest Separation</h3>
                <p className="text-xs leading-relaxed" style={{ color: 'var(--rl-text-secondary)' }}>
                  Signed-in Firebase accounts are scoped by user ID, while Guest mode stays isolated in local browser storage. Cloud AI runs only with your explicit opt-in.
                </p>
              </Card>
            </div>
          </div>
        </section>

        {/* Hybrid Intelligence Architecture */}
        <section
          id="hybrid-architecture"
          style={{
            backgroundColor: 'var(--rl-surface-low)',
            borderTop: '1px solid var(--rl-border-default)',
            borderBottom: '1px solid var(--rl-border-default)',
          }}
          className="py-16"
        >
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
            <div className="text-center max-w-2xl mx-auto space-y-2">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-widest" style={{ color: 'var(--rl-primary-subtle-fg)' }}>
                System Architecture
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
                Dual-Plane Hybrid Intelligence
              </h2>
              <p className="text-sm" style={{ color: 'var(--rl-text-secondary)' }}>
                Unlike ordinary cloud-only AI tools that lock out offline learners, ResilientLearn AI separates private on-device study from explicit opt-in cloud synthesis.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card accent="on-device" padding="lg" className="flex flex-col justify-between gap-5">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div
                      style={{ backgroundColor: 'var(--rl-on-device-bg)', color: 'var(--rl-on-device-fg)' }}
                      className="w-10 h-10 rounded-[10px] flex items-center justify-center"
                    >
                      <Zap className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <ExecutionBadge mode="on-device" label="Plane A • Autonomous Local" />
                  </div>
                  <h3 className="font-display text-xl font-semibold">On-Device Inference & Storage</h3>
                  <p className="text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--rl-text-secondary)' }}>
                    Designed to store documents in browser OPFS and execute compact quantized models over WebGPU without requiring persistent network connectivity.
                  </p>
                  <ul className="space-y-2.5 text-xs sm:text-[13px] list-none p-0 m-0">
                    <li className="flex items-start gap-2">
                      <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--rl-on-device-fg)' }} aria-hidden="true" />
                      <span>Zero outbound study telemetry when Zero-Egress mode is locked.</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Layers className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--rl-on-device-fg)' }} aria-hidden="true" />
                      <span>FSRS-4.5 spaced repetition, flashcard review, and cached reading work offline.</span>
                    </li>
                  </ul>
                </div>
                <div
                  style={{ backgroundColor: 'var(--rl-surface-low)', border: '1px solid var(--rl-border-default)' }}
                  className="rounded-[10px] p-3 flex items-center justify-between text-xs"
                >
                  <span style={{ color: 'var(--rl-text-muted)' }}>Target Workloads</span>
                  <span className="font-mono font-semibold" style={{ color: 'var(--rl-on-device-fg)' }}>
                    Active Recall • Grounded Q&A
                  </span>
                </div>
              </Card>

              <Card accent="cloud" padding="lg" className="flex flex-col justify-between gap-5">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div
                      style={{ backgroundColor: 'var(--rl-cloud-bg)', color: 'var(--rl-cloud-fg)' }}
                      className="w-10 h-10 rounded-[10px] flex items-center justify-center"
                    >
                      <Cloud className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <ExecutionBadge mode="cloud" label="Plane B • Opt-In Cloud" />
                  </div>
                  <h3 className="font-display text-xl font-semibold">Cloud Neural Synthesis (Opt-In)</h3>
                  <p className="text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--rl-text-secondary)' }}>
                    When online and explicitly authorized, heavy multi-document synthesis and deep verification tasks can escalate to frontier cloud endpoints.
                  </p>
                  <ul className="space-y-2.5 text-xs sm:text-[13px] list-none p-0 m-0">
                    <li className="flex items-start gap-2">
                      <Sparkles className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--rl-cloud-fg)' }} aria-hidden="true" />
                      <span>Multi-source cross-corpus mapping across large reading lists.</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Lock className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--rl-cloud-fg)' }} aria-hidden="true" />
                      <span>Explicit user consent gates and observable execution ledger (S17).</span>
                    </li>
                  </ul>
                </div>
                <div
                  style={{ backgroundColor: 'var(--rl-surface-low)', border: '1px solid var(--rl-border-default)' }}
                  className="rounded-[10px] p-3 flex items-center justify-between text-xs"
                >
                  <span style={{ color: 'var(--rl-text-muted)' }}>Target Workloads</span>
                  <span className="font-mono font-semibold" style={{ color: 'var(--rl-cloud-fg)' }}>
                    Corpus Synthesis • Deep Proofs
                  </span>
                </div>
              </Card>
            </div>
          </div>
        </section>

        {/* Disciplines & Privacy Controls */}
        <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-16">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              {
                icon: <GraduationCap className="w-5 h-5" style={{ color: 'var(--rl-primary-subtle-fg)' }} aria-hidden="true" />,
                title: 'University & Technical Study',
                desc: 'Turn textbooks, lecture notes, and problem sets into citation-grounded Socratic notebooks.',
                cta: 'Open Study Library',
                to: '/library',
              },
              {
                icon: <Layers className="w-5 h-5" style={{ color: 'var(--rl-on-device-fg)' }} aria-hidden="true" />,
                title: 'Active Recall & Assessments',
                desc: 'Calibrate retention with FSRS-4.5 flashcards, misconception diagnostics, and keyboard-driven quizzes.',
                cta: 'Open Flashcard Studio',
                to: '/flashcards',
              },
              {
                icon: <Plane className="w-5 h-5" style={{ color: 'var(--rl-cloud-fg)' }} aria-hidden="true" />,
                title: 'Offline-Ready Field Sessions',
                desc: 'Keep studying cached documents, flashcards, and local notes even without reliable internet access.',
                cta: 'Inspect Offline Center',
                to: '/offline',
              },
            ].map((item) => (
              <Card key={item.title} interactive className="flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <div
                    style={{ backgroundColor: 'var(--rl-surface-low)', border: '1px solid var(--rl-border-default)' }}
                    className="w-10 h-10 rounded-[10px] flex items-center justify-center"
                  >
                    {item.icon}
                  </div>
                  <h3 className="font-display text-base font-semibold">{item.title}</h3>
                  <p className="text-xs leading-relaxed" style={{ color: 'var(--rl-text-secondary)' }}>
                    {item.desc}
                  </p>
                </div>
                <Link
                  to={item.to}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold hover:underline"
                  style={{ color: 'var(--rl-primary-subtle-fg)' }}
                >
                  <span>{item.cta}</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
              </Card>
            ))}
          </div>

          {/* Privacy Governance Preview */}
          <Card padding="lg" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <ExecutionBadge mode="airgap" label="Application-Level Zero-Egress Controls" />
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
                Your cognitive workspace stays under your policy.
              </h2>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--rl-text-secondary)' }}>
                Preview how ResilientLearn AI structures local storage, explicit cloud opt-in gates, and telemetry controls before any external request is permitted.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div
                  style={{ backgroundColor: 'var(--rl-surface-low)', border: '1px solid var(--rl-border-default)' }}
                  className="p-3.5 rounded-[12px]"
                >
                  <div className="text-xs font-semibold">Honest Capability Checks</div>
                  <p className="text-xs mt-1" style={{ color: 'var(--rl-text-secondary)' }}>
                    Independent verification for OPFS storage, WebGPU adapter, and local runtime status.
                  </p>
                </div>
                <div
                  style={{ backgroundColor: 'var(--rl-surface-low)', border: '1px solid var(--rl-border-default)' }}
                  className="p-3.5 rounded-[12px]"
                >
                  <div className="text-xs font-semibold">Explicit Consent Gates</div>
                  <p className="text-xs mt-1" style={{ color: 'var(--rl-text-secondary)' }}>
                    Cloud escalation stays disabled until explicitly authorized by the learner.
                  </p>
                </div>
              </div>
            </div>

            <div
              style={{
                backgroundColor: 'var(--rl-surface-low)',
                border: '1px solid var(--rl-border-strong)',
              }}
              className="lg:col-span-5 rounded-[14px] p-4 space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="font-display text-sm font-semibold">Privacy Policy Preview</span>
                <span className="font-mono text-[10px]" style={{ color: 'var(--rl-on-device-fg)' }}>
                  Interactive
                </span>
              </div>

              {[
                {
                  key: 'localEmbeddings' as const,
                  title: 'Keep Vector Index Local',
                  desc: 'Restrict document chunks to browser OPFS storage',
                },
                {
                  key: 'cloudOptIn' as const,
                  title: 'Allow Opt-In Cloud Synthesis',
                  desc: 'Prompt before dispatching complex cross-doc queries',
                },
                {
                  key: 'zeroTelemetry' as const,
                  title: 'Zero Telemetry Mode',
                  desc: 'Disable optional diagnostic benchmark uploads',
                },
              ].map((row) => {
                const checked = privacyToggles[row.key];
                return (
                  <button
                    key={row.key}
                    type="button"
                    role="switch"
                    aria-checked={checked}
                    onClick={() =>
                      setPrivacyToggles((prev) => ({ ...prev, [row.key]: !prev[row.key] }))
                    }
                    style={{
                      backgroundColor: 'var(--rl-surface)',
                      border: '1px solid var(--rl-border-default)',
                    }}
                    className="w-full p-3 rounded-[10px] flex items-center justify-between gap-3 text-left cursor-pointer"
                  >
                    <div>
                      <div className="text-xs font-semibold">{row.title}</div>
                      <div className="text-[11px]" style={{ color: 'var(--rl-text-secondary)' }}>
                        {row.desc}
                      </div>
                    </div>
                    <span
                      style={{
                        backgroundColor: checked
                          ? 'var(--rl-on-device-brand)'
                          : 'var(--rl-surface-bright)',
                      }}
                      className="w-10 h-5 rounded-full p-0.5 flex items-center transition-colors shrink-0"
                    >
                      <span
                        className={`w-4 h-4 rounded-full bg-white transition-transform ${
                          checked ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </span>
                  </button>
                );
              })}
            </div>
          </Card>

          {/* Final CTA */}
          <div className="text-center max-w-xl mx-auto space-y-4 py-4">
            <div className="flex justify-center">
              <BrandMark size={52} />
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
              Explore the complete ResilientLearn AI workspace.
            </h2>
            <p className="text-sm" style={{ color: 'var(--rl-text-secondary)' }}>
              Inspect all 30 screens across Dark Slate and Clean Alabaster with preserved navigation, keyboard shortcuts, and accessible components.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Button
                variant="primary"
                size="lg"
                onClick={() => navigate('/dashboard')}
                iconRight={<ArrowRight className="w-4 h-4" aria-hidden="true" />}
              >
                Open Student Dashboard
              </Button>
              <Button variant="secondary" size="lg" onClick={() => navigate('/setup')}>
                Run Device Capability Probe
              </Button>
            </div>
          </div>
        </section>
      </main>

      {/* Single Cohesive Footer */}
      <footer
        style={{
          backgroundColor: 'var(--rl-surface-lowest)',
          borderTop: '1px solid var(--rl-border-default)',
        }}
      >
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col md:flex-row items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-2.5">
            <BrandMark size={24} />
            <span className="font-display font-semibold">ResilientLearn AI</span>
            <span style={{ color: 'var(--rl-text-muted)' }}>• Intelligence without interruption</span>
          </div>
          <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-5" style={{ color: 'var(--rl-text-secondary)' }}>
            <Link to="/dashboard" className="hover:underline">Dashboard</Link>
            <Link to="/setup" className="hover:underline">Device Setup</Link>
            <Link to="/observability" className="hover:underline">Transparency</Link>
            <Link to="/settings" className="hover:underline">Privacy</Link>
          </nav>
          <span className="font-mono text-[11px]" style={{ color: 'var(--rl-text-muted)' }}>
            Phase 01 UI Foundation
          </span>
        </div>
      </footer>
    </div>
  );
}
