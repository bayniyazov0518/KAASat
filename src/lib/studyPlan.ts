import { DIAGNOSTIC_ID, DIAGNOSTIC_QUESTIONS } from '../data/diagnostic';
import { DomainScoreStat, SatDomain, SatQuestion } from '../types/sat';
import { isQuestionAnswerCorrect } from './scoring';

/** The plan stays in this browser, with or without an account. */
export const PLAN_KEY = 'mathkaa.kaasat.plan.v1';
export const PLAN_DOMAINS: SatDomain[] = ['algebra', 'advanced_math', 'problem_solving', 'geometry_trig'];
export const PLAN_WEEKS = 4;
export const WEEK_DAYS = 4;
export const DAY_QUESTIONS = 4;
/** Kept out of the plan, so that it is still new at the end of it. */
export const FINAL_TEST_ID = 'kaasat_practice_4';

const WEEK_QUESTIONS = WEEK_DAYS * DAY_QUESTIONS;
const MIN_PER_AREA = 2;
const MAX_PER_AREA = 6;
const LEVELS = ['easy', 'medium', 'hard'];

export interface StudyPlan {
  /** Diagnostic answers. An empty one means "I don't know". */
  answers: Record<string, string>;
  /** Weeks of days of question ids. Empty until the diagnostic is finished. */
  weeks: string[][][];
  /** First answers to the plan's questions: right or wrong. */
  done: Record<string, boolean>;
}

export const EMPTY_PLAN: StudyPlan = { answers: {}, weeks: [], done: {} };

type Tally = Record<SatDomain, DomainScoreStat>;

const emptyTally = (): Tally => ({
  algebra: { correct: 0, total: 0 },
  advanced_math: { correct: 0, total: 0 },
  problem_solving: { correct: 0, total: 0 },
  geometry_trig: { correct: 0, total: 0 },
});

export function diagnosticTally(answers: StudyPlan['answers']): Tally {
  const tally = emptyTally();
  for (const q of DIAGNOSTIC_QUESTIONS) {
    tally[q.domain].total += 1;
    if (isQuestionAnswerCorrect(q, answers[q.id])) tally[q.domain].correct += 1;
  }
  return tally;
}

/** The diagnostic together with everything answered in the plan so far. */
function overallTally(plan: StudyPlan, questions: SatQuestion[]): Tally {
  const tally = diagnosticTally(plan.answers);
  for (const q of questions) {
    if (!Object.hasOwn(plan.done, q.id)) continue;
    tally[q.domain].total += 1;
    if (plan.done[q.id]) tally[q.domain].correct += 1;
  }
  return tally;
}

/** Shares one week's questions between the areas: the more mistakes, the more questions. */
export function shareQuestions(tally: Tally): Record<SatDomain, number> {
  const weight = (d: SatDomain) => 1 + 4 * (1 - tally[d].correct / Math.max(1, tally[d].total));
  const share: Record<SatDomain, number> = {
    algebra: MIN_PER_AREA,
    advanced_math: MIN_PER_AREA,
    problem_solving: MIN_PER_AREA,
    geometry_trig: MIN_PER_AREA,
  };
  for (let left = WEEK_QUESTIONS - MIN_PER_AREA * PLAN_DOMAINS.length; left > 0; left--) {
    const open = PLAN_DOMAINS.filter((d) => share[d] < MAX_PER_AREA);
    const next = open.reduce((best, d) => (weight(d) / share[d] > weight(best) / share[best] ? d : best));
    share[next] += 1;
  }
  return share;
}

function buildWeek(plan: StudyPlan, questions: SatQuestion[]): string[][] {
  const tally = overallTally(plan, questions);
  const share = shareQuestions(tally);
  const used = new Set(plan.weeks.flat(2));
  const pool = questions.filter(
    (q) => q.published && q.testId !== FINAL_TEST_ID && q.testId !== DIAGNOSTIC_ID && !used.has(q.id)
  );
  const secondHalf = plan.weeks.length >= PLAN_WEEKS / 2 ? 1 : 0;

  const picked = PLAN_DOMAINS.flatMap((d) => {
    const rate = tally[d].correct / Math.max(1, tally[d].total);
    const level = Math.min(2, (rate < 0.4 ? 0 : rate < 0.8 ? 1 : 2) + secondHalf);
    const distance = (q: SatQuestion) => Math.abs(LEVELS.indexOf(q.difficulty) - level);
    return pool
      .filter((q) => q.domain === d)
      .sort((a, b) => distance(a) - distance(b))
      .slice(0, share[d]);
  });

  // Dealt out like cards, so that every day mixes the areas.
  return Array.from({ length: WEEK_DAYS }, (_, day) =>
    picked
      .filter((_q, i) => i % WEEK_DAYS === day)
      .sort((a, b) => LEVELS.indexOf(a.difficulty) - LEVELS.indexOf(b.difficulty))
      .map((q) => q.id)
  );
}

