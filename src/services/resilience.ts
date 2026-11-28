export type CircuitState = 'closed' | 'open' | 'half-open';

export interface CircuitBreakerOptions {
  failureThreshold?: number;
  resetTimeoutMs?: number;
  now?: () => number;
}

export interface CircuitBreakerMetrics {
  state: CircuitState;
  failureCount: number;
  successCount: number;
  rejectedCount: number;
  openedAt: number | null;
}

/**
 * Three-state Circuit Breaker (closed -> open -> half-open) for fault isolation under load.
 */
export class CircuitBreaker {
  private readonly failureThreshold: number;
  private readonly resetTimeoutMs: number;
  private readonly now: () => number;

  private state: CircuitState = 'closed';
  private consecutiveFailures = 0;
  private totalFailures = 0;
  private totalSuccesses = 0;
  private totalRejected = 0;
  private openedAt: number | null = null;

  constructor(opts: CircuitBreakerOptions = {}) {
    this.failureThreshold = Math.max(1, opts.failureThreshold ?? 5);
    this.resetTimeoutMs = Math.max(100, opts.resetTimeoutMs ?? 30_000);
    this.now = opts.now ?? (() => Date.now());
  }

  getState(): CircuitState {
    if (this.state === 'open' && this.openedAt !== null) {
      if (this.now() - this.openedAt >= this.resetTimeoutMs) {
        this.state = 'half-open';
      }
    }
    return this.state;
  }

  getMetrics(): CircuitBreakerMetrics {
    return {
      state: this.getState(),
      failureCount: this.totalFailures,
      successCount: this.totalSuccesses,
      rejectedCount: this.totalRejected,
      openedAt: this.openedAt,
    };
  }

  async execute<T>(fn: () => Promise<T>): Promise<T> {
    const current = this.getState();
    if (current === 'open') {
      this.totalRejected += 1;
      throw new Error('Circuit breaker is OPEN. Upstream AI service is temporarily cooling down.');
    }

    try {
      const result = await fn();
      this.onSuccess();
      return result;
    } catch (err) {
      this.onFailure();
      throw err;
    }
  }

  private onSuccess(): void {
    this.consecutiveFailures = 0;
    this.totalSuccesses += 1;
    this.state = 'closed';
    this.openedAt = null;
  }

  private onFailure(): void {
    this.consecutiveFailures += 1;
    this.totalFailures += 1;
    if (this.state === 'half-open' || this.consecutiveFailures >= this.failureThreshold) {
      this.state = 'open';
      this.openedAt = this.now();
    }
  }

  reset(): void {
    this.state = 'closed';
    this.consecutiveFailures = 0;
    this.openedAt = null;
  }
}

export interface RateLimitDecision {
  allowed: boolean;
  remainingTokens: number;
  retryAfterMs: number;
}

/**
 * Bounded per-key Token Bucket Rate Limiter for client-side backpressure at scale.
 */
export class TokenBucketRateLimiter {
  private readonly capacity: number;
  private readonly refillRatePerMs: number;
  private readonly maxKeys: number;
  private readonly buckets = new Map<string, { tokens: number; lastRefillMs: number }>();

  constructor(opts: { capacity?: number; refillPerSecond?: number; maxKeys?: number } = {}) {
    this.capacity = Math.max(1, opts.capacity ?? 20);
    const refillPerSec = Math.max(0.1, opts.refillPerSecond ?? 2);
    this.refillRatePerMs = refillPerSec / 1000;
    this.maxKeys = Math.max(10, opts.maxKeys ?? 2000);
  }

  tryConsume(key: string, tokens = 1, nowMs = Date.now()): RateLimitDecision {
    const existing = this.buckets.get(key);
    let currentTokens = this.capacity;
    let lastRefillMs = nowMs;

    if (existing) {
      const elapsed = Math.max(0, nowMs - existing.lastRefillMs);
      currentTokens = Math.min(this.capacity, existing.tokens + elapsed * this.refillRatePerMs);
      lastRefillMs = nowMs;
      // Refresh LRU insertion order
      this.buckets.delete(key);
    } else if (this.buckets.size >= this.maxKeys) {
      const oldestKey = this.buckets.keys().next().value;
      if (oldestKey !== undefined) {
        this.buckets.delete(oldestKey);
      }
    }

    if (currentTokens >= tokens) {
      const remaining = currentTokens - tokens;
      this.buckets.set(key, { tokens: remaining, lastRefillMs });
      return {
        allowed: true,
        remainingTokens: Math.floor(remaining * 100) / 100,
        retryAfterMs: 0,
      };
    }

    this.buckets.set(key, { tokens: currentTokens, lastRefillMs });
    const deficit = tokens - currentTokens;
    const retryAfterMs = Math.ceil(deficit / this.refillRatePerMs);
    return {
      allowed: false,
      remainingTokens: Math.floor(currentTokens * 100) / 100,
      retryAfterMs,
    };
  }

