export type LangCode = 'kaa' | 'uz' | 'ru';

export type SatDomain =
  | 'algebra'
  | 'advanced_math'
  | 'problem_solving'
  | 'geometry_trig';

export type QuestionDifficulty = 'easy' | 'medium' | 'hard';
export type QuestionType = 'mcq' | 'spr';
export type QuestionModule = 'module1' | 'module2_easy' | 'module2_hard' | 'practice';

export type MistakeReason = 'formula' | 'misread' | 'desmos' | 'careless' | 'concept';

export type AppSection =
  | 'dashboard'
  | 'mock'
  | 'practice'
  | 'desmos'
  | 'glossary'
  | 'errors'
  | 'admin';

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  preferredLang: LangCode;
  targetScore: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface PracticeTest {
  id: string;
  title: string;
  order: number;
  descriptionKaa: string;
  descriptionUz: string;
  descriptionRu: string;
  durationMinutesPerModule: number;
  published: boolean;
  createdBy: string;
  source?: 'seed' | 'cloud';
}

/** Figures are drawn to scale from the numbers in the question. */
export type Figure =
  /** Right angle at the second name; legs are [first–second, second–third]. */
  | { kind: 'triangle'; legs: [number, number]; names: [string, string, string] }
  | { kind: 'equilateral' }
  | { kind: 'arc'; degrees: number; names?: boolean }
  | { kind: 'inscribed'; central: number }
  /** `angle` is the interior angle below the upper line, right of the transversal. */
  | { kind: 'parallel'; angle: number; top: string; bottom: string; names?: boolean }
  | { kind: 'parabola'; a: number; h: number; k: number; line?: number }
  | { kind: 'scatter'; trend: 'up' | 'down' }
  | { kind: 'cylinder' }
  | { kind: 'cones' };

export interface SatQuestion {
  id: string;
  testId: string;
  module: QuestionModule;
  questionNumber: number;
  domain: SatDomain;
  subtopic: string;
  difficulty: QuestionDifficulty;
  type: QuestionType;
  promptEn: string;
  choices: string[];
  correctAnswers: string[];
  explanationKaa: string;
  explanationUz: string;
  explanationRu: string;
  desmosTipKaa: string;
  desmosTipUz: string;
  desmosTipRu: string;
  desmosPresetLatex: string[];
  published: boolean;
  createdBy: string;
  figure?: Figure;
}

export interface GlossaryTerm {
  id: string;
  termEn: string;
  domain: SatDomain;
  translationKaa: string;
  translationUz: string;
  translationRu: string;
  definitionKaa: string;
  definitionUz: string;
  definitionRu: string;
  formulaLatex: string;
  exampleEn: string;
  published: boolean;
  createdBy: string;
}

export interface DomainScoreStat {
  correct: number;
  total: number;
}

export interface MockAttempt {
  id: string;
  userId: string;
  testId: string;
  testTitle: string;
  module1Score: number;
  module1Total: number;
  module2Track: 'easy' | 'hard';
  module2Score: number;
  module2Total: number;
  scaledScore: number;
  domainBreakdown: Record<SatDomain, DomainScoreStat>;
  answers: Record<string, string>;
  status: 'completed';
  createdAtMs: number;
}

export interface ErrorLogEntry {
  id: string;
  userId: string;
  questionId: string;
  domain: SatDomain;
  userAnswer: string;
  mistakeReason: MistakeReason;
  note: string;
  mastered: boolean;
  attemptsCount: number;
  updatedAtMs: number;
}