export function finishDiagnostic(answers: StudyPlan['answers'], questions: SatQuestion[]): StudyPlan {
  const plan: StudyPlan = { answers, weeks: [], done: {} };
  return { ...plan, weeks: [buildWeek(plan, questions)] };
}

/** Only the first answer counts. The last answer of a week brings the next week. */
export function recordPlanAnswer(
  plan: StudyPlan,
  questionId: string,
  correct: boolean,
  questions: SatQuestion[]
): StudyPlan {
  const ids = plan.weeks.flat(2);
  if (!ids.includes(questionId) || Object.hasOwn(plan.done, questionId)) return plan;
  const next: StudyPlan = { ...plan, done: { ...plan.done, [questionId]: correct } };
  if (next.weeks.length < PLAN_WEEKS && ids.every((id) => Object.hasOwn(next.done, id))) {
    next.weeks = [...next.weeks, buildWeek(next, questions)];
  }
  return next;
}

/** The first day with an unanswered question, or null when all weeks are done. */
export function nextDay(plan: StudyPlan): { week: number; day: number } | null {
  for (const [week, days] of plan.weeks.entries()) {
    const day = days.findIndex((ids) => ids.some((id) => !Object.hasOwn(plan.done, id)));
    if (day >= 0) return { week, day };
  }
  return null;
}

/** The saved text can come from a file someone else made. Ids that are not in the bank are dropped. */
export function parsePlan(raw: string | null, questions: SatQuestion[]): StudyPlan {
  let saved: unknown = null;
  try {
    saved = JSON.parse(raw ?? 'null');
  } catch {
    // Unreadable: start empty.
  }
  const object = (v: unknown) =>
    typeof v === 'object' && v !== null && !Array.isArray(v) ? (v as Record<string, unknown>) : {};
  const root = object(saved);
  const known = new Set(questions.map((q) => q.id));
  const savedAnswers = object(root.answers);
  const answers: StudyPlan['answers'] = {};
  for (const { id } of DIAGNOSTIC_QUESTIONS) {
    const answer = Object.hasOwn(savedAnswers, id) ? savedAnswers[id] : undefined;
    if (typeof answer === 'string' && answer.length <= 40) answers[id] = answer;
  }

  const seen = new Set<string>();
  const weeks = (Array.isArray(root.weeks) ? root.weeks : [])
    .slice(0, PLAN_WEEKS)
    .map((week) =>
      (Array.isArray(week) ? week : []).slice(0, WEEK_DAYS).map((day) =>
        (Array.isArray(day) ? day : []).slice(0, DAY_QUESTIONS).filter((id): id is string => {
          if (typeof id !== 'string' || !known.has(id) || seen.has(id)) return false;
          seen.add(id);
          return true;
        })
      )
    );
  if (weeks.some((week) => week.flat().length === 0)) return { ...EMPTY_PLAN, answers };

  const savedDone = object(root.done);
  const done: StudyPlan['done'] = {};
  for (const id of seen) {
    if (Object.hasOwn(savedDone, id) && typeof savedDone[id] === 'boolean') done[id] = savedDone[id];
  }
  return { answers, weeks, done };
}

export function loadPlan(questions: SatQuestion[]): StudyPlan {
  try {
    return parsePlan(window.localStorage.getItem(PLAN_KEY), questions);
  } catch {
    return EMPTY_PLAN;
  }
}

export function savePlan(plan: StudyPlan) {
  try {
    window.localStorage.setItem(PLAN_KEY, JSON.stringify(plan));
  } catch {
    // Storage is blocked or full: the plan lasts until the page closes.
  }
}
