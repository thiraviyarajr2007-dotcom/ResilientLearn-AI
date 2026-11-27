import { useState } from 'react';
import { Cloud, Cpu, Database, FileText, GitBranch, Lock, Wifi, WifiOff } from 'lucide-react';
import { useAdaptiveQuality } from '../../hooks/useAdaptiveQuality';
import { Badge } from '../ui/Badge';
import { Card } from '../ui/Card';

type CoreNodeId = 'on-device' | 'cloud' | 'sources' | 'dna' | 'offline';

interface CoreNodeSpec {
  id: CoreNodeId;
  label: string;
  role: string;
  x: number;
  y: number;
  detail: string;
  accent: string;
}

const CORE_NODES: CoreNodeSpec[] = [
  {
    id: 'on-device',
    label: 'On-Device AI',
    role: 'Zero-Egress Runtime',
    x: 110,
    y: 64,
    detail: 'Executes locally when browser prompt/SLM runtime is available. Zero bytes leave the device.',
    accent: 'var(--rl-on-device-fg)',
  },
  {
    id: 'cloud',
    label: 'Cloud AI',
    role: 'Firebase AI Logic',
    x: 330,
    y: 64,
    detail: 'Opt-in Gemini synthesis via Firebase AI Logic when online and explicit cloud consent is granted.',
    accent: 'var(--rl-cloud-fg)',
  },
  {
    id: 'sources',
    label: 'Source Docs',
    role: 'BM25 + SHA-256',
    x: 90,
    y: 214,
    detail: 'Local PDF, Markdown, and note chunks indexed with page & character offsets for grounded citations.',
    accent: 'var(--rl-primary-subtle-fg)',
  },
  {
    id: 'dna',
    label: 'Knowledge DNA',
    role: 'Evidence Graph',
    x: 220,
    y: 244,
    detail: 'Sparse adjacency-list concept topology driven strictly by quiz attempts and FSRS-4.5 reviews.',
    accent: 'var(--rl-primary-subtle-fg)',
  },
  {
    id: 'offline',
    label: 'Offline Storage',
    role: 'OPFS + IndexedDB',
    x: 350,
    y: 214,
    detail: 'Persistent local vault and FIFO idempotent sync queue for uninterrupted study offline.',
    accent: 'var(--rl-on-device-fg)',
  },
];

