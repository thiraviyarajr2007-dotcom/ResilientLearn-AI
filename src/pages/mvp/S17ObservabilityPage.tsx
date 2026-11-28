import { useMemo, useState } from 'react';
import {
  Activity,
  ArrowRight,
  CloudLightning,
  Cpu,
  Download,
  Lock,
  ShieldCheck,
} from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { DiagnosticTerminal } from '../../components/ui/DiagnosticTerminal';
import { EmptyState } from '../../components/ui/EmptyState';
import { ExecutionBadge } from '../../components/ui/ExecutionBadge';
import { MetricCard } from '../../components/ui/MetricCard';
import { PageHeader } from '../../components/ui/PageHeader';
import DecryptedText from '../../components/animations/DecryptedText';
import { useAppState } from '../../context/AppStateContext';
import { TELEMETRY_LEDGER } from '../../data/mockData';
import { getConfiguredAiModel } from '../../services/firebaseClient';

export function S17ObservabilityPage() {
  const { zeroEgressActive, executionEvents, pushToast } = useAppState();
  const [filter, setFilter] = useState<'all' | 'on-device' | 'cloud' | 'failed'>('all');
  const [showSample, setShowSample] = useState(false);
  const configuredModel = getConfiguredAiModel().modelId;

  const combinedRows = useMemo(() => {
    const liveRows = executionEvents.map((e) => ({
      id: e.id,
      timestamp: new Date(e.timestamp).toLocaleTimeString(),
      operation: `Live ${e.task}`,
      contextDetail: `Mode: ${e.requestedMode} • Status: ${e.success ? 'ok' : 'blocked/error'}`,
      policy: (e.requestedMode === 'local-only'
        ? 'Local Only'
        : e.requestedMode === 'cloud'
          ? 'Cloud Opt-In'
          : 'Auto-Adaptive') as 'Local Only' | 'Auto-Adaptive' | 'Cloud Opt-In',
      substrate: (e.verifiedLocation === 'cloud' ? 'cloud' : 'on-device') as 'on-device' | 'cloud',
      model: e.modelId || 'Unknown',
      latencyLabel: e.durationMs !== null ? `${e.durationMs}ms` : 'Not Measured',
      egressLabel: e.verifiedLocation === 'cloud' ? 'Authorized Cloud' : e.verifiedLocation === 'none' ? 'Blocked / Local' : '0 B',
      fallbackReason: e.fallbackReason,
      success: e.success,
    }));
    if (!showSample) return liveRows;
    return [...liveRows, ...TELEMETRY_LEDGER.map((r) => ({ ...r, success: true }))];
  }, [executionEvents, showSample]);

  const totalLive = executionEvents.length;
  const onDeviceLive = executionEvents.filter((e) => e.verifiedLocation === 'on-device').length;
  const cloudLive = executionEvents.filter((e) => e.verifiedLocation === 'cloud').length;
  const blockedLive = executionEvents.filter((e) => !e.success || e.verifiedLocation === 'none').length;
  const onDevicePct = totalLive > 0 ? `${Math.round((onDeviceLive / totalLive) * 100)}%` : 'Not Measured';
  const cloudPct = totalLive > 0 ? `${Math.round((cloudLive / totalLive) * 100)}%` : '0%';

  const filteredRows = useMemo(() => {
    if (filter === 'failed') return combinedRows.filter((r) => !r.success);
    if (filter === 'all') return combinedRows;
    return combinedRows.filter((r) => r.substrate === filter);
  }, [filter, combinedRows]);

  const handleExportLedger = () => {
    const payload = JSON.stringify({ exportedAt: new Date().toISOString(), events: combinedRows }, null, 2);
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `resilientlearn-telemetry-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    pushToast({ title: 'Telemetry ledger exported', variant: 'success' });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Hybrid AI Transparency & Observability Center"
        description="Inspect arbiter routing, execution location, and policy compliance."
        badges={
          <>
            <ExecutionBadge mode={zeroEgressActive ? 'airgap' : 'on-device'} />
            <Badge tone="neutral">AI Activity Ledger</Badge>
            <Badge tone="cloud">
              Model: <DecryptedText text={configuredModel} animateOn="view" />
            </Badge>
          </>
        }
        actions={
          <>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowSample((s) => !s)}
            >
              {showSample ? 'Hide Sample Rows' : 'Show Sample Reference'}
            </Button>
            <Button
              variant="secondary"
              size="sm"
              iconLeft={<Download className="w-3.5 h-3.5" aria-hidden="true" />}
              onClick={handleExportLedger}
            >
              Export Ledger
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => pushToast({ title: 'Live diagnostic probe triggered', variant: 'info' })}
            >
              Run Diagnostic Probe
            </Button>
          </>
        }
      />

      {/* 4 Telemetry Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <MetricCard
          label="Active Policy"
          value={zeroEgressActive ? 'Zero-Egress' : 'Hybrid Opt-In'}
          deltaTone="on-device"
          footnote="Application-level network fence"
          icon={<Lock className="w-4 h-4" aria-hidden="true" />}
        />
        <MetricCard
          label="On-Device Share"
          value={onDevicePct}
          delta={`${onDeviceLive} / ${totalLive}`}
          deltaTone="on-device"
          footnote="Measured session inference events"
          icon={<Cpu className="w-4 h-4" aria-hidden="true" />}
        />
        <MetricCard
          label="Cloud Requests"
          value={cloudPct}
          delta={`${cloudLive} / ${totalLive}`}
          deltaTone="cloud"
          footnote="Explicitly consented synthesis"
          icon={<CloudLightning className="w-4 h-4" aria-hidden="true" />}
        />
        <MetricCard
          label="Blocked / Errors"
          value={String(blockedLive)}
          delta={blockedLive === 0 ? 'None' : 'Enforced'}
          deltaTone={blockedLive === 0 ? 'on-device' : 'warning'}
          footnote="Policy blocks or failed calls"
          icon={<ShieldCheck className="w-4 h-4" aria-hidden="true" />}
        />
      </div>

      {/* 4-Stage Horizontal Pipeline Diagram */}
      <Card padding="lg" className="space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h2 className="font-display text-base font-semibold">
            Dual-Plane Adaptive Neural Pipeline
          </h2>
          <Badge tone="primary">Deterministic Routing Matrix</Badge>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 items-stretch">
          {/* Stage 1 */}
          <div
            style={{ backgroundColor: 'var(--rl-surface-low)', border: '1px solid var(--rl-border-default)' }}
            className="p-4 rounded-[12px] flex flex-col justify-between gap-3"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Badge tone="neutral">STAGE 01</Badge>
                <ArrowRight className="w-4 h-4 hidden xl:block" style={{ color: 'var(--rl-text-muted)' }} aria-hidden="true" />
              </div>
              <h3 className="font-display text-sm font-semibold">User Learning Request</h3>
              <p className="text-xs" style={{ color: 'var(--rl-text-secondary)' }}>
                Socratic prompt, flashcard extraction, or grounded summary request enters local queue.
              </p>
            </div>
            <span className="font-mono text-[10px]" style={{ color: 'var(--rl-text-muted)' }}>
              Input Context & Source Scope
            </span>
          </div>

          {/* Stage 2 */}
          <div
            style={{ backgroundColor: 'var(--rl-surface-low)', border: '1px solid var(--rl-primary-border)' }}
            className="p-4 rounded-[12px] flex flex-col justify-between gap-3"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Badge tone="primary">STAGE 02</Badge>
                <ArrowRight className="w-4 h-4 hidden xl:block" style={{ color: 'var(--rl-text-muted)' }} aria-hidden="true" />
              </div>
              <h3 className="font-display text-sm font-semibold">Logic & Policy Arbiter</h3>
              <p className="text-xs" style={{ color: 'var(--rl-text-secondary)' }}>
                Evaluates Zero-Egress lock, token budget, and WebGPU availability before dispatching.
              </p>
            </div>
            <span className="font-mono text-[10px]" style={{ color: 'var(--rl-primary-subtle-fg)' }}>
              Zero-Egress Enforced: {zeroEgressActive ? 'YES' : 'NO'}
            </span>
          </div>

          {/* Stage 3 */}
          <div className="space-y-2.5 flex flex-col justify-between">
            <div
              style={{ backgroundColor: 'var(--rl-on-device-bg)', border: '1px solid var(--rl-on-device-border)' }}
              className="p-3.5 rounded-[12px] space-y-1 flex-1"
            >
              <div className="flex items-center justify-between">
                <Badge tone="on-device">BRANCH A • ON-DEVICE</Badge>
              </div>
              <div className="text-xs font-semibold">WebGPU Local Model</div>
              <div className="font-mono text-[10px]" style={{ color: 'var(--rl-on-device-fg)' }}>
                0 B Egress • OPFS Grounded
              </div>
            </div>
            <div
              style={{ backgroundColor: 'var(--rl-cloud-bg)', border: '1px solid var(--rl-cloud-border)' }}
              className="p-3.5 rounded-[12px] space-y-1 flex-1"
            >
              <div className="flex items-center justify-between">
                <Badge tone="cloud">BRANCH B • CLOUD OPT-IN</Badge>
              </div>
              <div className="text-xs font-semibold">Cloud Frontier Gateway</div>
              <div className="font-mono text-[10px]" style={{ color: 'var(--rl-cloud-fg)' }}>
                Requires explicit consent
              </div>
            </div>
          </div>

          {/* Stage 4 */}
          <div
            style={{ backgroundColor: 'var(--rl-surface-low)', border: '1px solid var(--rl-on-device-border)' }}
            className="p-4 rounded-[12px] flex flex-col justify-between gap-3"
          >
            <div className="space-y-2">
              <Badge tone="on-device">STAGE 04 • VERIFIED</Badge>
              <h3 className="font-display text-sm font-semibold">Grounded Output</h3>
              <p className="text-xs" style={{ color: 'var(--rl-text-secondary)' }}>
                Response emitted with clickable source citations and auditable execution metadata.
              </p>
            </div>
            <span className="font-mono text-[10px]" style={{ color: 'var(--rl-on-device-fg)' }}>
              Citation Provenance Attached
            </span>
          </div>
        </div>
      </Card>

      {/* Execution Ledger */}
      <Card padding="lg" className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-semibold">Inference Execution Ledger (Sample)</h2>
            <p className="text-xs" style={{ color: 'var(--rl-text-secondary)' }}>
              Filter illustrative execution events by compute substrate.
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'all', label: `All (${TELEMETRY_LEDGER.length})` },
                { id: 'on-device', label: 'On-Device AI' },
                { id: 'cloud', label: 'Cloud AI' },
                { id: 'failed', label: 'Failed (0)' },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                aria-pressed={filter === f.id}
                onClick={() => setFilter(f.id)}
                style={
                  filter === f.id
                    ? { backgroundColor: 'var(--rl-primary)', color: 'var(--rl-primary-foreground)' }
                    : {
                        backgroundColor: 'var(--rl-surface-low)',
                        color: 'var(--rl-text-secondary)',
                        border: '1px solid var(--rl-border-default)',
                      }
                }
                className="px-3 py-1.5 rounded-[8px] text-xs font-medium cursor-pointer"
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {filteredRows.length === 0 ? (
          <EmptyState
            icon={<Activity className="w-5 h-5" aria-hidden="true" />}
            title="No ledger entries matched this filter"
            description="Zero failed executions recorded in the illustrative sample ledger."
            action={
              <Button variant="secondary" size="sm" onClick={() => setFilter('all')}>
                Show All Entries
              </Button>
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr
                  style={{
                    borderBottom: '1px solid var(--rl-border-default)',
                    color: 'var(--rl-text-muted)',
                  }}
                  className="font-mono text-[10px] uppercase tracking-wider"
                >
                  <th className="py-2.5 pr-3">Time</th>
                  <th className="py-2.5 px-3">Operation</th>
                  <th className="py-2.5 px-3">Policy</th>
                  <th className="py-2.5 px-3">Substrate</th>
                  <th className="py-2.5 px-3">Latency</th>
                  <th className="py-2.5 pl-3">Egress</th>
                </tr>
              </thead>
              <tbody>
                {filteredRows.map((row) => (
                  <tr key={row.id} style={{ borderBottom: '1px solid var(--rl-divider)' }} className="text-xs">
                    <td className="py-3 pr-3 font-mono text-[11px]" style={{ color: 'var(--rl-text-muted)' }}>
                      {row.timestamp}
                    </td>
                    <td className="py-3 px-3">
                      <div className="font-semibold">{row.operation}</div>
                      <div className="text-[11px]" style={{ color: 'var(--rl-text-secondary)' }}>
                        {row.contextDetail}
                      </div>
                    </td>
                    <td className="py-3 px-3">
                      <Badge tone="neutral">{row.policy}</Badge>
                    </td>
                    <td className="py-3 px-3">
                      <ExecutionBadge mode={row.substrate} label={row.model} />
                    </td>
                    <td className="py-3 px-3 font-mono">{row.latencyLabel}</td>
                    <td className="py-3 pl-3 font-mono" style={{ color: row.substrate === 'on-device' ? 'var(--rl-on-device-fg)' : 'var(--rl-cloud-fg)' }}>
                      {row.egressLabel}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <DiagnosticTerminal
        command="resilient-arbiter --audit-egress"
        statusLabel="PHASE 01"
        lines={[
          { time: '0.002s', message: 'Application Zero-Egress policy: ' + (zeroEgressActive ? 'ENABLED' : 'OPT-IN HYBRID'), tone: 'on-device' },
          { time: '0.015s', message: 'Real-time local telemetry capture activates with Phase 02 AI runtime.', tone: 'muted' },
        ]}
      />
    </div>
  );
}
