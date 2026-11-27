import { CloudLightning, Lock, ShieldCheck } from 'lucide-react';
import { Badge } from './Badge';

export function ExecutionBadge({
  mode,
  label,
}: {
  mode: 'on-device' | 'cloud' | 'airgap';
  label?: string;
}) {
  if (mode === 'on-device') {
    return (
      <Badge tone="on-device" pill>
        <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>{label ?? 'On-Device AI'}</span>
      </Badge>
    );
  }
  if (mode === 'cloud') {
    return (
      <Badge tone="cloud" pill>
        <CloudLightning className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>{label ?? 'Cloud AI'}</span>
      </Badge>
    );
  }
  return (
    <Badge tone="on-device" pill>
      <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>{label ?? 'Zero-Egress Lock'}</span>
    </Badge>
  );
}
