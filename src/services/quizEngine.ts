import type { QuizAttempt, QuizQuestion, SourceChunk } from '../types/domain';

export interface GeneratedQuizSession {
  id: string;
  title: string;
  subjectId: string;
  questions: QuizQuestion[];
  durationSec: number;
  createdAt: number;
}

/**
 * Extracts complete sentence(s) without mid-word truncation (WORK-013).
 * Supports English, Tamil, Japanese, and mixed-language punctuation.
 */
export function extractCompleteSentence(rawText: string, maxChars = 240): string {
  const clean = rawText.replace(/\s+/g, ' ').trim();
  if (!clean) return '';
  if (clean.length <= maxChars) return clean;

  // Split into sentence-like units preserving delimiters
  const sentences = clean.split(/(?<=[.!?।。！？])\s+/u).filter(Boolean);
  let acc = '';
  for (const s of sentences) {
    if (!acc) {
      if (s.length <= maxChars) {
        acc = s;
      } else {
        // Single long sentence: cut only at word/grapheme boundary, never mid-word
        const spaceIdx = s.lastIndexOf(' ', maxChars);
        return spaceIdx > Math.floor(maxChars * 0.4) ? `${s.slice(0, spaceIdx).trim()}.` : s.trim();
      }
    } else if (acc.length + 1 + s.length <= maxChars) {
      acc = `${acc} ${s}`;
    } else {
      break;
    }
  }
  return acc || clean;
}

/**
 * Generates a unique grounded quiz from indexed source chunks.
 * Strictly respects `chunks` scope: when `chunks.length > 0`, never injects unrelated
 * fallback seed questions (WORK-003).
 */
export function generateQuizFromSources(params: {
  title: string;
  subjectId: string;
  difficulty: QuizQuestion['difficulty'];
  questionCount: number;
  durationSec: number;
  chunks: readonly SourceChunk[];
  fallbackQuestions: readonly QuizQuestion[];
  allowFallback?: boolean;
  nowMs?: number;
}): GeneratedQuizSession {
  const {
    title,
    subjectId,
    difficulty,
    questionCount,
    durationSec,
    chunks,
    fallbackQuestions,
    allowFallback = chunks.length === 0,
    nowMs = Date.now(),
  } = params;

  const targetCount = Math.max(1, Math.min(25, questionCount));
  const id = `quiz-${nowMs}-${Math.random().toString(36).slice(2, 6)}`;
  const generated: QuizQuestion[] = [];

  for (let i = 0; i < Math.min(targetCount, chunks.length); i++) {
    const chunk = chunks[i];
    const distractorA = chunks[(i + 1) % Math.max(1, chunks.length)];
    const distractorB = chunks[(i + 2) % Math.max(1, chunks.length)];
    const snippet = extractCompleteSentence(chunk.text, 240);
    const otherSnippetA =
      distractorA && distractorA.id !== chunk.id
        ? extractCompleteSentence(distractorA.text, 200)
        : 'Unverified external approximation without source grounding.';
    const otherSnippetB =
      distractorB && distractorB.id !== chunk.id
        ? extractCompleteSentence(distractorB.text, 200)
        : 'Constant-time O(1) lookup independent of input structure.';

    generated.push({
      id: `${id}-q${i + 1}`,
      index: i + 1,
      topic: chunk.sourceTitle,
      difficulty,
      sourceCitation: {
        id: chunk.id,
        sourceTitle: chunk.sourceTitle,
        anchor: `p.${chunk.page} [${chunk.startOffset}..${chunk.endOffset}]`,
        similarity: 1,
        excerpt: chunk.text,
        sha256: chunk.sourceId,
        tokenWindow: `${chunk.tokenCount} tokens`,
      },
      prompt: `Based on "${chunk.sourceTitle}" (p.${chunk.page}), which statement accurately reflects the indexed passage?`,
      options: [
        { id: 'a', label: 'A', text: snippet },
        { id: 'b', label: 'B', text: otherSnippetA },
        { id: 'c', label: 'C', text: otherSnippetB },
        { id: 'd', label: 'D', text: 'None of the indexed source passages support this concept.' },
      ],
      correctOptionId: 'a',
      hint: `Review page ${chunk.page} of ${chunk.sourceTitle}.`,
      explanation: `Directly grounded in ${chunk.sourceTitle} (page ${chunk.page}, offset ${chunk.startOffset}..${chunk.endOffset}).`,
    });
  }

  // Only fill from fallbackQuestions when explicitly allowed (e.g., no sources selected)
  if (allowFallback) {
    let fbIdx = 0;
    while (generated.length < targetCount && fbIdx < fallbackQuestions.length) {
      const fb = fallbackQuestions[fbIdx++];
      generated.push({
        ...fb,
        id: `${id}-q${generated.length + 1}`,
        index: generated.length + 1,
        difficulty,
      });
    }
  }

  // If still short of targetCount and chunks exist, synthesize distinct verification prompts strictly from selected chunks
  let extraIdx = 0;
  while (generated.length < targetCount && chunks.length > 0) {
    const chunk = chunks[extraIdx % chunks.length];
    const sentences = chunk.text.split(/(?<=[.!?।。！？])\s+/u).filter((s) => s.trim().length > 10);
    const chosenSentence = sentences[extraIdx % Math.max(1, sentences.length)] ?? chunk.text;
    const alt = chunks[(extraIdx + 1) % Math.max(1, chunks.length)];
    const snippet = extractCompleteSentence(chosenSentence, 240);
    const altSnippet =
      alt && alt.id !== chunk.id
        ? extractCompleteSentence(alt.text, 200)
        : 'Unverified heuristic unrelated to the indexed document.';
    generated.push({
      id: `${id}-q${generated.length + 1}`,
      index: generated.length + 1,
      topic: chunk.sourceTitle,
      difficulty,
      sourceCitation: {
        id: chunk.id,
        sourceTitle: chunk.sourceTitle,
        anchor: `p.${chunk.page} [${chunk.startOffset}..${chunk.endOffset}]`,
        similarity: 1,
        excerpt: chunk.text,
        sha256: chunk.sourceId,
        tokenWindow: `${chunk.tokenCount} tokens`,
      },
      prompt: `Verification check #${generated.length + 1}: Which claim is directly supported by "${chunk.sourceTitle}" (p.${chunk.page})?`,
      options: [
        { id: 'a', label: 'A', text: snippet },
        { id: 'b', label: 'B', text: altSnippet },
        { id: 'c', label: 'C', text: 'Assumes unbounded memory without source verification.' },
        { id: 'd', label: 'D', text: 'Contradicts the local workspace citation.' },
      ],
      correctOptionId: 'a',
      hint: `Check page ${chunk.page} of ${chunk.sourceTitle}.`,
      explanation: `Verified against ${chunk.sourceTitle} (page ${chunk.page}).`,
    });
    extraIdx++;
  }

  return {
    id,
    title: title.trim() || 'Grounded Knowledge Assessment',
    subjectId,
    questions: generated,
    durationSec: Math.max(60, durationSec),
    createdAt: nowMs,
  };
}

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
