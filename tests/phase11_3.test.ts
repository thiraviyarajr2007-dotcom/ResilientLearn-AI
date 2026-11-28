import { describe, expect, it, vi } from 'vitest';
import { HybridAIService, MAX_PROMPT_CHARS } from '../src/services/aiService';
import { isTransientError, retryWithBackoff } from '../src/services/resilience';
import { BM25RetrievalEngine } from '../src/services/retrievalEngine';

describe('Phase 11.3 — API Abuse Prevention, Backoff Retry & Input Bounds', () => {
  it('rejects oversized prompts before retrieval or cloud dispatch', async () => {
    const svc = new HybridAIService(new BM25RetrievalEngine());
    const hugePrompt = 'a'.repeat(MAX_PROMPT_CHARS + 10);
    const res = await svc.execute(
      {
        requestId: 'req-huge',
        userId: 'u1',
        task: 'tutor',
        prompt: hugePrompt,
        sourceIds: [],
        policy: {
          executionMode: 'auto',
          cloudConsentGranted: true,
          zeroEgressEnforced: false,
        },
      },
      'online'
    );

    expect(res.ok).toBe(false);
    expect(res.errorMessage).toContain('exceeds maximum allowed length');
  });

  it('isTransientError classifies 429/503/network errors vs non-retryable abort', () => {
    expect(isTransientError(new Error('HTTP 429 Too Many Requests'))).toBe(true);
    expect(isTransientError(new Error('503 Service Unavailable'))).toBe(true);
    expect(isTransientError(new DOMException('Aborted', 'AbortError'))).toBe(false);
    expect(isTransientError(new Error('Invalid schema'))).toBe(false);
  });

  it('retryWithBackoff retries transient failures and succeeds on recovery', async () => {
    let attempts = 0;
    const fn = vi.fn(async () => {
      attempts++;
      if (attempts < 2) throw new Error('HTTP 429 rate limit');
      return 'recovered';
    });

    const out = await retryWithBackoff(fn, { maxRetries: 2, baseDelayMs: 50, maxDelayMs: 100 });
    expect(out).toBe('recovered');
    expect(fn).toHaveBeenCalledTimes(2);
  });
});