  get bucketCount(): number {
    return this.buckets.size;
  }
}

/**
 * Deterministic 64-bit FNV-1a hex digest for collision-resistant cache & dedupe keys.
 */
export function hashCacheInput(input: string): string {
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 ^= ch;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= ch + (i & 0xff);
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  return `${(h1 >>> 0).toString(16).padStart(8, '0')}${(h2 >>> 0).toString(16).padStart(8, '0')}`;
}

/**
 * Wraps an async operation with a hard timeout and optional AbortSignal.
 */
export async function withTimeout<T>(
  fn: () => Promise<T>,
  timeoutMs: number,
  signal?: AbortSignal
): Promise<T> {
  if (signal?.aborted) {
    throw new DOMException('Aborted', 'AbortError');
  }

  return new Promise<T>((resolve, reject) => {
    let settled = false;
    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      cleanup();
      reject(new Error(`Operation timed out after ${timeoutMs}ms.`));
    }, timeoutMs);

    const onAbort = () => {
      if (settled) return;
      settled = true;
      cleanup();
      reject(new DOMException('Aborted', 'AbortError'));
    };

    const cleanup = () => {
      clearTimeout(timer);
      signal?.removeEventListener('abort', onAbort);
    };

    signal?.addEventListener('abort', onAbort, { once: true });

    fn().then(
      (val) => {
        if (settled) return;
        settled = true;
        cleanup();
        resolve(val);
      },
      (err) => {
        if (settled) return;
        settled = true;
        cleanup();
        reject(err);
      }
    );
  });
}

export function isTransientError(err: unknown): boolean {
  if (err instanceof DOMException && err.name === 'AbortError') return false;
  const msg = err instanceof Error ? err.message.toLowerCase() : String(err).toLowerCase();
  return (
    msg.includes('429') ||
    msg.includes('503') ||
    msg.includes('502') ||
    msg.includes('504') ||
    msg.includes('rate') ||
    msg.includes('unavailable') ||
    msg.includes('timeout') ||
    msg.includes('network')
  );
}

/**
 * Retries transient failures using exponential backoff with full jitter, respecting AbortSignal.
 */
export async function retryWithBackoff<T>(
  fn: () => Promise<T>,
  opts: {
    maxRetries?: number;
    baseDelayMs?: number;
    maxDelayMs?: number;
    signal?: AbortSignal;
    shouldRetry?: (err: unknown) => boolean;
  } = {}
): Promise<T> {
  const maxRetries = Math.max(0, opts.maxRetries ?? 2);
  const baseDelayMs = Math.max(50, opts.baseDelayMs ?? 250);
  const maxDelayMs = Math.max(baseDelayMs, opts.maxDelayMs ?? 4000);
  const shouldRetry = opts.shouldRetry ?? isTransientError;

  let attempt = 0;
  while (true) {
    if (opts.signal?.aborted) {
      throw new DOMException('Aborted', 'AbortError');
    }
    try {
      return await fn();
    } catch (err) {
      if (attempt >= maxRetries || !shouldRetry(err)) {
        throw err;
      }
      const cap = Math.min(maxDelayMs, baseDelayMs * Math.pow(2, attempt));
      const jitterDelay = Math.floor(Math.random() * cap);
      attempt += 1;
      await new Promise<void>((resolve, reject) => {
        if (opts.signal?.aborted) {
          reject(new DOMException('Aborted', 'AbortError'));
          return;
        }
        const timer = setTimeout(() => {
          opts.signal?.removeEventListener('abort', onAbort);
          resolve();
        }, jitterDelay);
        const onAbort = () => {
          clearTimeout(timer);
          reject(new DOMException('Aborted', 'AbortError'));
        };
        opts.signal?.addEventListener('abort', onAbort, { once: true });
      });
    }
  }
}
