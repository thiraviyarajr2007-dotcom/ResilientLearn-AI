import { describe, expect, it, vi } from 'vitest';
import { InferenceMode, InferenceSource } from 'firebase/ai';

const mockGetGenerativeModel = vi.fn((_ai: unknown, params: { mode: InferenceMode }) => ({
  generateContent: vi.fn(async () => ({
    response: {
      inferenceSource:
        params.mode === InferenceMode.ONLY_IN_CLOUD
          ? InferenceSource.IN_CLOUD
          : InferenceSource.ON_DEVICE,
      text: () => `Mocked response (${params.mode})`,
    },
  })),
}));

vi.mock('firebase/ai', async (importOriginal) => {
  const actual = await importOriginal<typeof import('firebase/ai')>();
  return {
    ...actual,
    getGenerativeModel: (...args: Parameters<typeof mockGetGenerativeModel>) =>
      mockGetGenerativeModel(...args),
  };
});

vi.mock('../src/services/firebaseClient', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../src/services/firebaseClient')>();
  return {
    ...actual,
    getFirebaseAi: () => ({ mockAi: true }),
    getFirebaseConfigStatus: () => ({
      configured: true,
      projectId: 'resilientlearn-ai',
      measurementId: 'G-L51VDKMS7S',
      missingKeys: [],
    }),
  };
});

import { HybridAIService } from '../src/services/aiService';
import { BM25RetrievalEngine } from '../src/services/retrievalEngine';

describe('Phase 11.6 — Official Firebase Hybrid AI SDK Integration', () => {
  it('uses InferenceMode.PREFER_ON_DEVICE for auto mode and records SDK inferenceSource', async () => {
    const svc = new HybridAIService(new BM25RetrievalEngine());
    const res = await svc.execute(
      {
        requestId: 'req-hybrid-1',
        userId: 'u1',
        task: 'tutor',
        prompt: 'Explain binary search',
        sourceIds: [],
        policy: {
          executionMode: 'auto',
          cloudConsentGranted: true,
          zeroEgressEnforced: false,
        },
      },
      'online'
    );

    expect(res.ok).toBe(true);
    expect(res.executionLocation).toBe('on-device');
    expect(mockGetGenerativeModel).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({ mode: InferenceMode.PREFER_ON_DEVICE })
    );
  });

  it('uses InferenceMode.ONLY_IN_CLOUD when cloud mode is explicitly selected', async () => {
    const svc = new HybridAIService(new BM25RetrievalEngine());
    const res = await svc.execute(
      {
        requestId: 'req-cloud-1',
        userId: 'u1',
        task: 'tutor',
        prompt: 'Explain AVL trees',
        sourceIds: [],
        policy: {
          executionMode: 'cloud',
          cloudConsentGranted: true,
          zeroEgressEnforced: false,
        },
      },
      'online'
    );

    expect(res.ok).toBe(true);
    expect(res.executionLocation).toBe('cloud');
    expect(mockGetGenerativeModel).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({ mode: InferenceMode.ONLY_IN_CLOUD })
    );
  });
});
