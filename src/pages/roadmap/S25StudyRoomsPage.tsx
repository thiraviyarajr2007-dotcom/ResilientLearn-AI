import { useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Cpu,
  KeyRound,
  Lock,
  MessageSquare,
  PlusCircle,
  Send,
  Shield,
  Timer,
  Users,
} from 'lucide-react';
import { useAppState } from '../../context/AppStateContext';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { ExecutionBadge } from '../../components/ui/ExecutionBadge';
import { LaTeXBlock } from '../../components/ui/LaTeXBlock';

type CanvasTab = 'canvas' | 'notes' | 'drill' | 'sources';

const POD_PEERS = [
  { id: 'p1', name: 'Alex Rivera (Host)', role: 'CS & ML', status: 'Proof Editor', ping: '9ms' },
  { id: 'p2', name: 'Maya Lin', role: 'Distributed Systems', status: 'Ready for Drill', ping: '11ms' },
  { id: 'p3', name: 'Devon Brooks', role: 'Applied Math', status: 'Ready for Drill', ping: '14ms' },
  { id: 'p4', name: 'Priya Nair', role: 'NLP Research', status: 'Reviewing §3.2', ping: '12ms' },
];

export function S25StudyRoomsPage() {
  const { pushToast } = useAppState();
  const [activeTab, setActiveTab] = useState<CanvasTab>('canvas');
  const [chatInput, setChatInput] = useState('');
  const [messages, setMessages] = useState([
    {
      id: 'm1',
      sender: 'Maya Lin',
      text: 'Verified the 1/√d_k variance proof against Vaswani §3.2. Ready for the 5-question sprint.',
      time: '21:42',
    },
    {
      id: 'm2',
      sender: 'Devon Brooks',
      text: 'Added the Cauchy-Schwarz bound note to the collaborative Markdown pane.',
      time: '21:44',
    },
  ]);

  const handleSend = () => {
    const trimmed = chatInput.trim();
    if (!trimmed) return;
    setMessages((prev) => [
      ...prev,
      { id: `m-${Date.now()}`, sender: 'Alex Rivera', text: trimmed, time: 'Now' },
    ]);
    setChatInput('');
  };

  return (
    <div className="space-y-6">
      {/* Header & Actions */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1.5 max-w-3xl">
          <div className="flex flex-wrap items-center gap-2">
            <ExecutionBadge mode="on-device" label="P2P WebRTC Mesh Concept" />
            <Badge tone="primary">Session Hash: 0x9f4a…e7b2</Badge>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
            S25 — Collaborative Study Rooms: Real-Time Socratic Pods
          </h1>
          <p className="text-sm" style={{ color: 'var(--rl-text-secondary)' }}>
            End-to-end encrypted peer study environments with shared LaTeX proof canvas, collaborative live notes, group diagnostic drills, and granular host moderation controls.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Button
            variant="secondary"
            iconLeft={<KeyRound className="w-4 h-4" aria-hidden="true" />}
            onClick={() =>
              pushToast({
                title: 'E2EE Passkey Prompt (Concept)',
                description: 'Peer-to-peer WebRTC room joining is planned for v3.0.',
                variant: 'info',
              })
            }
          >
            Join via E2EE Passkey
          </Button>
          <Button
            variant="primary"
            iconLeft={<PlusCircle className="w-4 h-4" aria-hidden="true" />}
            onClick={() =>
              pushToast({
                title: 'Study Pod Created (Preview)',
                description: 'Ephemeral X25519 room key generated in-memory.',
                variant: 'success',
              })
            }
          >
            Create New Study Pod
          </Button>
        </div>
      </div>

      {/* Top Metrics Bar (4 Cards) */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        <Card className="p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--rl-text-muted)' }}>
              Current Active Pod
            </span>
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: 'var(--rl-on-device-brand)' }} />
          </div>
          <div>
            <div className="font-display text-base font-semibold">CS-408 Distributed ML</div>
            <div className="text-xs font-medium mt-0.5" style={{ color: 'var(--rl-on-device-fg)' }}>
              4 / 6 Members Active • P2P WebRTC Mesh
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between text-xs font-mono" style={{ color: 'var(--rl-text-muted)' }}>
            <span>Mesh: Full Graph</span>
            <span style={{ color: 'var(--rl-text-primary)' }}>0 drops</span>
          </div>
        </Card>

        <Card className="p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--rl-text-muted)' }}>
              Privacy Architecture
            </span>
            <Shield className="w-4 h-4" style={{ color: 'var(--rl-on-device-fg)' }} aria-hidden="true" />
          </div>
          <div>
            <div className="font-display text-base font-semibold">Strict Zero-Cloud Egress</div>
            <div className="text-xs mt-0.5" style={{ color: 'var(--rl-text-secondary)' }}>
              Ephemeral Session Key • Device Memory Only
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between text-xs font-mono" style={{ color: 'var(--rl-text-muted)' }}>
            <span>X25519 Elliptic Key</span>
            <span style={{ color: 'var(--rl-on-device-fg)' }}>Active In-RAM</span>
          </div>
        </Card>

        <Card className="p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--rl-text-muted)' }}>
              Synchronized Context
            </span>
            <BookOpen className="w-4 h-4" style={{ color: 'var(--rl-cloud-fg)' }} aria-hidden="true" />
          </div>
          <div>
            <div className="font-display text-base font-semibold">3 Grounded Sources Synced</div>
            <div className="text-xs mt-0.5" style={{ color: 'var(--rl-text-secondary)' }}>
              Vaswani 2017, Goodfellow Ch.6, MIT 6.824
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between text-xs font-mono" style={{ color: 'var(--rl-text-muted)' }}>
            <span>Local Embeddings Hash</span>
            <span style={{ color: 'var(--rl-cloud-fg)' }}>sha256-OK</span>
          </div>
        </Card>

        <Card className="p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--rl-text-muted)' }}>
              Group Diagnostic Drill
            </span>
            <Timer className="w-4 h-4" style={{ color: 'var(--rl-primary)' }} aria-hidden="true" />
          </div>
          <div>
            <div className="font-display text-base font-semibold">Active-Recall Sprint</div>
            <div className="text-xs font-medium mt-0.5" style={{ color: 'var(--rl-primary)' }}>
              Commencing in 11m 42s • 5 Questions
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between text-xs font-mono" style={{ color: 'var(--rl-text-muted)' }}>
            <span>Readiness: 3 / 4 Confirmed</span>
            <span style={{ color: 'var(--rl-on-device-fg)' }}>75% Ready</span>
          </div>
        </Card>
      </div>

      {/* Main Split Area */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Stage (8 cols) */}
        <Card className="lg:col-span-8 p-0 overflow-hidden">
          <div
            style={{
              backgroundColor: 'var(--rl-surface-low)',
              borderBottom: '1px solid var(--rl-border-default)',
            }}
            className="px-4 py-2.5 flex flex-wrap items-center justify-between gap-2"
          >
            <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Study pod stage">
              {[
                { id: 'canvas' as const, label: 'Shared Derivation Canvas' },
                { id: 'notes' as const, label: 'Collaborative Live Notes' },
                { id: 'drill' as const, label: 'Group Drill Queue' },
                { id: 'sources' as const, label: 'Shared Source Deck' },
              ].map((tab) => {
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveTab(tab.id)}
                    className="px-3 py-1.5 rounded-[8px] text-xs font-semibold transition-colors cursor-pointer"
                    style={
                      active
                        ? {
                            backgroundColor: 'var(--rl-primary-subtle)',
                            color: 'var(--rl-primary-subtle-fg)',
                          }
                        : { color: 'var(--rl-text-secondary)' }
                    }
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
            <span className="text-[11px] font-mono flex items-center gap-1" style={{ color: 'var(--rl-on-device-fg)' }}>
              <Lock className="w-3 h-3" aria-hidden="true" /> E2EE Synced
            </span>
          </div>

          <div className="p-5 space-y-4">
            {activeTab === 'canvas' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="font-display text-base font-semibold">
                      Scaled Dot-Product Attention — Variance Proof
                    </h2>
                    <p className="text-xs" style={{ color: 'var(--rl-text-secondary)' }}>
                      Co-authored by Alex Rivera &amp; Devon Brooks • Grounded in Vaswani et al. (2017) §3.2.1
                    </p>
                  </div>
                  <Badge tone="on-device">LaTeX Sync Active</Badge>
                </div>
                <div
                  style={{
                    backgroundColor: 'var(--rl-surface-low)',
                    border: '1px solid var(--rl-border-default)',
                  }}
                  className="p-4 rounded-[12px]"
                >
                  <LaTeXBlock
                    math={
                      '\\text{Attention}(Q, K, V) = \\text{softmax}\\left(\\frac{QK^T}{\\sqrt{d_k}}\\right)V, \\quad \\text{Var}(q \\cdot k) = \\sum_{i=1}^{d_k} \\text{Var}(q_i k_i) = d_k'
                    }
                    displayMode
                  />
                </div>
                <p className="text-xs leading-relaxed" style={{ color: 'var(--rl-text-secondary)' }}>
                  Dividing by √d_k normalizes dot-product variance back to 1, preventing softmax gradients from saturating into near-zero regions for large d_k.
                </p>
              </div>
            )}

            {activeTab === 'notes' && (
              <div className="space-y-3">
                <h2 className="font-display text-base font-semibold">Collaborative Markdown Notes</h2>
                <pre
                  style={{
                    backgroundColor: 'var(--rl-surface-low)',
                    border: '1px solid var(--rl-border-default)',
                    color: 'var(--rl-text-primary)',
                  }}
                  className="p-4 rounded-[12px] font-mono text-xs overflow-x-auto whitespace-pre-wrap"
                >
{`# CS-408 Pod Notes — Attention & Consensus
- [Alex] Verified softmax temperature scaling invariant at d_k = 64.
- [Maya] Cross-linked Raft ReadIndex heartbeat quorum with Paxos Phase 2a.
- [Devon] Added FSRS-4.5 review tag #attention-variance for group drill.`}
                </pre>
              </div>
            )}

            {activeTab === 'drill' && (
              <div className="space-y-3">
                <h2 className="font-display text-base font-semibold">Upcoming Group Active-Recall Sprint</h2>
                <div className="space-y-2">
                  {[
                    'Q1: Derive Var(q · k) for unit-variance independent components.',
                    'Q2: Explain why masking occurs before softmax in decoder self-attention.',
                    'Q3: Compare KV-cache memory complexity across MHA vs. GQA.',
                  ].map((q) => (
                    <div
                      key={q}
                      style={{
                        backgroundColor: 'var(--rl-surface-low)',
                        border: '1px solid var(--rl-border-default)',
                      }}
                      className="p-3 rounded-[8px] text-xs flex items-center justify-between gap-2"
                    >
                      <span>{q}</span>
                      <Badge tone="neutral">Queued</Badge>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'sources' && (
              <div className="space-y-2.5">
                <h2 className="font-display text-base font-semibold">Synchronized Local Source Deck</h2>
                {[
                  { title: 'Vaswani_Attention_All_You_Need.pdf', hash: 'sha256:4a91…c8f2', chunks: 48 },
                  { title: 'Goodfellow_Deep_Learning_Ch6.pdf', hash: 'sha256:91d0…3b14', chunks: 64 },
                  { title: 'MIT_6.824_Raft_Consensus.md', hash: 'sha256:7c22…9e01', chunks: 18 },
                ].map((src) => (
                  <div
                    key={src.title}
                    style={{
                      backgroundColor: 'var(--rl-surface-low)',
                      border: '1px solid var(--rl-border-default)',
                    }}
                    className="p-3 rounded-[8px] flex items-center justify-between gap-3"
                  >
                    <div>
                      <div className="text-xs font-semibold">{src.title}</div>
                      <div className="text-[11px] font-mono" style={{ color: 'var(--rl-text-muted)' }}>
                        {src.hash} • {src.chunks} chunks
                      </div>
                    </div>
                    <Badge tone="on-device">Verified</Badge>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Card>

        {/* Right Sidebar: Peers & Socratic Channel (4 cols) */}
        <div className="lg:col-span-4 space-y-4">
          <Card className="p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4" style={{ color: 'var(--rl-primary)' }} aria-hidden="true" />
                <h2 className="font-display text-sm font-semibold">Pod Members (4 / 6)</h2>
              </div>
              <Badge tone="on-device">Mesh Healthy</Badge>
            </div>
            <div className="space-y-2">
              {POD_PEERS.map((peer) => (
                <div
                  key={peer.id}
                  style={{
                    backgroundColor: 'var(--rl-surface-low)',
                    border: '1px solid var(--rl-border-default)',
                  }}
                  className="p-2.5 rounded-[8px] flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-semibold truncate">{peer.name}</div>
                    <div className="text-[11px] truncate" style={{ color: 'var(--rl-text-muted)' }}>
                      {peer.role} • {peer.status}
                    </div>
                  </div>
                  <span className="text-[11px] font-mono shrink-0" style={{ color: 'var(--rl-on-device-fg)' }}>
                    {peer.ping}
                  </span>
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MessageSquare className="w-4 h-4" style={{ color: 'var(--rl-on-device-fg)' }} aria-hidden="true" />
                <h2 className="font-display text-sm font-semibold">Socratic Pod Channel</h2>
              </div>
              <Cpu className="w-4 h-4" style={{ color: 'var(--rl-text-muted)' }} aria-hidden="true" />
            </div>

            <div className="space-y-2 max-h-52 overflow-y-auto rl-scroll pr-1">
              {messages.map((m) => (
                <div
                  key={m.id}
                  style={{
                    backgroundColor: 'var(--rl-surface-low)',
                    border: '1px solid var(--rl-border-default)',
                  }}
                  className="p-2.5 rounded-[8px] space-y-1"
                >
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-semibold">{m.sender}</span>
                    <span className="font-mono" style={{ color: 'var(--rl-text-muted)' }}>
                      {m.time}
                    </span>
                  </div>
                  <p className="text-xs" style={{ color: 'var(--rl-text-secondary)' }}>
                    {m.text}
                  </p>
                </div>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSend();
                }}
                placeholder="Share a proof step or question..."
                aria-label="Send message to pod channel"
                style={{
                  backgroundColor: 'var(--rl-input-surface)',
                  border: '1px solid var(--rl-border-default)',
                  color: 'var(--rl-text-primary)',
                }}
                className="flex-1 px-3 py-2 rounded-[8px] text-xs"
              />
              <Button variant="primary" size="sm" onClick={handleSend} aria-label="Send message">
                <Send className="w-3.5 h-3.5" aria-hidden="true" />
              </Button>
            </div>
            <div className="flex items-center gap-1.5 text-[11px]" style={{ color: 'var(--rl-text-muted)' }}>
              <CheckCircle2 className="w-3.5 h-3.5" style={{ color: 'var(--rl-on-device-fg)' }} aria-hidden="true" />
              <span>Messages stay inside ephemeral WebRTC data channels.</span>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
