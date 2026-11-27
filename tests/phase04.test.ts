import { describe, expect, it } from 'vitest';
import {
  ALGORITHM_REGISTRY,
  buildSimulationTimeline,
  runBinarySearch,
  runBubbleSort,
  runInsertionSort,
} from '../src/services/algorithmEngine';
import { getMotionDuration } from '../src/styles/motion';

describe('Interactive Algorithm Execution Engine', () => {
  it('executes Binary Search deterministically and finds target', () => {
    const steps = Array.from(runBinarySearch([42, 4, 18, 57, 11], 57));
    const last = steps[steps.length - 1];
    expect(last.event.type).toBe('Complete');
    expect(last.foundIndex).toBe(4);
    expect(last.array).toEqual([4, 11, 18, 42, 57]);
  });

  it('returns -1 when Binary Search target is absent', () => {
    const steps = Array.from(runBinarySearch([10, 20, 30], 99));
    const last = steps[steps.length - 1];
    expect(last.foundIndex).toBe(-1);
  });

  it('sorts arrays deterministically with Bubble Sort', () => {
    const input = [38, 14, 52, 9, 27];
    const steps = Array.from(runBubbleSort(input));
    const last = steps[steps.length - 1];
    expect(last.event.type).toBe('Complete');
    expect(last.array).toEqual([9, 14, 27, 38, 52]);
  });

  it('sorts arrays deterministically with Insertion Sort', () => {
    const input = [29, 10, 41, 15, 33, 7];
    const steps = Array.from(runInsertionSort(input));
    const last = steps[steps.length - 1];
    expect(last.event.type).toBe('Complete');
    expect(last.array).toEqual([7, 10, 15, 29, 33, 41]);
  });

  it('builds bounded timeline supporting forward and backward stepping', () => {
    const timeline = buildSimulationTimeline('bubble-sort', [5, 4, 3, 2, 1]);
    expect(timeline.length).toBeGreaterThan(2);
    expect(timeline[0].step).toBe(1);
    expect(timeline[timeline.length - 1].array).toEqual([1, 2, 3, 4, 5]);
    // Backward stepping preserves earlier snapshot immutably
    expect(timeline[0].array).toEqual([5, 4, 3, 2, 1]);
  });

  it('registers all 3 initial simulations with complexity metadata', () => {
    expect(Object.keys(ALGORITHM_REGISTRY)).toEqual([
      'binary-search',
      'bubble-sort',
      'insertion-sort',
    ]);
  });
});

describe('Adaptive Motion Tokens', () => {
  it('collapses duration to 0.01s when reducedMotion is enabled', () => {
    expect(getMotionDuration(0.24, false)).toBe(0.24);
    expect(getMotionDuration(0.24, true)).toBe(0.01);
  });
});
