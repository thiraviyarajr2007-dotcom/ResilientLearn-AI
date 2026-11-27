import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Cloud,
  Cpu,
  Download,
  HardDrive,
  RefreshCw,
  ShieldAlert,
  Trash2,
} from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { DiagnosticTerminal, type DiagnosticLine } from '../../components/ui/DiagnosticTerminal';
import { ExecutionBadge } from '../../components/ui/ExecutionBadge';
import { useAppState } from '../../context/AppStateContext';

interface BrowserProbe {
  webgpuSupported: boolean;
  opfsSupported: boolean;
  wasmSupported: boolean;
  storageEstimateGb: string;
}

const SEVEN_HARDWARE_STATES = [
  {
    code: 'STATE 01',
    title: 'Checking Compatibility',
    badge: 'Probing',
    tone: 'primary' as const,
    desc: 'Auditing navigator.gpu adapter, WebAssembly SIMD, and OPFS storage permissions.',
  },
  {
    code: 'STATE 02',
    title: 'On-Device AI Available',
    badge: 'Optimal',
    tone: 'on-device' as const,
    desc: 'Local WebGPU + OPFS verified. Zero-egress execution ready once model weights are cached.',
  },
  {
    code: 'STATE 03',
    title: 'Model Download Required',
    badge: 'Action Needed',
    tone: 'cloud' as const,
    desc: 'Browser supports WebGPU, but quantized local SLM shards have not yet been downloaded.',
  },
  {
    code: 'STATE 04',
    title: 'Download in Progress',
    badge: 'Streaming',
    tone: 'on-device' as const,
    desc: 'Partitioned model weights streaming into OPFS with SHA-256 verification.',
  },
  {
    code: 'STATE 05',
    title: 'Unsupported Device',
    badge: 'No WebGPU',
    tone: 'error' as const,
    desc: 'Browser lacks WebGPU compute shaders or sufficient memory for local SLM weights.',
  },
  {
    code: 'STATE 06',
    title: 'Cloud-Only Operation',
    badge: 'Cloud Opt-In',
    tone: 'cloud' as const,
    desc: 'Inference routed to remote AI endpoints with explicit learner consent.',
  },
  {
    code: 'STATE 07',
    title: 'Limited Offline Access',
    badge: 'Grace Mode',
    tone: 'warning' as const,
    desc: 'Cached notes, PDFs, and flashcards remain readable offline; new AI synthesis requires cloud.',
  },
];

