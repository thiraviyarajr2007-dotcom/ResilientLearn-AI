import type { QuizAttempt, QuizQuestion } from '../types/domain';

/**
 * Computes remaining seconds from a fixed wall-clock deadline timestamp.
 * Resilient to background tab throttling, device sleep, and browser refresh.
 */
export function computeRemainingSeconds(deadlineMs: number, nowMs: number = Date.now()): number {
  return Math.max(0, Math.ceil((deadlineMs - nowMs) / 1000));
}

/**
 * Single-pass deterministic quiz scoring.
 * Time complexity: O(Q) where Q = number of questions.
 */
export function scoreQuizAttempt(params: {
  quizId: string;
  userId: string;
  subjectId: string;
  questions: readonly QuizQuestion[];
  answers: Record<string, string>;
  flaggedIds: readonly string[];
  nowMs?: number;
}): {
  attempt: QuizAttempt;
  topicBreakdown: Map<string, { correct: number; total: number }>;
} {
  const { quizId, userId, subjectId, questions, answers, flaggedIds, nowMs = Date.now() } = params;
  let correctCount = 0;
  const topicBreakdown = new Map<string, { correct: number; total: number }>();

  for (const q of questions) {
    const isCorrect = answers[q.id] === q.correctOptionId;
    if (isCorrect) correctCount++;

    const prev = topicBreakdown.get(q.topic) ?? { correct: 0, total: 0 };
    topicBreakdown.set(q.topic, {
      correct: prev.correct + (isCorrect ? 1 : 0),
      total: prev.total + 1,
    });
  }

  const totalCount = questions.length;
  const scorePercent = totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0;

  return {
    attempt: {
      id: `attempt-${quizId}-${nowMs}`,
      quizId,
      userId,
      subjectId,
      answers: { ...answers },
      flaggedIds: [...flaggedIds],
      scorePercent,
      correctCount,
      totalCount,
      completedAt: nowMs,
    },
    topicBreakdown,
  };
}
