import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Cloud,
  Cpu,
  Database,
  FileCode2,
  GraduationCap,
  Layers,
  Lock,
  Plane,
  PlayCircle,
  ShieldCheck,
  Sparkles,
  Terminal,
  Zap,
} from 'lucide-react';
import { BrandMark } from '../../components/ui/BrandMark';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { ExecutionBadge } from '../../components/ui/ExecutionBadge';
import { ThemeSwitcher } from '../../components/ui/ThemeSwitcher';
import { HybridCoreInteractive } from '../../components/shared/HybridCoreInteractive';
import RotatingText from '../../components/animations/RotatingText';
import Magnet from '../../components/animations/Magnet';
import StarBorder from '../../components/animations/StarBorder';
import { useAppState } from '../../context/AppStateContext';

const PREVIEW_DOCS = [
  {
    id: 'doc-1',
    title: 'Silberschatz_OS_Ch8_Deadlocks.pdf',
    meta: '42 Pages • Embedded Locally',
    conceptNode: 'Concept Node #104 • Resource Allocation Graph',
    heading: 'Cycle Detection via Wait-For Dependency Graphs',
    summary:
      'When each resource type has a single instance, a cycle in the Wait-For graph is both necessary and sufficient for deadlock. With multiple instances, topological reduction is required.',
    codeFile: 'topological_cycle.rs',
    code: `pub fn has_deadlock(graph: &DependencyGraph) -> bool {
    // In-degree analysis executed inside local sandbox
    let mut visited = HashSet::new();
    let mut stack = HashSet::new();
    graph.nodes.iter().any(|&n| dfs(n, &mut visited, &mut stack))
}`,
    citations: ['Silberschatz §8.5 • p.324', 'Lec14_Notes.ocr [line 88]'],
  },
  {
    id: 'doc-2',
    title: 'Vaswani_Attention_All_You_Need.pdf',
    meta: '12 Pages • Active Context Root',
    conceptNode: 'Concept Node #208 • Scaled Dot-Product Attention',
    heading: 'Variance Stabilization via 1 / √d_k Scaling',
    summary:
      'Scaling query-key dot products by 1 / √d_k keeps logit variance at 1 when vector components are independent unit-variance variables, preventing softmax gradient saturation.',
    codeFile: 'scaled_attention.py',
    code: `def scaled_dot_product(q, k, v):
    d_k = q.shape[-1]
    scores = (q @ k.transpose(-2, -1)) / math.sqrt(d_k)
    return softmax(scores, dim=-1) @ v`,
    citations: ['Vaswani et al. §3.2 • p.3', 'CS224N Lec05 [Eq. 1]'],
  },
  {
    id: 'doc-3',
    title: 'MIT_6.824_Raft_Consensus.md',
    meta: '18 Chunks • Verified Hash',
    conceptNode: 'Concept Node #312 • Linearizable Quorum Reads',
    heading: 'Split-Brain Prevention with ReadIndex & Majority Leases',
    summary:
      'Before serving a linearizable read, a Raft leader records commitIndex as readIndex and verifies leadership via majority heartbeat quorum without appending disk log entries.',
    codeFile: 'raft_read_index.go',
    code: `func (rf *Raft) ConfirmReadQuorum(term int) bool {
    // Majority heartbeat round prevents stale leader reads
    acks := rf.broadcastHeartbeat(term)
    return acks >= (len(rf.peers)/2 + 1)
}`,
    citations: ['Ongaro & Ousterhout §6.4', 'MIT 6.824 Lec06 [28:14]'],
  },
];

