import { DomainScoreStat, SatDomain, SatQuestion } from '../types/sat';

/**
 * Parses a Digital SAT Student-Produced Response (SPR / Grid-in) string
 * such as "7/2", "-3.5", ".75", "0.75", "14" into a finite number.
 */
export function parseSatNumericAnswer(raw: string): number | null {
  const cleaned = raw.trim().replace(/\s+/g, '').replace(',', '.');
  if (!cleaned) return null;

  if (/^[+-]?\d+(\.\d+)?\/[+-]?\d+(\.\d+)?$/.test(cleaned)) {
    const [numStr, denStr] = cleaned.split('/');
    const num = Number(numStr);
    const den = Number(denStr);
    if (!Number.isFinite(num) || !Number.isFinite(den) || den === 0) return null;
    return num / den;
  }

  if (/^[+-]?(\d+(\.\d*)?|\.\d+)$/.test(cleaned)) {
    const val = Number(cleaned);
    return Number.isFinite(val) ? val : null;
  }

  return null;
}

/**
 * Checks whether a student's answer matches a Digital SAT question's accepted answers.
 */
export function isQuestionAnswerCorrect(question: SatQuestion, userAnswer: string | undefined): boolean {
  if (!userAnswer || !userAnswer.trim()) return false;
  const trimmed = userAnswer.trim();

  if (question.type === 'mcq') {
    return question.correctAnswers.some((ans) => ans.trim().toUpperCase() === trimmed.toUpperCase());
  }

  // SPR numeric equivalence check
  const userNum = parseSatNumericAnswer(trimmed);
  for (const accepted of question.correctAnswers) {
    if (accepted.trim().toLowerCase() === trimmed.toLowerCase()) {
      return true;
    }
    const acceptedNum = parseSatNumericAnswer(accepted);
    if (userNum !== null && acceptedNum !== null) {
      if (Math.abs(userNum - acceptedNum) <= 0.005) {
        return true;
      }
    }
  }
  return false;
}

/**
 * Determines adaptive Module 2 track based on Module 1 performance.
 * Official Digital SAT routes students to Upper (Hard) at roughly >= 64% accuracy on Module 1.
 */
export function determineAdaptiveTrack(module1Correct: number, module1Total: number): 'easy' | 'hard' {
  if (module1Total <= 0) return 'easy';
  return module1Correct / module1Total >= 0.64 ? 'hard' : 'easy';
}

/**
 * Computes a realistic Digital SAT Math scaled score (200 to 800, rounded to nearest 10)
 * accounting for adaptive Module 2 track (Lower track caps around ~600, Upper track reaches 800).
 */
export function computeScaledSatMathScore(
  module1Correct: number,
  module1Total: number,
  module2Correct: number,
  module2Total: number,
  module2Track: 'easy' | 'hard'
): number {
  const m1Ratio = module1Total > 0 ? module1Correct / module1Total : 0;
  const m2Ratio = module2Total > 0 ? module2Correct / module2Total : 0;

  let rawScaled: number;
  if (module2Track === 'hard') {
    // Upper track spans roughly 460 -> 800 based on weighted performance
    const combined = m1Ratio * 0.45 + m2Ratio * 0.55;
    rawScaled = 420 + combined * 380;
    if (module1Correct === module1Total && module2Correct === module2Total) {
      rawScaled = 800;
    }
  } else {
    // Lower track spans 200 -> 600
    const combined = m1Ratio * 0.5 + m2Ratio * 0.5;
    rawScaled = 200 + combined * 400;
  }

  const clamped = Math.max(200, Math.min(800, rawScaled));
  return Math.round(clamped / 10) * 10;
}

export function computeDomainBreakdown(
  questions: SatQuestion[],
  answers: Record<string, string>
): Record<SatDomain, DomainScoreStat> {
  const stats: Record<SatDomain, DomainScoreStat> = {
    algebra: { correct: 0, total: 0 },
    advanced_math: { correct: 0, total: 0 },
    problem_solving: { correct: 0, total: 0 },
    geometry_trig: { correct: 0, total: 0 },
  };

  for (const q of questions) {
    stats[q.domain].total += 1;
    if (isQuestionAnswerCorrect(q, answers[q.id])) {
      stats[q.domain].correct += 1;
    }
  }
  return stats;
}

export function formatTimerSeconds(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
