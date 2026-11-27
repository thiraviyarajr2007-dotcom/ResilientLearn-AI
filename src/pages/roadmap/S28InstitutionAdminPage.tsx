import { useState } from 'react';
import {
  Building2,
  Cpu,
  Download,
  Lock,
  PlusCircle,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { useAppState } from '../../context/AppStateContext';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { ExecutionBadge } from '../../components/ui/ExecutionBadge';

const DEPARTMENTS = [
  {
    dept: 'Computer Science',
    cohort: 'CS-408 • Adv. Machine Learning',
    lead: 'Dr. Aris Thorne',
    seats: '420 / 500',
    quota: '8 GB OPFS / Seat',
  },
  {
    dept: 'Computer Science',
    cohort: 'CS-301 • Distributed Systems',
    lead: 'Prof. Elena Vance',
    seats: '380 / 450',
    quota: '8 GB OPFS / Seat',
  },
  {
    dept: 'Electrical Eng.',
    cohort: 'EE-412 • Signal Processing',
    lead: 'Dr. Kenji Sato',
    seats: '310 / 450',
    quota: '6 GB OPFS / Seat',
  },
  {
    dept: 'Applied Math',
    cohort: 'AM-210 • Convex Optimization',
    lead: 'Dr. S. Kulkarni',
    seats: '310 / 600',
    quota: '4 GB OPFS / Seat',
  },
];

export function S28InstitutionAdminPage() {
  const { pushToast } = useAppState();
  const [deptFilter, setDeptFilter] = useState('Computer Science');

  const visibleRows = DEPARTMENTS.filter((d) => d.dept === deptFilter);

  return (
    <div className="space-y-6">
      {/* Header & Actions */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1.5 max-w-3xl">
          <div className="flex flex-wrap items-center gap-2">
            <ExecutionBadge mode="on-device" label="Enclave: SGX-HSM-CAMPUS-09" />
            <Badge tone="on-device">FERPA • GDPR • SOC-2 Type II</Badge>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
            S28 — Institution Administration: Enterprise Management Console
          </h1>
          <p className="text-sm" style={{ color: 'var(--rl-text-secondary)' }}>
            Multi-department organizational hierarchy, role-based access governance, license allocation, sovereign data boundary audits, and campus-wide privacy compliance.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Button
            variant="secondary"
            iconLeft={<Download className="w-4 h-4" aria-hidden="true" />}
            onClick={() =>
              pushToast({
                title: 'SIEM Audit Export (Preview)',
                description: 'Signed JSON-LD audit log bundle prepared.',
                variant: 'info',
              })
            }
          >
            Audit Log Export (SIEM)
          </Button>
          <Button
            variant="primary"
            iconLeft={<PlusCircle className="w-4 h-4" aria-hidden="true" />}
            onClick={() =>
              pushToast({
                title: 'Provision Seat / Department (v3.0)',
                description: 'Multi-tenant provisioning is a planned v3.0 enterprise feature.',
                variant: 'info',
              })
            }
          >
            Provision Department / Seat
          </Button>
        </div>
      </div>

      {/* 4 Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <Card className="p-5 flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--rl-text-muted)' }}>
                Enrolled Faculties
              </span>
              <div className="font-display text-2xl font-bold mt-1">3 Faculties</div>
            </div>
            <Building2 className="w-5 h-5" style={{ color: 'var(--rl-cloud-fg)' }} aria-hidden="true" />
          </div>
          <div className="mt-3 flex flex-wrap gap-1.5 text-[11px] font-mono">
            <Badge tone="neutral">School of Eng.</Badge>
            <Badge tone="neutral">Faculty of Sci.</Badge>
            <Badge tone="neutral">Medical Sci.</Badge>
          </div>
        </Card>

        <Card className="p-5 flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--rl-text-muted)' }}>
                Total Active Seats
              </span>
              <div className="font-display text-2xl font-bold mt-1">
                1,420 <span className="text-sm font-normal" style={{ color: 'var(--rl-text-muted)' }}>/ 2,000</span>
              </div>
            </div>
            <Users className="w-5 h-5" style={{ color: 'var(--rl-primary)' }} aria-hidden="true" />
          </div>
          <div className="mt-3 space-y-1.5">
            <div style={{ backgroundColor: 'var(--rl-surface-elevated)' }} className="w-full h-1.5 rounded-full overflow-hidden">
              <div className="h-full rounded-full" style={{ width: '71%', backgroundColor: 'var(--rl-primary)' }} />
            </div>
            <div className="flex justify-between text-[11px] font-mono" style={{ color: 'var(--rl-text-muted)' }}>
              <span>1,280 Students</span>
              <span>95 Faculty</span>
              <span>45 TAs</span>
            </div>
          </div>
        </Card>

        <Card className="p-5 flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--rl-text-muted)' }}>
                Privacy Compliance
              </span>
              <div className="font-display text-xl font-bold mt-1" style={{ color: 'var(--rl-on-device-fg)' }}>
                100% Zero-Egress
              </div>
            </div>
            <ShieldCheck className="w-5 h-5" style={{ color: 'var(--rl-on-device-fg)' }} aria-hidden="true" />
          </div>
          <div className="mt-3 flex flex-wrap gap-2 text-[11px]" style={{ color: 'var(--rl-text-secondary)' }}>
            <span>• FERPA</span>
            <span>• GDPR EU-Sovereign</span>
            <span>• SOC-2 II</span>
          </div>
        </Card>

        <Card className="p-5 flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--rl-text-muted)' }}>
                Campus Cluster Load
              </span>
              <div className="font-display text-2xl font-bold mt-1">
                42% <span className="text-xs font-mono" style={{ color: 'var(--rl-on-device-fg)' }}>Nominal</span>
              </div>
            </div>
            <Cpu className="w-5 h-5" style={{ color: 'var(--rl-cloud-fg)' }} aria-hidden="true" />
          </div>
          <div className="mt-3 flex justify-between text-[11px] font-mono" style={{ color: 'var(--rl-text-muted)' }}>
            <span style={{ color: 'var(--rl-on-device-fg)' }}>4 Cache Nodes Active</span>
            <span>12.4 TFLOPS/s</span>
          </div>
        </Card>
      </div>

      {/* Hierarchy Table + Governance Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <Card className="lg:col-span-8 p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-base font-semibold">Department &amp; Classroom Hierarchy</h2>
              <p className="text-xs" style={{ color: 'var(--rl-text-secondary)' }}>
                Manage allocated course quotas, license keys, and localized compute partitions.
              </p>
            </div>
            <div style={{ backgroundColor: 'var(--rl-surface-low)' }} className="flex items-center gap-1 p-1 rounded-[8px]">
              {['Computer Science', 'Electrical Eng.', 'Applied Math'].map((d) => (
                <button
                  key={d}
                  onClick={() => setDeptFilter(d)}
                  className="px-2.5 py-1 rounded-[6px] text-xs font-semibold cursor-pointer"
                  style={
                    deptFilter === d
                      ? { backgroundColor: 'var(--rl-primary)', color: 'var(--rl-primary-foreground)' }
                      : { color: 'var(--rl-text-secondary)' }
                  }
                >
                  {d}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr
                  style={{
                    backgroundColor: 'var(--rl-surface-low)',
                    color: 'var(--rl-text-muted)',
                  }}
                  className="uppercase text-[11px]"
                >
                  <th className="py-2.5 px-3 rounded-l-[8px]">Course &amp; Cohort</th>
                  <th className="py-2.5 px-3">Faculty Lead</th>
                  <th className="py-2.5 px-3">Seat Usage</th>
                  <th className="py-2.5 px-3">Storage / NPU Quota</th>
                  <th className="py-2.5 px-3 rounded-r-[8px] text-right">Policy</th>
                </tr>
              </thead>
              <tbody>
                {visibleRows.map((row) => (
                  <tr
                    key={row.cohort}
                    style={{ borderBottom: '1px solid var(--rl-border-default)' }}
                  >
                    <td className="py-3 px-3 font-semibold">{row.cohort}</td>
                    <td className="py-3 px-3" style={{ color: 'var(--rl-text-secondary)' }}>
                      {row.lead}
                    </td>
                    <td className="py-3 px-3 font-mono">{row.seats}</td>
                    <td className="py-3 px-3 font-mono" style={{ color: 'var(--rl-on-device-fg)' }}>
                      {row.quota}
                    </td>
                    <td className="py-3 px-3 text-right">
                      <Badge tone="on-device">Zero-Egress</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Card className="lg:col-span-4 p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-semibold">RBAC &amp; Sovereign Guardrails</h2>
            <Lock className="w-4 h-4" style={{ color: 'var(--rl-primary)' }} aria-hidden="true" />
          </div>
          <div className="space-y-2.5 text-xs">
            {[
              { role: 'Institution Admin', scope: 'Quotas, SIEM logs, SSO/SAML — No student vault read' },
              { role: 'Faculty Lead', scope: 'Cohort diagnostic aggregates & rubric authoring' },
              { role: 'Student Scholar', scope: 'Full OPFS vault ownership & .RL-DUMP export' },
            ].map((item) => (
              <div
                key={item.role}
                style={{
                  backgroundColor: 'var(--rl-surface-low)',
                  border: '1px solid var(--rl-border-default)',
                }}
                className="p-3 rounded-[8px] space-y-1"
              >
                <div className="font-semibold">{item.role}</div>
                <div style={{ color: 'var(--rl-text-secondary)' }}>{item.scope}</div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