export function S04DeviceSetupPage() {
  const navigate = useNavigate();
  const { executionMode, setExecutionMode, pushToast } = useAppState();
  const [probing, setProbing] = useState(false);
  const [probe, setProbe] = useState<BrowserProbe>({
    webgpuSupported: false,
    opfsSupported: false,
    wasmSupported: typeof WebAssembly !== 'undefined',
    storageEstimateGb: 'Checking...',
  });
  const probeTimerRef = useRef<number | null>(null);

  const runProbe = async () => {
    if (probeTimerRef.current !== null) {
      window.clearTimeout(probeTimerRef.current);
      probeTimerRef.current = null;
    }
    setProbing(true);
    try {
      const hasGpu = typeof navigator !== 'undefined' && 'gpu' in navigator;
      const hasOpfs =
        typeof navigator !== 'undefined' &&
        'storage' in navigator &&
        typeof navigator.storage.getDirectory === 'function';
      let quotaLabel = 'Unavailable';
      try {
        if (navigator.storage?.estimate) {
          const est = await navigator.storage.estimate();
          if (est.quota) {
            quotaLabel = `${(est.quota / (1024 * 1024 * 1024)).toFixed(1)} GB browser quota`;
          }
        }
      } catch {
        quotaLabel = 'Restricted';
      }
      setProbe({
        webgpuSupported: hasGpu,
        opfsSupported: hasOpfs,
        wasmSupported: typeof WebAssembly !== 'undefined',
        storageEstimateGb: quotaLabel,
      });
    } finally {
      probeTimerRef.current = window.setTimeout(() => {
        probeTimerRef.current = null;
        setProbing(false);
      }, 350);
    }
  };

  useEffect(() => {
    void runProbe();
    return () => {
      if (probeTimerRef.current !== null) {
        window.clearTimeout(probeTimerRef.current);
        probeTimerRef.current = null;
      }
    };
  }, []);

  const terminalLines: DiagnosticLine[] = [
    { time: '0.001s', message: 'Running live browser capability check (Phase 01)...', tone: 'muted' },
    {
      time: '0.014s',
      message: `navigator.gpu API: ${probe.webgpuSupported ? 'PRESENT' : 'UNAVAILABLE in current browser'}`,
      tone: probe.webgpuSupported ? 'on-device' : 'warning',
    },
    {
      time: '0.022s',
      message: `OPFS StorageManager.getDirectory: ${probe.opfsSupported ? 'AVAILABLE' : 'UNAVAILABLE'}`,
      tone: probe.opfsSupported ? 'on-device' : 'warning',
    },
    {
      time: '0.028s',
      message: `Estimated Browser Quota: ${probe.storageEstimateGb}`,
      tone: 'primary',
    },
    {
      time: '0.035s',
      message: 'Local SLM weights engine is not bundled in Phase 01 UI Foundation.',
      tone: 'cloud',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1.5 max-w-3xl">
          <div className="flex items-center gap-2 flex-wrap">
            <ExecutionBadge mode="on-device" label="Capability Diagnostic" />
            <span className="font-mono text-[11px]" style={{ color: 'var(--rl-text-muted)' }}>
              3-Tier Pre-Flight Probe
            </span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
            Hardware Acceleration & Hybrid AI Readiness
          </h1>
          <p className="text-sm" style={{ color: 'var(--rl-text-secondary)' }}>
            Inspect browser WebGPU, OPFS storage, and execution fallback modes. WebGPU presence is probed independently from local model weights.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Button
            variant="secondary"
            loading={probing}
            iconLeft={<RefreshCw className="w-4 h-4" aria-hidden="true" />}
            onClick={() => {
              void runProbe();
              pushToast({ title: 'Capability probe refreshed', variant: 'info' });
            }}
          >
            Re-run Capability Probe
          </Button>
          <Button
            variant="primary"
            iconRight={<ArrowRight className="w-4 h-4" aria-hidden="true" />}
            onClick={() => navigate('/dashboard')}
          >
            Proceed to Dashboard
          </Button>
        </div>
      </div>

      {/* Master Status Banner */}
      <Card padding="lg" className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-5 flex items-center gap-4">
          <div
            style={{
              backgroundColor: probe.webgpuSupported ? 'var(--rl-on-device-bg)' : 'var(--rl-warning-bg)',
              color: probe.webgpuSupported ? 'var(--rl-on-device-fg)' : 'var(--rl-warning-fg)',
              border: `1px solid ${probe.webgpuSupported ? 'var(--rl-on-device-border)' : 'var(--rl-warning-border)'}`,
            }}
            className="w-14 h-14 rounded-[14px] flex items-center justify-center shrink-0"
          >
            <Cpu className="w-7 h-7" aria-hidden="true" />
          </div>
          <div>
            <div className="font-mono text-[11px] font-semibold uppercase" style={{ color: probe.webgpuSupported ? 'var(--rl-on-device-fg)' : 'var(--rl-warning-fg)' }}>
              {probe.webgpuSupported ? 'WebGPU API Detected' : 'WebGPU Unavailable — Graceful Fallback'}
            </div>
            <div className="font-display text-lg font-bold mt-0.5">
              {probe.opfsSupported ? 'OPFS Sandbox Supported' : 'OPFS Restricted'}
            </div>
            <div className="font-mono text-xs" style={{ color: 'var(--rl-text-secondary)' }}>
              {probe.storageEstimateGb}
            </div>
          </div>
        </div>

        <div className="lg:col-span-4 grid grid-cols-3 gap-2.5">
          {[
            { label: 'Tier 1: Browser', val: probe.wasmSupported ? 'Wasm OK' : 'Limited' },
            { label: 'Tier 2: WebGPU', val: probe.webgpuSupported ? 'Detected' : 'Missing' },
            { label: 'Tier 3: Weights', val: 'Phase 02' },
          ].map((item) => (
            <div
              key={item.label}
              style={{ backgroundColor: 'var(--rl-surface-low)', border: '1px solid var(--rl-border-default)' }}
              className="p-2.5 rounded-[10px]"
            >
              <div className="text-[10px]" style={{ color: 'var(--rl-text-muted)' }}>{item.label}</div>
              <div className="font-mono text-xs font-semibold mt-0.5">{item.val}</div>
            </div>
          ))}
        </div>

        <div className="lg:col-span-3 flex flex-col lg:items-end gap-2">
          <div
            role="group"
            aria-label="Compute execution mode"
            style={{ backgroundColor: 'var(--rl-surface-low)', border: '1px solid var(--rl-border-default)' }}
            className="inline-flex p-1 rounded-[10px] gap-1"
          >
            {(
              [
                { id: 'auto', label: 'Auto' },
                { id: 'local-only', label: 'Local Edge' },
                { id: 'cloud', label: 'Cloud' },
              ] as const
            ).map((m) => (
              <button
                key={m.id}
                type="button"
                aria-pressed={executionMode === m.id}
                onClick={() => setExecutionMode(m.id)}
                style={
                  executionMode === m.id
                    ? { backgroundColor: 'var(--rl-primary)', color: 'var(--rl-primary-foreground)' }
                    : { color: 'var(--rl-text-secondary)' }
                }
                className="px-2.5 py-1 rounded-[7px] text-xs font-medium cursor-pointer"
              >
                {m.label}
              </button>
            ))}
          </div>
          <span className="font-mono text-[11px]" style={{ color: 'var(--rl-text-muted)' }}>
            Active routing preference
          </span>
        </div>
      </Card>

      {/* 4 Verification Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <Card className="space-y-3">
          <div className="flex items-center justify-between">
            <Cpu className="w-5 h-5" style={{ color: 'var(--rl-on-device-fg)' }} aria-hidden="true" />
            <Badge tone={probe.webgpuSupported ? 'on-device' : 'warning'}>
              {probe.webgpuSupported ? 'API Present' : 'Unsupported'}
            </Badge>
          </div>
          <h2 className="font-display text-sm font-semibold">Browser & WebGPU</h2>
          <p className="text-xs" style={{ color: 'var(--rl-text-secondary)' }}>
            Probes `navigator.gpu` independently of model installation to determine shader capability.
          </p>
        </Card>

        <Card className="space-y-3">
          <div className="flex items-center justify-between">
            <HardDrive className="w-5 h-5" style={{ color: 'var(--rl-primary-subtle-fg)' }} aria-hidden="true" />
            <Badge tone={probe.opfsSupported ? 'primary' : 'warning'}>
              {probe.opfsSupported ? 'OPFS Ready' : 'Unavailable'}
            </Badge>
          </div>
          <h2 className="font-display text-sm font-semibold">Origin Storage Quota</h2>
          <p className="text-xs" style={{ color: 'var(--rl-text-secondary)' }}>
            Origin Private File System target for offline study packs, PDFs, and local embeddings.
          </p>
        </Card>

        <Card className="space-y-3">
          <div className="flex items-center justify-between">
            <Download className="w-5 h-5" style={{ color: 'var(--rl-cloud-fg)' }} aria-hidden="true" />
            <Badge tone="neutral">Not Installed</Badge>
          </div>
          <h2 className="font-display text-sm font-semibold">Local Neural Weights</h2>
          <p className="text-xs" style={{ color: 'var(--rl-text-secondary)' }}>
            Quantized on-device SLM download & verification pipeline planned for Phase 02 integration.
          </p>
        </Card>

        <Card className="space-y-3">
          <div className="flex items-center justify-between">
            <Cloud className="w-5 h-5" style={{ color: 'var(--rl-cloud-fg)' }} aria-hidden="true" />
            <Badge tone="cloud">Opt-In Standby</Badge>
          </div>
          <h2 className="font-display text-sm font-semibold">Cloud AI Gateway</h2>
          <p className="text-xs" style={{ color: 'var(--rl-text-secondary)' }}>
            Optional fallback gateway activated only with explicit learner permission.
          </p>
        </Card>
      </div>

      {/* 7 Hardware Operating States */}
      <section className="space-y-3">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <h2 className="font-display text-lg font-bold">7-State Hardware Lifecycle Matrix</h2>
            <p className="text-xs" style={{ color: 'var(--rl-text-secondary)' }}>
              Defined operational states ensuring learners always retain access to cached study materials.
            </p>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3.5">
          {SEVEN_HARDWARE_STATES.map((st, idx) => (
            <Card
              key={st.code}
              accent={st.tone}
              className={idx === 6 ? 'md:col-span-2' : ''}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="font-mono text-[10px] font-bold" style={{ color: 'var(--rl-text-muted)' }}>
                  {st.code}
                </span>
                <Badge tone={st.tone}>{st.badge}</Badge>
              </div>
              <h3 className="font-display text-sm font-semibold">{st.title}</h3>
              <p className="text-xs mt-1 leading-relaxed" style={{ color: 'var(--rl-text-secondary)' }}>
                {st.desc}
              </p>
            </Card>
          ))}
        </div>
      </section>

      {/* Diagnostic Terminal & Model Management */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8">
          <DiagnosticTerminal
            command="resilient-diag --probe-browser --tier=3"
            statusLabel={probe.webgpuSupported && probe.opfsSupported ? 'CAPABLE' : 'FALLBACK'}
            lines={terminalLines}
            footerTags={[
              `Wasm: ${probe.wasmSupported ? 'OK' : 'No'}`,
              `WebGPU: ${probe.webgpuSupported ? 'Yes' : 'No'}`,
              `OPFS: ${probe.opfsSupported ? 'Yes' : 'No'}`,
            ]}
          />
        </div>

        <Card padding="md" className="lg:col-span-4 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <h2 className="font-display text-base font-semibold">Local Model Management</h2>
            <p className="text-xs" style={{ color: 'var(--rl-text-secondary)' }}>
              Phase 01 exposes the management interface; runtime weight downloads connect in Phase 02.
            </p>
            <Button
              variant="secondary"
              className="w-full justify-between"
              iconLeft={<Download className="w-4 h-4" aria-hidden="true" />}
              onClick={() =>
                pushToast({
                  title: 'Model download unavailable in Phase 01',
                  description: 'Local SLM weight streaming is scheduled for Phase 02.',
                  variant: 'warning',
                })
              }
            >
              <span>Download Compact Model</span>
              <span className="font-mono text-[10px]">~1.2 GB</span>
            </Button>
            <Button
              variant="danger"
              className="w-full justify-between"
              iconLeft={<Trash2 className="w-4 h-4" aria-hidden="true" />}
              onClick={() =>
                pushToast({
                  title: 'No local model weights cached',
                  description: 'OPFS cache is clean.',
                  variant: 'info',
                })
              }
            >
              <span>Clear Local Model Cache</span>
              <span className="font-mono text-[10px]">0 MB</span>
            </Button>
          </div>
          <div
            style={{ backgroundColor: 'var(--rl-surface-low)', border: '1px solid var(--rl-border-default)' }}
            className="p-3 rounded-[10px] flex items-start gap-2 text-[11px]"
          >
            {probe.webgpuSupported ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--rl-on-device-fg)' }} aria-hidden="true" />
            ) : (
              <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--rl-warning-fg)' }} aria-hidden="true" />
            )}
            <span style={{ color: 'var(--rl-text-secondary)' }}>
              {probe.webgpuSupported
                ? 'Browser exposes WebGPU adapter APIs for future on-device inference.'
                : 'Unsupported browsers fall back cleanly to Cached Content Only Mode.'}
            </span>
          </div>
        </Card>
      </div>
    </div>
  );
}
