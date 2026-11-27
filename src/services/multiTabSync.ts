/**
 * Multi-Tab Consistency Adapter via BroadcastChannel with graceful fallback.
 * Coordinates privacy policy changes, auth state, and sync-queue leader coordination.
 */

export type MultiTabMessage =
  | { kind: 'privacy_policy'; zeroEgressActive: boolean; executionMode: string; senderId: string }
  | { kind: 'connectivity'; status: string; senderId: string }
  | { kind: 'source_added'; sourceId: string; senderId: string };

const CHANNEL_NAME = 'rl_multitab_channel_v1';

export type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;

export class MultiTabCoordinator {
  private readonly tabId: string;
  private readonly channel: BroadcastChannel | null;

  constructor() {
    this.tabId = `tab-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    this.channel =
      typeof window !== 'undefined' && 'BroadcastChannel' in window
        ? new BroadcastChannel(CHANNEL_NAME)
        : null;
  }

  get id(): string {
    return this.tabId;
  }

  broadcast(msg: DistributiveOmit<MultiTabMessage, 'senderId'>): void {
    if (!this.channel) return;
    try {
      this.channel.postMessage({ ...msg, senderId: this.tabId });
    } catch {
      // Ignore closed channel errors
    }
  }

  subscribe(handler: (msg: MultiTabMessage) => void): () => void {
    if (!this.channel) return () => {};
    const onMessage = (ev: MessageEvent<MultiTabMessage>) => {
      if (ev.data && ev.data.senderId !== this.tabId) {
        handler(ev.data);
      }
    };
    this.channel.addEventListener('message', onMessage);
    return () => this.channel?.removeEventListener('message', onMessage);
  }

  close(): void {
    this.channel?.close();
  }
}
