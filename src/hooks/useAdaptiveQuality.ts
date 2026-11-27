import { useEffect, useState } from 'react';
import { useAppState } from '../context/AppStateContext';

export type QualityTier = 'high' | 'balanced' | 'low' | 'reduced';

export interface AdaptiveQualityState {
  tier: QualityTier;
  isPageVisible: boolean;
  supportsWebGL: boolean;
  pixelRatio: number;
}

function detectWebGL(): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  } catch {
    return false;
  }
}

export function useAdaptiveQuality(): AdaptiveQualityState {
  const { reducedMotion } = useAppState();
  const [isPageVisible, setIsPageVisible] = useState(() =>
    typeof document === 'undefined' ? true : document.visibilityState === 'visible'
  );
  const [supportsWebGL] = useState(() => detectWebGL());

  useEffect(() => {
    const onVisibility = () => {
      setIsPageVisible(document.visibilityState === 'visible');
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  let tier: QualityTier = 'high';
  if (reducedMotion) {
    tier = 'reduced';
  } else if (typeof navigator !== 'undefined') {
    const cores = navigator.hardwareConcurrency ?? 4;
    if (cores <= 2) tier = 'low';
    else if (cores <= 4) tier = 'balanced';
  }

  const pixelRatio =
    typeof window === 'undefined'
      ? 1
      : tier === 'high'
        ? Math.min(window.devicePixelRatio || 1, 2)
        : 1;

  return { tier, isPageVisible, supportsWebGL, pixelRatio };
}
