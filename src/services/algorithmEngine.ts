/**
 * Deterministic Algorithm Execution Engine
 * Uses generator functions to emit typed AlgorithmEvents for both
 * correctness verification and step-by-step interactive visualization.
 */

export type AlgorithmId = 'binary-search' | 'bubble-sort' | 'insertion-sort';

export type AlgorithmEvent =
  | { type: 'Compare'; indices: number[]; message: string }
  | { type: 'Swap'; indices: [number, number]; message: string }
  | { type: 'UpdateValue'; index: number; value: number; message: string }
  | { type: 'VisitNode'; index: number; message: string }
  | { type: 'Complete'; foundIndex?: number; message: string };

export interface AlgorithmSnapshot {
  step: number;
  array: number[];
  activeIndices: number[];
  sortedIndices: number[];
  foundIndex: number | null;
  event: AlgorithmEvent;
}

export interface AlgorithmDefinition {
  id: AlgorithmId;
  title: string;
  timeComplexity: string;
  spaceComplexity: string;
  description: string;
  defaultArray: number[];
  defaultTarget?: number;
  predictionPrompt: string;
  predictionOptions: string[];
  correctPredictionIndex: number;
}

export const ALGORITHM_REGISTRY: Record<AlgorithmId, AlgorithmDefinition> = {
  'binary-search': {
    id: 'binary-search',
    title: 'Binary Search',
    timeComplexity: 'O(log N)',
    spaceComplexity: 'O(1)',
    description:
      'Repeatedly halves a sorted array by comparing the middle element against the target value.',
    defaultArray: [4, 11, 18, 24, 33, 42, 57, 68, 79, 91],
    defaultTarget: 57,
    predictionPrompt: 'On a sorted array of 10 elements, what is the maximum number of comparisons Binary Search needs?',
    predictionOptions: ['4 comparisons', '10 comparisons', '1 comparison'],
    correctPredictionIndex: 0,
  },
  'bubble-sort': {
    id: 'bubble-sort',
    title: 'Bubble Sort',
    timeComplexity: 'O(N²)',
    spaceComplexity: 'O(1)',
    description:
      'Repeatedly compares adjacent elements and swaps them if out of order, bubbling the largest element to the end each pass.',
    defaultArray: [38, 14, 52, 9, 27, 44, 19],
    predictionPrompt: 'After the very first full pass of Bubble Sort on [38, 14, 52, 9, 27, 44, 19], which value is guaranteed to be at the last index?',
    predictionOptions: ['52 (the maximum)', '9 (the minimum)', '38 (the first element)'],
    correctPredictionIndex: 0,
  },
  'insertion-sort': {
    id: 'insertion-sort',
    title: 'Insertion Sort',
    timeComplexity: 'O(N²) worst / O(N) nearly-sorted',
    spaceComplexity: 'O(1)',
    description:
      'Builds a sorted prefix one element at a time by shifting larger elements rightward and inserting the key in place.',
    defaultArray: [29, 10, 41, 15, 33, 7, 22],
    predictionPrompt: 'When is Insertion Sort fastest (O(N) linear time)?',
    predictionOptions: ['When the input is already or nearly sorted', 'When the input is reverse-sorted', 'When all elements are distinct primes'],
    correctPredictionIndex: 0,
  },
};

export function* runBinarySearch(
  input: readonly number[],
  target: number
): Generator<AlgorithmSnapshot> {
  const arr = [...input].sort((a, b) => a - b);
  let low = 0;
  let high = arr.length - 1;
  let step = 0;

  while (low <= high) {
    const mid = low + Math.floor((high - low) / 2);
    step++;
    yield {
      step,
      array: [...arr],
      activeIndices: [low, mid, high],
      sortedIndices: [],
      foundIndex: null,
      event: {
        type: 'Compare',
        indices: [mid],
        message: `Compare mid[${mid}] = ${arr[mid]} with target ${target} (range [${low}..${high}])`,
      },
    };

    if (arr[mid] === target) {
      step++;
      yield {
        step,
        array: [...arr],
        activeIndices: [mid],
        sortedIndices: [mid],
        foundIndex: mid,
        event: {
          type: 'Complete',
          foundIndex: mid,
          message: `Target ${target} found at index ${mid}.`,
        },
      };
      return;
    }

    if (arr[mid] < target) {
      low = mid + 1;
    } else {
      high = mid - 1;
    }
  }

  step++;
  yield {
    step,
    array: [...arr],
    activeIndices: [],
    sortedIndices: [],
    foundIndex: -1,
    event: {
      type: 'Complete',
      foundIndex: -1,
      message: `Target ${target} not present in array.`,
    },
  };
}