export function HybridCoreInteractive() {
  const { tier, isPageVisible } = useAdaptiveQuality();
  const [selectedId, setSelectedId] = useState<CoreNodeId>('on-device');
  const [simOnline, setSimOnline] = useState(true);
  const [simLocalOnly, setSimLocalOnly] = useState(false);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const selected = CORE_NODES.find((n) => n.id === selectedId) ?? CORE_NODES[0];
  const cloudActive = simOnline && !simLocalOnly;
  const allowMotion = tier !== 'reduced' && tier !== 'low' && isPageVisible;

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!allowMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 6;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * -6;
    setTilt({ x: nx, y: ny });
  };

  const renderIcon = (id: CoreNodeId) => {
    switch (id) {
      case 'on-device':
        return <Cpu className="w-4 h-4" aria-hidden="true" />;
      case 'cloud':
        return <Cloud className="w-4 h-4" aria-hidden="true" />;
      case 'sources':
        return <FileText className="w-4 h-4" aria-hidden="true" />;
      case 'dna':
        return <GitBranch className="w-4 h-4" aria-hidden="true" />;
      case 'offline':
        return <Database className="w-4 h-4" aria-hidden="true" />;
    }
  };

  return (
    <Card
      padding="lg"
      className="space-y-4 overflow-hidden"
      onPointerMove={handlePointerMove}
      onPointerLeave={() => setTilt({ x: 0, y: 0 })}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Badge tone="primary">Architecture Simulation</Badge>
          <span className="text-xs font-mono" style={{ color: 'var(--rl-text-muted)' }}>
            Interactive Hybrid Core
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSimOnline((v) => !v)}
            className="px-2.5 py-1 rounded-[8px] text-xs font-medium flex items-center gap-1.5 cursor-pointer"
            style={{
              backgroundColor: 'var(--rl-surface-low)',
              border: '1px solid var(--rl-border-default)',
              color: simOnline ? 'var(--rl-on-device-fg)' : 'var(--rl-warning-fg)',
            }}
          >
            {simOnline ? <Wifi className="w-3.5 h-3.5" aria-hidden="true" /> : <WifiOff className="w-3.5 h-3.5" aria-hidden="true" />}
            {simOnline ? 'Simulated: Online' : 'Simulated: Offline'}
          </button>

          <button
            type="button"
            onClick={() => setSimLocalOnly((v) => !v)}
            className="px-2.5 py-1 rounded-[8px] text-xs font-medium flex items-center gap-1.5 cursor-pointer"
            style={{
              backgroundColor: simLocalOnly ? 'var(--rl-on-device-bg)' : 'var(--rl-surface-low)',
              border: '1px solid var(--rl-border-default)',
              color: simLocalOnly ? 'var(--rl-on-device-fg)' : 'var(--rl-text-secondary)',
            }}
          >
            <Lock className="w-3.5 h-3.5" aria-hidden="true" />
            {simLocalOnly ? 'Policy: Local-Only' : 'Policy: Hybrid Auto'}
          </button>
        </div>
      </div>

      {/* Interactive SVG Topology */}
      <div
        className="relative rounded-[12px] p-3 transition-transform duration-200"
        style={{
          backgroundColor: 'var(--rl-surface-low)',
          border: '1px solid var(--rl-border-default)',
          transform: allowMotion
            ? `perspective(900px) rotateX(${tilt.y}deg) rotateY(${tilt.x}deg)`
            : undefined,
        }}
      >
        <svg viewBox="0 0 440 280" className="w-full h-56 select-none" role="img" aria-label="Interactive Hybrid Intelligence Core topology">
          {/* Edges from central Arbiter (220, 140) */}
          {CORE_NODES.map((node) => {
            const isCloudBlocked = node.id === 'cloud' && !cloudActive;
            const isSelected = node.id === selectedId;
            return (
              <line
                key={node.id}
                x1={220}
                y1={136}
                x2={node.x}
                y2={node.y}
                stroke={isCloudBlocked ? 'var(--rl-border-default)' : node.accent}
                strokeWidth={isSelected ? 2.5 : 1.5}
                strokeDasharray={isCloudBlocked ? '4 4' : undefined}
                opacity={isCloudBlocked ? 0.35 : isSelected ? 1 : 0.65}
              />
            );
          })}

          {/* Central Arbiter Hub */}
          <g transform="translate(220, 136)">
            <circle r="32" fill="var(--rl-surface)" stroke="var(--rl-primary)" strokeWidth="2" />
            <text
              textAnchor="middle"
              dy="-2"
              fill="var(--rl-text-primary)"
              fontSize="10"
              fontWeight="700"
            >
              ARBITER
            </text>
            <text
              textAnchor="middle"
              dy="11"
              fill="var(--rl-text-muted)"
              fontSize="8"
            >
              {cloudActive ? 'HYBRID' : 'LOCAL'}
            </text>
          </g>

          {/* Interactive Peripheral Nodes */}
          {CORE_NODES.map((node) => {
            const isSelected = node.id === selectedId;
            const isCloudBlocked = node.id === 'cloud' && !cloudActive;
            return (
              <g
                key={node.id}
                transform={`translate(${node.x}, ${node.y})`}
                onClick={() => setSelectedId(node.id)}
                className="cursor-pointer"
                role="button"
                tabIndex={0}
                aria-label={`Inspect ${node.label}`}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedId(node.id);
                  }
                }}
              >
                <rect
                  x="-54"
                  y="-20"
                  width="108"
                  height="40"
                  rx="10"
                  fill="var(--rl-surface)"
                  stroke={isSelected ? node.accent : 'var(--rl-border-strong)'}
                  strokeWidth={isSelected ? 2 : 1}
                  opacity={isCloudBlocked ? 0.45 : 1}
                />
                <text
                  textAnchor="middle"
                  dy="-2"
                  fill="var(--rl-text-primary)"
                  fontSize="10"
                  fontWeight="600"
                >
                  {node.label}
                </text>
                <text
                  textAnchor="middle"
                  dy="11"
                  fill="var(--rl-text-muted)"
                  fontSize="8"
                >
                  {isCloudBlocked ? 'Blocked / Offline' : node.role}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Selected Node Inspector */}
      <div
        style={{
          backgroundColor: 'var(--rl-surface-low)',
          border: '1px solid var(--rl-border-default)',
        }}
        className="p-3.5 rounded-[10px] flex items-start gap-3"
      >
        <div
          style={{
            backgroundColor: 'var(--rl-primary-subtle)',
            color: selected.accent,
          }}
          className="w-8 h-8 rounded-[8px] flex items-center justify-center shrink-0"
        >
          {renderIcon(selected.id)}
        </div>
        <div className="space-y-0.5 min-w-0">
          <div className="text-xs font-semibold">
            {selected.label} <span className="font-mono font-normal" style={{ color: 'var(--rl-text-muted)' }}>• {selected.role}</span>
          </div>
          <p className="text-xs" style={{ color: 'var(--rl-text-secondary)' }}>
            {selected.detail}
          </p>
        </div>
      </div>
    </Card>
  );
}
