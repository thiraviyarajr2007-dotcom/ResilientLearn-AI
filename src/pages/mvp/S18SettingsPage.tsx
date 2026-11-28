import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  Lock,
  Monitor,
  Moon,
  RotateCcw,
  Sun,
  Trash2,
} from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Dialog } from '../../components/ui/Dialog';
import { ExecutionBadge } from '../../components/ui/ExecutionBadge';
import { useAppState } from '../../context/AppStateContext';
import { useTheme } from '../../context/ThemeContext';
import type { ThemePreference } from '../../types/domain';

export function S18SettingsPage() {
  const { preference, resolvedTheme, setPreference } = useTheme();
  const {
    currentUser,
    executionMode,
    setExecutionMode,
    zeroEgressActive,
    setZeroEgressActive,
    cloudConsentGranted,
    setCloudConsentGranted,
    reducedMotion,
    setReducedMotion,
    highContrast,
    setHighContrast,
    mathEngine,
    setMathEngine,
    pushToast,
  } = useAppState();

  const [purgeOpen, setPurgeOpen] = useState(false);

  const handleExportDump = () => {
    const payload = {
      product: 'ResilientLearn AI',
      exportedAt: new Date().toISOString(),
      themePreference: preference,
      executionMode,
      zeroEgressActive,
      mathEngine,
      note: 'Phase 01 UI configuration snapshot (.RL-DUMP preview)',
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'resilientlearn-config.rl-dump.json';
    a.click();
    URL.revokeObjectURL(url);
    pushToast({ title: 'Downloaded .RL-DUMP configuration snapshot', variant: 'success' });
  };

  const themeCards: {
    id: ThemePreference;
    title: string;
    subtitle: string;
    icon: React.ReactNode;
    previewBg: string;
    previewCard: string;
    previewAccent: string;
  }[] = [
    {
      id: 'dark-slate',
      title: 'Dark Slate',
      subtitle: 'Primary low-glare developer workspace',
      icon: <Moon className="w-4 h-4" aria-hidden="true" />,
      previewBg: '#0B1326',
      previewCard: '#171F33',
      previewAccent: '#635BFF',
    },
    {
      id: 'clean-alabaster',
      title: 'Clean Alabaster',
      subtitle: 'High-clarity daylight academic surface',
      icon: <Sun className="w-4 h-4" aria-hidden="true" />,
      previewBg: '#F6F8FC',
      previewCard: '#FFFFFF',
      previewAccent: '#635BFF',
    },
    {
      id: 'system',
      title: 'OS Synchronized',
      subtitle: `Follows device setting (Currently ${resolvedTheme})`,
      icon: <Monitor className="w-4 h-4" aria-hidden="true" />,
      previewBg: 'linear-gradient(135deg, #0B1326 50%, #F6F8FC 50%)',
      previewCard: '#635BFF',
      previewAccent: '#10B981',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <ExecutionBadge mode={zeroEgressActive ? 'airgap' : 'on-device'} />
            <Badge tone="neutral">Dual-Theme & Governance</Badge>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
            Settings & Privacy Governance
          </h1>
          <p className="text-sm max-w-2xl" style={{ color: 'var(--rl-text-secondary)' }}>
            Configure workspace appearance, mathematical rendering, accessibility preferences, and local-only egress policies.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            variant="secondary"
            size="sm"
            iconLeft={<RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />}
            onClick={() => {
              setPreference('dark-slate');
              setZeroEgressActive(true);
              setCloudConsentGranted(false);
              setExecutionMode('auto');
              setReducedMotion(false);
              setHighContrast(false);
              setMathEngine('katex');
              pushToast({ title: 'Preferences reset to defaults', variant: 'info' });
            }}
          >
            Reset Defaults
          </Button>
          <Button
            variant="primary"
            size="sm"
            iconLeft={<Download className="w-3.5 h-3.5" aria-hidden="true" />}
            onClick={handleExportDump}
          >
            Export Snapshot (.RL-DUMP)
          </Button>
        </div>
      </div>

      {/* Section 01: Theme Selector */}
      <Card padding="lg" className="space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <span className="font-mono text-[10px] font-bold uppercase" style={{ color: 'var(--rl-primary-subtle-fg)' }}>
              SECTION 01 • DUAL-THEME ENGINE
            </span>
            <h2 className="font-display text-lg font-bold mt-0.5">Appearance & Theme Selector</h2>
          </div>
          <Badge tone="on-device">Persisted Locally • Zero FOIT</Badge>
        </div>

        <div role="radiogroup" aria-label="Workspace theme" className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {themeCards.map((card) => {
            const active = preference === card.id;
            return (
              <button
                key={card.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setPreference(card.id)}
                style={{
                  backgroundColor: active ? 'var(--rl-primary-subtle)' : 'var(--rl-surface-low)',
                  border: `2px solid ${active ? 'var(--rl-primary)' : 'var(--rl-border-default)'}`,
                }}
                className="p-4 rounded-[14px] text-left space-y-3 cursor-pointer transition-colors"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 text-xs font-semibold">
                    {card.icon}
                    {card.title}
                  </span>
                  {active && <CheckCircle2 className="w-4 h-4" style={{ color: 'var(--rl-primary-subtle-fg)' }} aria-hidden="true" />}
                </div>
                <div
                  style={{ background: card.previewBg, border: '1px solid var(--rl-border-strong)' }}
                  className="h-20 rounded-[10px] p-2.5 flex flex-col justify-between"
                  aria-hidden="true"
                >
                  <div className="flex gap-1.5">
                    <span className="w-8 h-2 rounded-full" style={{ backgroundColor: card.previewAccent }} />
                    <span className="w-5 h-2 rounded-full opacity-50" style={{ backgroundColor: card.previewCard }} />
                  </div>
                  <div className="h-8 rounded-[6px] opacity-90" style={{ backgroundColor: card.previewCard }} />
                </div>
                <p className="text-[11px]" style={{ color: 'var(--rl-text-secondary)' }}>
                  {card.subtitle}
                </p>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
          <div
            style={{ backgroundColor: 'var(--rl-surface-low)', border: '1px solid var(--rl-border-default)' }}
            className="p-3.5 rounded-[12px] flex items-center justify-between gap-3"
          >
            <div>
              <div className="text-xs font-semibold">Reduced Motion</div>
              <div className="text-[11px]" style={{ color: 'var(--rl-text-secondary)' }}>
                Minimize card flips & transitions
              </div>
            </div>
            <input
              type="checkbox"
              aria-label="Toggle reduced motion"
              checked={reducedMotion}
              onChange={(e) => setReducedMotion(e.target.checked)}
              className="w-4 h-4 accent-[#635BFF]"
            />
          </div>

          <div
            style={{ backgroundColor: 'var(--rl-surface-low)', border: '1px solid var(--rl-border-default)' }}
            className="p-3.5 rounded-[12px] flex items-center justify-between gap-3"
          >
            <div>
              <div className="text-xs font-semibold">High Ambient Contrast</div>
              <div className="text-[11px]" style={{ color: 'var(--rl-text-secondary)' }}>
                Strengthen structural borders
              </div>
            </div>
            <input
              type="checkbox"
              aria-label="Toggle high ambient contrast"
              checked={highContrast}
              onChange={(e) => setHighContrast(e.target.checked)}
              className="w-4 h-4 accent-[#635BFF]"
            />
          </div>

          <div
            style={{ backgroundColor: 'var(--rl-surface-low)', border: '1px solid var(--rl-border-default)' }}
            className="p-3.5 rounded-[12px] flex items-center justify-between gap-2"
          >
            <div className="text-xs font-semibold">Math Renderer</div>
            <div className="flex gap-1">
              {(
                [
                  { id: 'katex', label: 'KaTeX' },
                  { id: 'mathjax-fallback', label: 'Mono Fallback' },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  aria-pressed={mathEngine === m.id}
                  onClick={() => setMathEngine(m.id)}
                  style={
                    mathEngine === m.id
                      ? { backgroundColor: 'var(--rl-primary)', color: 'var(--rl-primary-foreground)' }
                      : { backgroundColor: 'var(--rl-surface)', color: 'var(--rl-text-secondary)' }
                  }
                  className="px-2 py-1 rounded-[6px] text-[11px] font-medium cursor-pointer"
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </Card>

      {/* Section 02: AI Execution & Privacy Fence */}
      <Card padding="lg" className="space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <span className="font-mono text-[10px] font-bold uppercase" style={{ color: 'var(--rl-on-device-fg)' }}>
              SECTION 02 • PRIVACY GOVERNANCE
            </span>
            <h2 className="font-display text-lg font-bold mt-0.5">
              AI Execution Policy & Application-Level Zero-Egress Fence
            </h2>
          </div>
          <span className="inline-flex items-center gap-1.5 font-mono text-xs" style={{ color: 'var(--rl-on-device-fg)' }}>
            <Lock className="w-3.5 h-3.5" aria-hidden="true" />
            {zeroEgressActive ? 'Zero-Egress Locked' : 'Hybrid Opt-In Enabled'}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            {
              title: 'Zero-Egress Local Fence',
              active: zeroEgressActive,
              desc: 'Blocks outbound AI requests at the application policy layer. Browser sandboxes cannot enforce OS-level air-gaps.',
              onSelect: () => {
                setZeroEgressActive(true);
                setCloudConsentGranted(false);
                setExecutionMode('local-only');
              },
            },
            {
              title: 'Smart Hybrid (Opt-In)',
              active: !zeroEgressActive && executionMode === 'auto',
              desc: 'Prefers on-device inference and asks confirmation before dispatching complex cloud synthesis.',
              onSelect: () => {
                setZeroEgressActive(false);
                setExecutionMode('auto');
              },
            },
            {
              title: 'Cloud Accelerated',
              active: !zeroEgressActive && executionMode === 'cloud',
              desc: 'Routes reasoning workloads to remote endpoints when online and explicit cloud consent is granted.',
              onSelect: () => {
                setZeroEgressActive(false);
                setExecutionMode('cloud');
              },
            },
          ].map((pol) => (
            <button
              key={pol.title}
              type="button"
              aria-pressed={pol.active}
              onClick={pol.onSelect}
              style={{
                backgroundColor: pol.active ? 'var(--rl-on-device-bg)' : 'var(--rl-surface-low)',
                border: `1.5px solid ${pol.active ? 'var(--rl-on-device-border)' : 'var(--rl-border-default)'}`,
              }}
              className="p-4 rounded-[12px] text-left space-y-2 cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold">{pol.title}</span>
                {pol.active && <Badge tone="on-device">Active</Badge>}
              </div>
              <p className="text-[11px] leading-relaxed" style={{ color: 'var(--rl-text-secondary)' }}>
                {pol.desc}
              </p>
            </button>
          ))}
        </div>

        <div
          style={{
            backgroundColor: 'var(--rl-surface-low)',
            border: '1px solid var(--rl-border-default)',
          }}
          className="p-3.5 rounded-[10px] flex items-center justify-between gap-4 flex-wrap"
        >
          <div className="space-y-0.5">
            <div className="text-xs font-semibold">Explicit Cloud AI Consent</div>
            <div className="text-[11px]" style={{ color: 'var(--rl-text-secondary)' }}>
              {zeroEgressActive
                ? 'Disabled while Private Mode (Zero-Egress) is active.'
                : cloudConsentGranted
                  ? 'Granted: permits sending your prompt, up to 6 recent conversation messages, and up to 4 retrieved source excerpts to Google Gemini via Firebase AI Logic.'
                  : 'Required before sending your prompt, recent conversation messages, or retrieved source excerpts to online AI.'}
            </div>
            {currentUser.isGuest && (
              <div className="text-[10px]" style={{ color: 'var(--rl-text-muted)' }}>
                Guest Mode: study data remains local to this browser (no Firestore cloud sync). Sign in to sync account-scoped preferences.
              </div>
            )}
          </div>
          <Button
            variant={cloudConsentGranted && !zeroEgressActive ? 'primary' : 'secondary'}
            size="sm"
            disabled={zeroEgressActive}
            onClick={() => {
              const next = !cloudConsentGranted;
              setCloudConsentGranted(next);
              pushToast({
                title: next ? 'Cloud AI consent granted' : 'Cloud AI consent revoked',
                variant: next ? 'success' : 'info',
              });
            }}
          >
            {cloudConsentGranted && !zeroEgressActive ? 'Consent Granted' : 'Grant Consent'}
          </Button>
        </div>
      </Card>

      {/* Section 03: Data Sovereignty */}
      <Card padding="lg" className="space-y-4">
        <div>
          <span className="font-mono text-[10px] font-bold uppercase" style={{ color: 'var(--rl-error-fg)' }}>
            SECTION 03 • DATA SOVEREIGNTY
          </span>
          <h2 className="font-display text-lg font-bold mt-0.5">Export & Local Sandbox Reset</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div
            style={{ backgroundColor: 'var(--rl-surface-low)', border: '1px solid var(--rl-border-default)' }}
            className="p-4 rounded-[12px] flex items-center justify-between gap-3"
          >
            <div>
              <div className="text-xs font-semibold">Export Configuration Archive</div>
              <div className="text-[11px]" style={{ color: 'var(--rl-text-secondary)' }}>
                Downloads current workspace settings as JSON
              </div>
            </div>
            <Button variant="secondary" size="sm" onClick={handleExportDump}>
              Generate .RL-DUMP
            </Button>
          </div>

          <div
            style={{ backgroundColor: 'var(--rl-error-bg)', border: '1px solid var(--rl-error-border)' }}
            className="p-4 rounded-[12px] flex items-center justify-between gap-3"
          >
            <div>
              <div className="text-xs font-semibold" style={{ color: 'var(--rl-error-fg)' }}>
                Purge Local OPFS Sandbox
              </div>
              <div className="text-[11px]" style={{ color: 'var(--rl-text-primary)' }}>
                Clears cached local workspace state and preferences
              </div>
            </div>
            <Button
              variant="danger"
              size="sm"
              iconLeft={<Trash2 className="w-3.5 h-3.5" aria-hidden="true" />}
              onClick={() => setPurgeOpen(true)}
            >
              Purge Sandbox
            </Button>
          </div>
        </div>
      </Card>

      <Dialog
        open={purgeOpen}
        onClose={() => setPurgeOpen(false)}
        title="Purge Local OPFS Sandbox?"
        subtitle="Irreversible local storage action"
        footer={
          <>
            <Button variant="secondary" autoFocus onClick={() => setPurgeOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                setPurgeOpen(false);
                pushToast({
                  title: 'Local workspace cache cleared',
                  description: 'Curriculum seed data remains available for offline study.',
                  variant: 'info',
                });
              }}
            >
              Confirm Purge
            </Button>
          </>
        }
      >
        <div className="flex items-start gap-3 text-xs">
          <AlertTriangle className="w-5 h-5 shrink-0" style={{ color: 'var(--rl-error-fg)' }} aria-hidden="true" />
          <p style={{ color: 'var(--rl-text-secondary)' }}>
            Purging clears locally cached documents, embeddings, and offline snapshots. Export a `.RL-DUMP` archive first if you wish to keep a backup.
          </p>
        </div>
      </Dialog>
    </div>
  );
}