export function* runBubbleSort(input: readonly number[]): Generator<AlgorithmSnapshot> {
  const arr = [...input];
  const n = arr.length;
  const sorted: number[] = [];
  let step = 0;

  for (let i = 0; i < n - 1; i++) {
    let swapped = false;
    for (let j = 0; j < n - 1 - i; j++) {
      step++;
      yield {
        step,
        array: [...arr],
        activeIndices: [j, j + 1],
        sortedIndices: [...sorted],
        foundIndex: null,
        event: {
          type: 'Compare',
          indices: [j, j + 1],
          message: `Compare arr[${j}]=${arr[j]} and arr[${j + 1}]=${arr[j + 1]}`,
        },
      };

      if (arr[j] > arr[j + 1]) {
        [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
        swapped = true;
        step++;
        yield {
          step,
          array: [...arr],
          activeIndices: [j, j + 1],
          sortedIndices: [...sorted],
          foundIndex: null,
          event: {
            type: 'Swap',
            indices: [j, j + 1],
            message: `Swap index ${j} and ${j + 1}`,
          },
        };
      }
    }
    sorted.push(n - 1 - i);
    if (!swapped) break;
  }

  const allIndices = arr.map((_, idx) => idx);
  step++;
  yield {
    step,
    array: [...arr],
    activeIndices: [],
    sortedIndices: allIndices,
    foundIndex: null,
    event: {
      type: 'Complete',
      message: 'Bubble Sort complete.',
    },
  };
}

export function* runInsertionSort(input: readonly number[]): Generator<AlgorithmSnapshot> {
  const arr = [...input];
  const n = arr.length;
  let step = 0;

  for (let i = 1; i < n; i++) {
    const key = arr[i];
    let j = i - 1;

    step++;
    yield {
      step,
      array: [...arr],
      activeIndices: [i],
      sortedIndices: Array.from({ length: i }, (_, k) => k),
      foundIndex: null,
      event: {
        type: 'VisitNode',
        index: i,
        message: `Select key arr[${i}] = ${key} to insert into sorted prefix [0..${i - 1}]`,
      },
    };

    while (j >= 0 && arr[j] > key) {
      step++;
      yield {
        step,
        array: [...arr],
        activeIndices: [j, j + 1],
        sortedIndices: Array.from({ length: i }, (_, k) => k),
        foundIndex: null,
        event: {
          type: 'Compare',
          indices: [j, j + 1],
          message: `arr[${j}]=${arr[j]} > ${key}, shift right`,
        },
      };

      arr[j + 1] = arr[j];
      step++;
      yield {
        step,
        array: [...arr],
        activeIndices: [j + 1],
        sortedIndices: Array.from({ length: i }, (_, k) => k),
        foundIndex: null,
        event: {
          type: 'UpdateValue',
          index: j + 1,
          value: arr[j],
          message: `Shift ${arr[j]} to index ${j + 1}`,
        },
      };
      j--;
    }

    arr[j + 1] = key;
    step++;
    yield {
      step,
      array: [...arr],
      activeIndices: [j + 1],
      sortedIndices: Array.from({ length: i + 1 }, (_, k) => k),
      foundIndex: null,
      event: {
        type: 'UpdateValue',
        index: j + 1,
        value: key,
        message: `Insert key ${key} at index ${j + 1}`,
      },
    };
  }

  step++;
  yield {
    step,
    array: [...arr],
    activeIndices: [],
    sortedIndices: arr.map((_, idx) => idx),
    foundIndex: null,
    event: {
      type: 'Complete',
      message: 'Insertion Sort complete.',
    },
  };
}

/**
 * Generates bounded simulation timeline (up to maxSteps) for deterministic forward/backward stepping.
 */
export function buildSimulationTimeline(
  id: AlgorithmId,
  input: readonly number[],
  target?: number,
  maxSteps = 400
): AlgorithmSnapshot[] {
  const gen =
    id === 'binary-search'
      ? runBinarySearch(input, target ?? input[0] ?? 0)
      : id === 'bubble-sort'
        ? runBubbleSort(input)
        : runInsertionSort(input);

  const snapshots: AlgorithmSnapshot[] = [];
  for (const snap of gen) {
    snapshots.push(snap);
    if (snapshots.length >= maxSteps) break;
  }
  return snapshots;
}