export function S01LandingPage() {
  const navigate = useNavigate();
  const { reducedMotion } = useAppState();
  const [activeDocId, setActiveDocId] = useState('doc-1');
  const [privacyToggles, setPrivacyToggles] = useState({
    localEmbeddings: true,
    cloudOptIn: false,
    zeroTelemetry: true,
  });

  const activeDoc = PREVIEW_DOCS.find((d) => d.id === activeDocId) ?? PREVIEW_DOCS[0];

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
        className="sticky top-0 z-40 h-16 backdrop-blur-xl"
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
              Workspace Preview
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
              {reducedMotion ? (
                <span style={{ color: 'var(--rl-primary-subtle-fg)' }}>Learn Smarter. Study Offline.</span>
              ) : (
                <RotatingText
                  texts={['Learn Smarter.', 'Study Offline.', 'Master Concepts.', 'Build Knowledge.']}
                  rotationInterval={2400}
                  mainClassName="px-2.5 py-0.5 rounded-[8px] font-display"
                  style={{
                    backgroundColor: 'var(--rl-primary-subtle)',
                    color: 'var(--rl-primary-subtle-fg)',
                  }}
                />
              )}
            </div>

            <p
              className="mt-4 text-base sm:text-lg max-w-2xl leading-relaxed"
              style={{ color: 'var(--rl-text-secondary)' }}
            >
              Local-first adaptive learning combining browser storage, on-device capabilities, and opt-in cloud synthesis.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Magnet disabled={reducedMotion} magnetStrength={4}>
                <StarBorder as="div" color="var(--rl-primary)" className="rounded-[10px]">
                  <Button
                    variant="primary"
                    size="lg"
                    onClick={() => navigate('/auth')}
                    iconRight={<ArrowRight className="w-4 h-4" aria-hidden="true" />}
                  >
                    Start Learning
                  </Button>
                </StarBorder>
              </Magnet>
              <Button
                variant="secondary"
                size="lg"
                onClick={() => {
                  const el = document.getElementById('demo-preview');
                  el?.scrollIntoView({ behavior: 'smooth' });
                }}
                iconLeft={<PlayCircle className="w-4 h-4" style={{ color: 'var(--rl-on-device-fg)' }} aria-hidden="true" />}
              >
                Explore Workspace Preview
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

        {/* Interactive 3-Pane Workspace Preview */}
        <section id="demo-preview" className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 pb-16">
          <div
            style={{
              backgroundColor: 'var(--rl-surface-lowest)',
              border: '1px solid var(--rl-border-strong)',
              boxShadow: 'var(--rl-shadow-lg)',
            }}
            className="rounded-[20px] p-2.5 sm:p-3"
          >
            {/* Window Header */}
            <div
              style={{
                backgroundColor: 'var(--rl-surface-low)',
                border: '1px solid var(--rl-border-default)',
              }}
              className="rounded-[12px] px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="flex items-center gap-1.5" aria-hidden="true">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: 'var(--rl-error-brand)' }} />
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: 'var(--rl-warning-brand)' }} />
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: 'var(--rl-on-device-brand)' }} />
                </div>
                <div
                  style={{
                    backgroundColor: 'var(--rl-surface)',
                    border: '1px solid var(--rl-border-default)',
                    color: 'var(--rl-text-secondary)',
                  }}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[7px] font-mono text-[11px] truncate"
                >
                  <Terminal className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--rl-primary-subtle-fg)' }} aria-hidden="true" />
                  <span className="truncate">workspace://resilient-study-session.rl</span>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <ExecutionBadge mode="airgap" label="Illustrative Workspace Preview" />
                <span
                  style={{
                    backgroundColor: 'var(--rl-surface)',
                    border: '1px solid var(--rl-border-default)',
                    color: 'var(--rl-text-secondary)',
                  }}
                  className="font-mono text-[11px] px-2.5 py-1 rounded-[7px]"
                >
                  Interactive Sample
                </span>
              </div>
            </div>

            {/* 3-Pane Canvas */}
            <div className="mt-2.5 grid grid-cols-1 lg:grid-cols-12 gap-2.5">
              {/* Left Pane: Indexed Documents */}
              <div
                style={{
                  backgroundColor: 'var(--rl-surface-low)',
                  border: '1px solid var(--rl-border-default)',
                }}
                className="lg:col-span-3 rounded-[14px] p-4 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--rl-text-muted)' }}>
                      Indexed Sources
                    </span>
                    <span className="font-mono text-[10px]" style={{ color: 'var(--rl-text-muted)' }}>
                      3 Sample Docs
                    </span>
                  </div>
                  <div className="space-y-1.5">
                    {PREVIEW_DOCS.map((doc) => {
                      const active = doc.id === activeDoc.id;
                      return (
                        <button
                          key={doc.id}
                          type="button"
                          onClick={() => setActiveDocId(doc.id)}
                          style={{
                            backgroundColor: active ? 'var(--rl-surface-elevated)' : 'var(--rl-surface)',
                            border: `1px solid ${active ? 'var(--rl-primary)' : 'var(--rl-border-default)'}`,
                          }}
                          className="w-full text-left p-2.5 rounded-[10px] flex items-start gap-2.5 transition-colors cursor-pointer"
                        >
                          <BookOpen
                            className="w-4 h-4 shrink-0 mt-0.5"
                            style={{ color: active ? 'var(--rl-on-device-fg)' : 'var(--rl-primary-subtle-fg)' }}
                            aria-hidden="true"
                          />
                          <div className="min-w-0">
                            <div className="text-xs font-semibold truncate" style={{ color: 'var(--rl-text-primary)' }}>
                              {doc.title}
                            </div>
                            <div className="text-[11px]" style={{ color: active ? 'var(--rl-on-device-fg)' : 'var(--rl-text-muted)' }}>
                              {doc.meta}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div
                  style={{
                    backgroundColor: 'var(--rl-surface)',
                    border: '1px solid var(--rl-border-default)',
                  }}
                  className="rounded-[10px] p-3 space-y-2"
                >
                  <div className="flex items-center justify-between text-[11px]">
                    <span style={{ color: 'var(--rl-text-secondary)' }}>Memory Retention Curve</span>
                    <span className="font-mono font-semibold" style={{ color: 'var(--rl-on-device-fg)' }}>
                      FSRS-4.5
                    </span>
                  </div>
                  <svg className="w-full h-10" viewBox="0 0 200 40" fill="none" aria-hidden="true">
                    <path
                      d="M4,10 Q55,26 105,15 T196,28"
                      stroke="var(--rl-on-device-brand)"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                    />
                    <circle cx="196" cy="28" r="3.5" fill="var(--rl-on-device-brand)" />
                  </svg>
                  <div className="flex justify-between font-mono text-[10px]" style={{ color: 'var(--rl-text-muted)' }}>
                    <span>Day 1</span>
                    <span>Review Scheduled</span>
                  </div>
                </div>
              </div>

              {/* Middle Pane: Concept & Code Verification */}
              <div
                style={{
                  backgroundColor: 'var(--rl-surface)',
                  border: '1px solid var(--rl-border-default)',
                }}
                className="lg:col-span-5 rounded-[14px] p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="font-mono text-[11px] font-semibold" style={{ color: 'var(--rl-primary-subtle-fg)' }}>
                      {activeDoc.conceptNode}
                    </span>
                    <ExecutionBadge mode="on-device" label="Strict Citations" />
                  </div>
                  <h2 className="font-display text-lg font-semibold leading-snug">{activeDoc.heading}</h2>
                  <p className="text-xs sm:text-[13px] leading-relaxed" style={{ color: 'var(--rl-text-secondary)' }}>
                    {activeDoc.summary}
                  </p>

                  <div
                    style={{
                      backgroundColor: 'var(--rl-surface-lowest)',
                      border: '1px solid var(--rl-border-default)',
                    }}
                    className="rounded-[10px] p-3.5"
                  >
                    <div className="flex items-center justify-between mb-2 text-[11px]">
                      <span className="font-mono flex items-center gap-1.5" style={{ color: 'var(--rl-cloud-fg)' }}>
                        <FileCode2 className="w-3.5 h-3.5" aria-hidden="true" />
                        {activeDoc.codeFile}
                      </span>
                      <span className="font-mono" style={{ color: 'var(--rl-on-device-fg)' }}>
                        Reference Snippet
                      </span>
                    </div>
                    <pre className="m-0 overflow-x-auto font-mono text-[11px] leading-relaxed" style={{ color: 'var(--rl-text-primary)' }}>
                      <code>{activeDoc.code}</code>
                    </pre>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px]" style={{ color: 'var(--rl-text-muted)' }}>
                      Citations:
                    </span>
                    {activeDoc.citations.map((c) => (
                      <span
                        key={c}
                        style={{
                          backgroundColor: 'var(--rl-primary-subtle)',
                          color: 'var(--rl-primary-subtle-fg)',
                        }}
                        className="font-mono text-[11px] px-2 py-0.5 rounded-[6px]"
                      >
                        {c}
                      </span>
                    ))}
                  </div>
                </div>

                <div
                  style={{
                    backgroundColor: 'var(--rl-surface-low)',
                    border: '1px solid var(--rl-border-default)',
                  }}
                  className="rounded-[10px] p-3 flex items-center justify-between gap-3"
                >
                  <div>
                    <div className="text-xs font-semibold">Interactive Study Workspace</div>
                    <div className="text-[11px]" style={{ color: 'var(--rl-text-secondary)' }}>
                      Explore full Socratic Tutor & Quiz modules
                    </div>
                  </div>
                  <Button variant="primary" size="sm" onClick={() => navigate('/tutor')}>
                    Open Tutor
                  </Button>
                </div>
              </div>

              {/* Right Pane: Socratic Dialogue Preview */}
              <div
                style={{
                  backgroundColor: 'var(--rl-surface-low)',
                  border: '1px solid var(--rl-border-default)',
                }}
                className="lg:col-span-4 rounded-[14px] p-4 flex flex-col justify-between gap-3"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-display text-sm font-semibold">Socratic Tutor</span>
                    <ExecutionBadge mode="on-device" label="On-Device Edge" />
                  </div>

                  <div className="space-y-2.5 text-xs">
                    <div
                      style={{
                        backgroundColor: 'var(--rl-surface)',
                        border: '1px solid var(--rl-border-default)',
                      }}
                      className="rounded-[10px] p-3 space-y-1"
                    >
                      <div className="font-mono text-[10px] font-semibold" style={{ color: 'var(--rl-on-device-fg)' }}>
                        Socratic Inquisitor
                      </div>
                      <p style={{ color: 'var(--rl-text-primary)' }}>
                        Look at the active source excerpt. Which condition fails first if multiple instances exist without preemption?
                      </p>
                    </div>
                    <div
                      style={{
                        backgroundColor: 'var(--rl-primary-subtle)',
                        border: '1px solid var(--rl-primary-border)',
                      }}
                      className="rounded-[10px] p-3 ml-6"
                    >
                      <p style={{ color: 'var(--rl-text-primary)' }}>
                        A cycle becomes necessary rather than sufficient unless topological reduction confirms zero unblocked sinks.
                      </p>
                    </div>
                    <div
                      style={{
                        backgroundColor: 'var(--rl-surface)',
                        border: '1px solid var(--rl-border-default)',
                      }}
                      className="rounded-[10px] p-3 space-y-1"
                    >
                      <div className="flex items-center justify-between font-mono text-[10px]">
                        <span style={{ color: 'var(--rl-on-device-fg)' }}>Grounded Verification</span>
                        <span style={{ color: 'var(--rl-on-device-fg)' }}>✓ Source Anchored</span>
                      </div>
                      <p style={{ color: 'var(--rl-text-secondary)' }}>
                        Correct reasoning. Next step: verify how this maps to Banker’s safety sequence.
                      </p>
                    </div>
                  </div>
                </div>

                <Button
                  variant="secondary"
                  size="sm"
                  className="w-full"
                  onClick={() => navigate('/tutor')}
                  iconRight={<ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />}
                >
                  Try Interactive Tutor Studio
                </Button>
              </div>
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
                cta: 'Explore Subject Workspace',
                to: '/subjects/cs-408',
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
