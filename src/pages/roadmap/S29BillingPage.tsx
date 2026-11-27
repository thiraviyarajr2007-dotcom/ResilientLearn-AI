import {
  CheckCircle2,
  CreditCard,
  Lock,
  Receipt,
  Rocket,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useAppState } from '../../context/AppStateContext';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { ExecutionBadge } from '../../components/ui/ExecutionBadge';
import { PageHeader } from '../../components/ui/PageHeader';

export function S29BillingPage() {
  const { pushToast } = useAppState();

  return (
    <div className="space-y-6">
      <PageHeader
        title="S29 — Subscription & Billing: Sovereign Licensing"
        description="Tiered pricing concepts for learners, researchers, and universities. Local on-device capabilities remain free."
        badges={
          <>
            <ExecutionBadge mode="on-device" label="Zero Cloud-Lock Guarantee" />
            <Badge tone="primary">Proposed Commercial Model (v3.0)</Badge>
          </>
        }
        actions={
          <>
            <Button
              variant="secondary"
              iconLeft={<Receipt className="w-4 h-4" aria-hidden="true" />}
              onClick={() =>
                pushToast({
                  title: 'Tax Invoices (Concept)',
                  description: 'Billing & invoicing workflows are not active in Phase 01.',
                  variant: 'info',
                })
              }
            >
              Tax Invoices
            </Button>
            <Button
              variant="secondary"
              iconLeft={<CreditCard className="w-4 h-4" aria-hidden="true" />}
              onClick={() =>
                pushToast({
                  title: 'Payment Methods (Concept)',
                  description: 'Commercial checkout is a planned v3.0 feature.',
                  variant: 'info',
                })
              }
            >
              Payment Methods
            </Button>
          </>
        }
      />

      {/* 3-Tier Pricing Matrix */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
        {/* Tier 1: Personal Scholar */}
        <Card className="p-6 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--rl-on-device-fg)' }}>
                Tier 01 • Local-First
              </span>
              <Badge tone="on-device">Air-Gapped</Badge>
            </div>
            <div>
              <h2 className="font-display text-xl font-bold">Personal Scholar</h2>
              <p className="text-xs mt-1" style={{ color: 'var(--rl-text-secondary)' }}>
                Self-directed students &amp; privacy-first learners needing robust air-gapped study workflows.
              </p>
            </div>
            <div className="flex items-baseline gap-1.5 py-2">
              <span className="font-display text-4xl font-bold">$0</span>
              <span className="text-xs" style={{ color: 'var(--rl-text-muted)' }}>
                / Forever Free
              </span>
            </div>
            <ul className="space-y-2.5 text-xs list-none m-0 p-0">
              {[
                '100% On-device WebGPU inference (Phi-3 Mini / Llama-3.2 3B)',
                'Unlimited offline OPFS persistent document storage',
                'Unlimited FSRS-4.5 adaptive flashcard reviews',
                'Local vector search (zero data leaves device)',
                'Zero telemetry, zero ads, zero vendor lock-in',
              ].map((feat) => (
                <li key={feat} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--rl-on-device-fg)' }} aria-hidden="true" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>
          <Button variant="secondary" disabled iconLeft={<Lock className="w-4 h-4" aria-hidden="true" />}>
            Current Active Plan
          </Button>
        </Card>

        {/* Tier 2: Research Pro */}
        <Card
          className="p-6 flex flex-col justify-between gap-6"
          style={{ border: '2px solid var(--rl-primary)' }}
        >
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--rl-primary)' }}>
                Tier 02 • Hybrid Engine
              </span>
              <Badge tone="primary">RECOMMENDED</Badge>
            </div>
            <div>
              <h2 className="font-display text-xl font-bold">Research Pro</h2>
              <p className="text-xs mt-1" style={{ color: 'var(--rl-text-secondary)' }}>
                Graduate researchers, doctoral scholars &amp; competitive exam candidates across devices.
              </p>
            </div>
            <div>
              <div className="flex items-baseline gap-1.5">
                <span className="font-display text-4xl font-bold">$14</span>
                <span className="text-xs" style={{ color: 'var(--rl-text-muted)' }}>
                  / month (Proposed)
                </span>
              </div>
              <span className="text-xs font-mono" style={{ color: 'var(--rl-on-device-fg)' }}>
                Billed annually ($144/yr • Save 15%)
              </span>
            </div>
            <ul className="space-y-2.5 text-xs list-none m-0 p-0">
              {[
                'Opt-in Cloud Frontier Fallback (Claude / Gemini Pro)',
                '100k+ token multi-book cross-synthesis & deep reasoning',
                'End-to-end encrypted cross-device sync & backup',
                'Automated mock examination & grading rubric generator',
                'Priority vector re-ranking & citation verification',
              ].map((feat) => (
                <li key={feat} className="flex items-start gap-2">
                  <Sparkles className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--rl-primary)' }} aria-hidden="true" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>
          <Button
            variant="primary"
            iconLeft={<Rocket className="w-4 h-4" aria-hidden="true" />}
            onClick={() =>
              pushToast({
                title: 'Research Pro Upgrade (v3.0 Concept)',
                description: 'Billing is not enabled in Phase 01 UI Foundation.',
                variant: 'info',
              })
            }
          >
            Upgrade to Research Pro
          </Button>
        </Card>

        {/* Tier 3: Campus & Enterprise */}
        <Card className="p-6 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--rl-cloud-fg)' }}>
                Tier 03 • Campus License
              </span>
              <Badge tone="cloud">FERPA / SOC-2</Badge>
            </div>
            <div>
              <h2 className="font-display text-xl font-bold">Campus &amp; Enterprise</h2>
              <p className="text-xs mt-1" style={{ color: 'var(--rl-text-secondary)' }}>
                Universities, research labs &amp; departments requiring sovereign VPC or air-gapped deployment.
              </p>
            </div>
            <div className="flex items-baseline gap-1.5 py-2">
              <span className="font-display text-3xl font-bold">Custom</span>
              <span className="text-xs" style={{ color: 'var(--rl-text-muted)' }}>
                / seat / semester
              </span>
            </div>
            <ul className="space-y-2.5 text-xs list-none m-0 p-0">
              {[
                'SSO / SAML 2.0 & campus directory provisioning',
                'Faculty Cohort Diagnostic Hub (S27) & Admin Console (S28)',
                'Dedicated campus inference cache nodes',
                'SIEM audit log export & data residency guarantees',
                'Guaranteed .RL-DUMP sovereign data off-ramping',
              ].map((feat) => (
                <li key={feat} className="flex items-start gap-2">
                  <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--rl-cloud-fg)' }} aria-hidden="true" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>
          <Button
            variant="secondary"
            onClick={() =>
              pushToast({
                title: 'Enterprise Licensing Inquiry (Concept)',
                description: 'Campus deployment inquiries are simulated in Phase 01.',
                variant: 'info',
              })
            }
          >
            Request Campus Quote
          </Button>
        </Card>
      </div>
    </div>
  );
}
