import { DomainScoreStat, ErrorLogEntry, MockAttempt, SatDomain } from '../types/sat';

/** Work done without an account stays in this browser. */
export const PROGRESS_KEY = 'mathkaa.kaasat.v1';
const MAX_ATTEMPTS = 30;
const MAX_ERRORS = 300;

export interface Progress {
  attempts: MockAttempt[];
  errors: ErrorLogEntry[];
}

const DOMAINS: SatDomain[] = ['algebra', 'advanced_math', 'problem_solving', 'geometry_trig'];
const REASONS = ['formula', 'misread', 'desmos', 'careless', 'concept'];

type Raw = Record<string, unknown>;
const isObject = (v: unknown): v is Raw => typeof v === 'object' && v !== null && !Array.isArray(v);
const text = (v: unknown, max: number): v is string => typeof v === 'string' && v.length <= max;
const count = (v: unknown, max: number): v is number => Number.isInteger(v) && (v as number) >= 0 && (v as number) <= max;
const time = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const stat = (v: unknown): v is DomainScoreStat => isObject(v) && count(v.total, 200) && count(v.correct, v.total);

function isAttempt(v: unknown): v is MockAttempt {
  return (
    isObject(v) &&
    text(v.id, 160) &&
    text(v.testId, 160) &&
    text(v.testTitle, 200) &&
    count(v.module1Total, 100) &&
    count(v.module1Score, v.module1Total) &&
    count(v.module2Total, 100) &&
    count(v.module2Score, v.module2Total) &&
    (v.module2Track === 'easy' || v.module2Track === 'hard') &&
    count(v.scaledScore, 800) &&
    v.scaledScore >= 200 &&
    isObject(v.domainBreakdown) &&
    DOMAINS.every((d) => stat((v.domainBreakdown as Raw)[d])) &&
    isObject(v.answers) &&
    Object.values(v.answers).every((a) => text(a, 40)) &&
    time(v.createdAtMs)
  );
}

function isError(v: unknown): v is ErrorLogEntry {
  return (
    isObject(v) &&
    text(v.id, 160) &&
    text(v.questionId, 160) &&
    DOMAINS.includes(v.domain as SatDomain) &&
    text(v.userAnswer, 120) &&
    REASONS.includes(v.mistakeReason as string) &&
    text(v.note, 1000) &&
    typeof v.mastered === 'boolean' &&
    count(v.attemptsCount, 100000) &&
    time(v.updatedAtMs)
  );
}

const unique = <T extends { id: string }>(items: T[]) => [...new Map(items.map((i) => [i.id, i])).values()];

/** The saved text can come from a file someone else made, so every record is checked. */
export function parseProgress(raw: string | null): Progress {
  let saved: unknown = null;
  try {
    saved = JSON.parse(raw ?? 'null');
  } catch {
    // Unreadable: start empty.
  }
  const list = (v: unknown) => (Array.isArray(v) ? v : []);
  const root = isObject(saved) ? saved : {};
  return {
    attempts: unique(list(root.attempts).filter(isAttempt)).slice(0, MAX_ATTEMPTS),
    errors: unique(list(root.errors).filter(isError)).slice(0, MAX_ERRORS),
  };
}

export function loadProgress(): Progress {
  try {
    return parseProgress(window.localStorage.getItem(PROGRESS_KEY));
  } catch {
    return { attempts: [], errors: [] };
  }
}

export function saveProgress({ attempts, errors }: Progress) {
  try {
    window.localStorage.setItem(
      PROGRESS_KEY,
      JSON.stringify({ attempts: attempts.slice(0, MAX_ATTEMPTS), errors: errors.slice(0, MAX_ERRORS) })
    );
  } catch {
    // Storage is blocked or full: the work lasts until the page closes.
  }
}
