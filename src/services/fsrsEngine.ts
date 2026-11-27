/**
 * Deterministic FSRS-4.5 Inspired Spaced-Repetition Scheduler + Due-Date Min-Heap.
 * Time complexity:
 *  - scheduleNextReview: O(1)
 *  - DueDateMinHeap push/pop: O(log N)
 */

export interface FSRSCardState {
  cardId: string;
  stabilityDays: number;
  difficulty: number; // [1..10]
  reps: number;
  lapses: number;
  dueAt: number;
  lastReviewedAt: number | null;
}

const DECAY = -0.5;
const FACTOR = 19 / 81;

export function computeRetrievability(elapsedDays: number, stabilityDays: number): number {
  if (stabilityDays <= 0) return 0;
  return Math.pow(1 + FACTOR * (Math.max(0, elapsedDays) / stabilityDays), DECAY);
}

/**
 * Computes next FSRS-4.5 state deterministically for rating 1 (Again), 2 (Hard), 3 (Good), 4 (Easy).
 */
export function scheduleNextReview(
  state: FSRSCardState,
  rating: 1 | 2 | 3 | 4,
  nowMs: number = Date.now()
): FSRSCardState {
  const elapsedDays =
    state.lastReviewedAt !== null ? Math.max(0, (nowMs - state.lastReviewedAt) / 86_400_000) : 0;
  const retrievability = state.reps === 0 ? 0.9 : computeRetrievability(elapsedDays, state.stabilityDays);

  // Update difficulty clamped to [1, 10]
  const nextDifficulty = Math.min(10, Math.max(1, state.difficulty - 0.8 * (rating - 3)));

  let nextStability: number;
  let nextLapses = state.lapses;

  if (rating === 1) {
    nextStability = Math.max(0.25, state.stabilityDays * 0.35);
    nextLapses += 1;
  } else {
    const ratingMultiplier = rating === 2 ? 0.85 : rating === 3 ? 1.0 : 1.35;
    const baseGain = 1 + Math.exp(1.1) * (11 - nextDifficulty) * Math.pow(Math.max(0.5, state.stabilityDays), -0.2) * (Math.exp((1 - retrievability) * 1.5) - 1);
    nextStability = Math.max(0.5, state.stabilityDays * Math.max(1.15, baseGain * ratingMultiplier));
  }

  const intervalDays = rating === 1 ? 0.01 : Math.max(1, Math.round(nextStability));
  return {
    cardId: state.cardId,
    stabilityDays: Number(nextStability.toFixed(2)),
    difficulty: Number(nextDifficulty.toFixed(2)),
    reps: state.reps + 1,
    lapses: nextLapses,
    dueAt: nowMs + intervalDays * 86_400_000,
    lastReviewedAt: nowMs,
  };
}

/**
 * Min-Heap keyed by `dueAt` timestamp for O(log N) due-card extraction.
 */
export class DueDateMinHeap {
  private readonly items: FSRSCardState[] = [];

  get size(): number {
    return this.items.length;
  }

  peek(): FSRSCardState | undefined {
    return this.items[0];
  }

  push(item: FSRSCardState): void {
    this.items.push(item);
    let i = this.items.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (this.items[i].dueAt >= this.items[p].dueAt) break;
      [this.items[i], this.items[p]] = [this.items[p], this.items[i]];
      i = p;
    }
  }

  pop(): FSRSCardState | undefined {
    if (this.items.length === 0) return undefined;
    const top = this.items[0];
    const last = this.items.pop()!;
    if (this.items.length > 0) {
      this.items[0] = last;
      let i = 0;
      const n = this.items.length;
      while (true) {
        let smallest = i;
        const l = 2 * i + 1;
        const r = 2 * i + 2;
        if (l < n && this.items[l].dueAt < this.items[smallest].dueAt) smallest = l;
        if (r < n && this.items[r].dueAt < this.items[smallest].dueAt) smallest = r;
        if (smallest === i) break;
        [this.items[i], this.items[smallest]] = [this.items[smallest], this.items[i]];
        i = smallest;
      }
    }
    return top;
  }
}
