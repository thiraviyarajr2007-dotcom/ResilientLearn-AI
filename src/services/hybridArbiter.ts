import type {
  ConnectivityStatus,
  ExecutionEvent,
  InferenceRequest,
  PrivacyPolicy,
} from '../types/domain';

export interface RuntimeCapabilities {
  hasWebGPU: boolean;
  localModelReady: boolean;
  cloudConfigured: boolean;
  connectivity: ConnectivityStatus;
}

export interface ArbiterDecision {
  allowed: boolean;
  location: 'on-device' | 'cloud' | 'none';
  reason: string;
  status: 'ok' | 'blocked_by_policy' | 'offline' | 'setup_required';
}

/**
 * Deterministic Hybrid AI Arbiter Policy Engine.
 * Evaluates privacy policy, cloud consent, local model readiness, and connectivity.
 * Fails closed when local-only execution is requested and never infers NPU/SLM from WebGPU alone.
 */
export function evaluateArbiterPolicy(
  policy: PrivacyPolicy,
  caps: RuntimeCapabilities
): ArbiterDecision {
  // 1. Fail closed on local-only / zero-egress policy
  if (policy.executionMode === 'local-only' || policy.zeroEgressEnforced) {
    if (caps.localModelReady) {
      return {
        allowed: true,
        location: 'on-device',
        reason: 'Local-only policy enforced; verified on-device model ready.',
        status: 'ok',
      };
    }
    return {
      allowed: false,
      location: 'none',
      reason:
        'Local-only policy active and no verified on-device language model is available in this browser.',
      status: 'blocked_by_policy',
    };
  }

  // 2. Automatic mode: prefer verified on-device first, then cloud if consented + online + configured
  if (policy.executionMode === 'auto') {
    if (caps.localModelReady) {
      return {
        allowed: true,
        location: 'on-device',
        reason: 'Auto mode routed to verified on-device model.',
        status: 'ok',
      };
    }
    if (!policy.cloudConsentGranted) {
      return {
        allowed: false,
        location: 'none',
        reason: 'Cloud consent not granted and no local model is available.',
        status: 'blocked_by_policy',
      };
    }
    if (caps.connectivity === 'offline') {
      return {
        allowed: false,
        location: 'none',
        reason: 'Device is offline and no local model is available.',
        status: 'offline',
      };
    }
    if (!caps.cloudConfigured) {
      return {
        allowed: false,
        location: 'none',
        reason: 'Firebase AI Logic is not configured (missing VITE_FIREBASE_* keys).',
        status: 'setup_required',
      };
    }
    return {
      allowed: true,
      location: 'cloud',
      reason: 'Auto mode routed to Firebase AI Logic cloud backend with explicit consent.',
      status: 'ok',
    };
  }

  // 3. Explicit cloud mode
  if (!policy.cloudConsentGranted) {
    return {
      allowed: false,
      location: 'none',
      reason: 'Explicit cloud consent is required before sending context to cloud AI.',
      status: 'blocked_by_policy',
    };
  }
  if (caps.connectivity === 'offline') {
    return {
      allowed: false,
      location: 'none',
      reason: 'Cannot reach cloud AI while offline.',
      status: 'offline',
    };
  }
  if (!caps.cloudConfigured) {
    return {
      allowed: false,
      location: 'none',
      reason: 'Firebase AI Logic is not configured (missing VITE_FIREBASE_* keys).',
      status: 'setup_required',
    };
  }
  return {
    allowed: true,
    location: 'cloud',
    reason: 'Cloud mode authorized and Firebase AI Logic configured.',
    status: 'ok',
  };
}

/**
 * Bounded Execution Event Ledger (ring-buffer semantics up to maxEvents).
 */
export class ExecutionLedger {
  private readonly maxEvents: number;
  private readonly events: ExecutionEvent[] = [];

  constructor(maxEvents = 200) {
    this.maxEvents = Math.max(1, maxEvents);
  }

  record(event: ExecutionEvent): void {
    this.events.unshift(event);
    if (this.events.length > this.maxEvents) {
      this.events.length = this.maxEvents;
    }
  }

  list(userId?: string): ExecutionEvent[] {
    if (!userId) return [...this.events];
    return this.events.filter((e) => e.userId === userId);
  }
}

/**
 * Concurrency & deduplication guard for AI inference requests.
 */
export class InferenceConcurrencyGuard {
  private readonly inFlight = new Map<string, Promise<unknown>>();
  private activeCount = 0;
  private readonly maxConcurrent: number;

  constructor(maxConcurrent = 2) {
    this.maxConcurrent = maxConcurrent;
  }

  async run<T>(dedupeKey: string, fn: () => Promise<T>): Promise<T> {
    const existing = this.inFlight.get(dedupeKey) as Promise<T> | undefined;
    if (existing) return existing;

    if (this.activeCount >= this.maxConcurrent) {
      throw new Error('Maximum concurrent AI inference requests reached. Please wait.');
    }

    this.activeCount++;
    const promise = fn().finally(() => {
      this.activeCount--;
      this.inFlight.delete(dedupeKey);
    });
    this.inFlight.set(dedupeKey, promise);
    return promise;
  }
}

export function buildExecutionEvent(
  req: InferenceRequest,
  decision: ArbiterDecision,
  caps: RuntimeCapabilities,
  opts: { modelId: string; durationMs: number | null; success: boolean }
): ExecutionEvent {
  return {
    id: `evt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    timestamp: Date.now(),
    userId: req.userId,
    task: req.task,
    requestedMode: req.policy.executionMode,
    verifiedLocation: decision.location,
    modelId: opts.modelId,
    durationMs: opts.durationMs,
    success: opts.success,
    fallbackReason: decision.reason,
    connectivity: caps.connectivity,
  };
}
