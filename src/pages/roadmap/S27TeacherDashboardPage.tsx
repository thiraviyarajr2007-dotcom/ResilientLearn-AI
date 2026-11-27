import { useState } from 'react';
import {
  FileDown,
  GraduationCap,
  Network,
  PlusCircle,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';
import { useAppState } from '../../context/AppStateContext';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { ExecutionBadge } from '../../components/ui/ExecutionBadge';

const SYLLABUS_GAPS = [
  { topic: 'Scaled Dot-Product Variance & Temperature', mastery: 62, flagged: 24, status: 'Urgent' },
  { topic: 'KV-Cache Memory Layout & PagedAttention', mastery: 68, flagged: 19, status: 'Urgent' },
  { topic: 'Rotary Position Embeddings (RoPE)', mastery: 71, flagged: 15, status: 'Monitor' },
  { topic: 'Multi-Head Cross-Attention Routing', mastery: 86, flagged: 5, status: 'Healthy' },
  { topic: 'LayerNorm Pre-Norm Gradient Stability', mastery: 91, flagged: 2, status: 'Healthy' },
];

const RECENT_SUBMISSIONS = [
  { id: 's1', student: 'Candidate #041 (Anonymized)', checkpoint: 'Midterm Diagnostic', score: '92%', sync: 'Verified' },
  { id: 's2', student: 'Candidate #019 (Anonymized)', checkpoint: 'Midterm Diagnostic', score: '78%', sync: 'Verified' },
  { id: 's3', student: 'Candidate #052 (Anonymized)', checkpoint: 'Midterm Diagnostic', score: '64%', sync: 'Needs Review' },
];

export function S27TeacherDashboardPage() {
  const { pushToast } = useAppState();
  const [viewMode, setViewMode] = useState<'syllabus' | 'matrix'>('syllabus');

  return (
    <div className="space-y-6">
      {/* Header & Actions */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1.5 max-w-3xl">
          <div className="flex flex-wrap items-center gap-2">
            <ExecutionBadge mode="on-device" label="FERPA/GDPR-K Privacy Fence" />
            <Badge tone="primary">Faculty Cohort Diagnostics</Badge>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
            S27 — Teacher Dashboard: Cohort Mastery &amp; Diagnostic Hub
          </h1>
          <p className="text-sm" style={{ color: 'var(--rl-text-secondary)' }}>
            Classroom telemetry, verified assessment pipelines, Socratic misconception analytics, and authorized student progression tracking with zero surveillance of private study vaults.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Button
            variant="secondary"
            iconLeft={<FileDown className="w-4 h-4" aria-hidden="true" />}
            onClick={() =>
              pushToast({
                title: 'Cohort Report Exported (Preview)',
                description: 'FERPA-compliant anonymized CSV summary generated.',
                variant: 'info',
              })
            }
          >
            Export Cohort Report
          </Button>
          <Button
            variant="primary"
            iconLeft={<PlusCircle className="w-4 h-4" aria-hidden="true" />}
            onClick={() =>
              pushToast({
                title: 'New Diagnostic Assignment (v3.0)',
                description: 'Assignment authoring is a planned v3.0 faculty feature.',
                variant: 'info',
              })
            }
          >
            New Assignment / Exam
          </Button>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <Card className="p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--rl-text-muted)' }}>
              Active Course Workspace
            </span>
            <GraduationCap className="w-4 h-4" style={{ color: 'var(--rl-primary)' }} aria-hidden="true" />
          </div>
          <div>
            <div className="font-display text-base font-semibold">CS-408: Adv. Machine Learning</div>
            <div className="text-xs mt-1" style={{ color: 'var(--rl-on-device-fg)' }}>
              Fall 2025 • 98% Sync Rate
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between text-xs" style={{ color: 'var(--rl-text-muted)' }}>
            <span>64 Enrolled Candidates</span>
            <span className="font-mono" style={{ color: 'var(--rl-on-device-fg)' }}>
              Sec 02
            </span>
          </div>
        </Card>

        <Card className="p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--rl-text-muted)' }}>
              Cohort Mastery Index
            </span>
            <Badge tone="on-device">
              <TrendingUp className="w-3 h-3" aria-hidden="true" /> +4.2%
            </Badge>
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="font-display text-3xl font-bold">79.4%</span>
            <span className="text-xs" style={{ color: 'var(--rl-text-muted)' }}>
              / 100
            </span>
          </div>
          <div className="mt-3 text-xs" style={{ color: 'var(--rl-text-secondary)' }}>
            Grounded in 1,280 verified mock proofs
          </div>
        </Card>

        <Card className="p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--rl-text-muted)' }}>
              Misconceptions Flagged
            </span>
            <Badge tone="error">Requires Focus</Badge>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-display text-3xl font-bold" style={{ color: 'var(--rl-error-fg)' }}>
              3
            </span>
            <span className="font-display text-base font-semibold">Urgent Topics</span>
          </div>
          <div className="mt-3 flex flex-wrap gap-1.5 text-[11px] font-mono">
            <Badge tone="neutral">Attention</Badge>
            <Badge tone="neutral">KV Cache</Badge>
            <Badge tone="neutral">RoPE</Badge>
          </div>
        </Card>

        <Card className="p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--rl-text-muted)' }}>
              Midterm Diagnostic Due
            </span>
            <span className="text-xs font-mono" style={{ color: 'var(--rl-cloud-fg)' }}>
              in 18h 24m
            </span>
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="font-display text-3xl font-bold">58</span>
            <span className="text-sm" style={{ color: 'var(--rl-text-muted)' }}>
              / 64 (90.6%)
            </span>
          </div>
          <div
            style={{ backgroundColor: 'var(--rl-surface-elevated)' }}
            className="mt-3 w-full h-1.5 rounded-full overflow-hidden"
          >
            <div className="h-full rounded-full" style={{ width: '90.6%', backgroundColor: 'var(--rl-primary)' }} />
          </div>
        </Card>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <Card className="lg:col-span-7 p-5 space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-2">
              <Network className="w-4 h-4" style={{ color: 'var(--rl-primary)' }} aria-hidden="true" />
              <div>
                <h2 className="font-display text-base font-semibold">Cohort Epistemic Gap Analysis</h2>
                <p className="text-xs" style={{ color: 'var(--rl-text-secondary)' }}>
                  Class-wide understanding cross-referenced against core neural syllabus nodes.
                </p>
              </div>
            </div>

            <div
              style={{ backgroundColor: 'var(--rl-surface-low)' }}
              className="flex items-center gap-1 p-1 rounded-[8px]"
            >
              <button
                onClick={() => setViewMode('syllabus')}
                className="px-2.5 py-1 rounded-[6px] text-xs font-semibold cursor-pointer"
                style={
                  viewMode === 'syllabus'
                    ? { backgroundColor: 'var(--rl-surface-elevated)', color: 'var(--rl-text-primary)' }
                    : { color: 'var(--rl-text-muted)' }
                }
              >
                Syllabus View
              </button>
              <button
                onClick={() => setViewMode('matrix')}
                className="px-2.5 py-1 rounded-[6px] text-xs font-semibold cursor-pointer"
                style={
                  viewMode === 'matrix'
                    ? { backgroundColor: 'var(--rl-surface-elevated)', color: 'var(--rl-text-primary)' }
                    : { color: 'var(--rl-text-muted)' }
                }
              >
                Taxonomy Matrix
              </button>
            </div>
          </div>

          <div className="space-y-3">
            {SYLLABUS_GAPS.map((item) => (
              <div
                key={item.topic}
                style={{
                  backgroundColor: 'var(--rl-surface-low)',
                  border: '1px solid var(--rl-border-default)',
                }}
                className="p-3.5 rounded-[10px] space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold">{item.topic}</span>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-xs font-mono">{item.mastery}%</span>
                    <Badge
                      tone={
                        item.status === 'Urgent'
                          ? 'error'
                          : item.status === 'Monitor'
                            ? 'warning'
                            : 'on-device'
                      }
                    >
                      {item.status}
                    </Badge>
                  </div>
                </div>
                <div
                  style={{ backgroundColor: 'var(--rl-surface-elevated)' }}
                  className="w-full h-1.5 rounded-full overflow-hidden"
                >
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${item.mastery}%`,
                      backgroundColor:
                        item.status === 'Urgent'
                          ? 'var(--rl-error-brand)'
                          : item.status === 'Monitor'
                            ? 'var(--rl-warning-brand)'
                            : 'var(--rl-on-device-brand)',
                    }}
                  />
                </div>
                <div className="text-[11px]" style={{ color: 'var(--rl-text-muted)' }}>
                  {item.flagged} candidates flagged misconception in Socratic checkpoint
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="lg:col-span-5 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-semibold">Verified Checkpoint Ledger</h2>
            <ShieldCheck className="w-4 h-4" style={{ color: 'var(--rl-on-device-fg)' }} aria-hidden="true" />
          </div>
          <p className="text-xs" style={{ color: 'var(--rl-text-secondary)' }}>
            Only explicitly submitted proctored checkpoints appear here. Private study notes never leave student OPFS vaults.
          </p>
          <div className="space-y-2.5">
            {RECENT_SUBMISSIONS.map((sub) => (
              <div
                key={sub.id}
                style={{
                  backgroundColor: 'var(--rl-surface-low)',
                  border: '1px solid var(--rl-border-default)',
                }}
                className="p-3 rounded-[8px] flex items-center justify-between gap-3"
              >
                <div>
                  <div className="text-xs font-semibold">{sub.student}</div>
                  <div className="text-[11px]" style={{ color: 'var(--rl-text-muted)' }}>
                    {sub.checkpoint}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xs font-mono font-semibold">{sub.score}</div>
                  <Badge tone={sub.sync === 'Verified' ? 'on-device' : 'warning'}>{sub.sync}</Badge>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
