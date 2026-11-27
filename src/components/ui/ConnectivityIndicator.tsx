import { AlertTriangle, Wifi, WifiOff } from 'lucide-react';
import { useAppState } from '../../context/AppStateContext';

export function ConnectivityIndicator({ interactive = true }: { interactive?: boolean }) {
  const { connectivity, setConnectivity, zeroEgressActive, pushToast } = useAppState();

  const handleCycle = () => {
    if (!interactive) return;
    const next =
      connectivity === 'online' ? 'offline' : connectivity === 'offline' ? 'degraded' : 'online';
    setConnectivity(next);
    pushToast({
      title: `Connectivity simulated: ${next.toUpperCase()}`,
      description:
        next === 'offline'
          ? 'Local-only workspace mode active. Cached sources remain accessible.'
          : next === 'degraded'
            ? 'High-latency network detected; routing prefers on-device inference.'
            : 'Hybrid mode available when cloud opt-in is enabled.',
      variant: next === 'offline' ? 'warning' : 'info',
    });
  };

  const config =
    connectivity === 'offline'
      ? {
          icon: <WifiOff className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />,
          label: 'Offline • Local Store',
          bg: 'var(--rl-warning-bg)',
          fg: 'var(--rl-warning-fg)',
          border: 'var(--rl-warning-border)',
          dot: 'var(--rl-warning-brand)',
        }
      : connectivity === 'degraded'
        ? {
            icon: <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />,
            label: 'Degraded • Edge Preferred',
            bg: 'var(--rl-warning-bg)',
            fg: 'var(--rl-warning-fg)',
            border: 'var(--rl-warning-border)',
            dot: 'var(--rl-warning-brand)',
          }
        : {
            icon: <Wifi className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />,
            label: zeroEgressActive ? 'Online • Zero-Egress Locked' : 'Hybrid Mode: Online',
            bg: 'var(--rl-on-device-bg)',
            fg: 'var(--rl-on-device-fg)',
            border: 'var(--rl-on-device-border)',
            dot: 'var(--rl-on-device-brand)',
          };

  return (
    <button
      type="button"
      onClick={handleCycle}
      title={interactive ? 'Click to preview Online / Offline / Degraded workspace states' : undefined}
      aria-label={`Connectivity status: ${config.label}`}
      style={{
        backgroundColor: config.bg,
        color: config.fg,
        border: `1px solid ${config.border}`,
      }}
      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium whitespace-nowrap transition-opacity hover:opacity-90 cursor-pointer"
    >
      <span
        className="w-1.5 h-1.5 rounded-full shrink-0"
        style={{ backgroundColor: config.dot }}
        aria-hidden="true"
      />
      {config.icon}
      <span>{config.label}</span>
    </button>
  );
}
