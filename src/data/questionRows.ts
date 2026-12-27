import { SatDomain, SatQuestion } from '../types/sat';

export const r = String.raw;
export const ALG: SatDomain = 'algebra';
export const ADV: SatDomain = 'advanced_math';
export const PSD: SatDomain = 'problem_solving';
export const GEO: SatDomain = 'geometry_trig';

/** [domain, subtopic, difficulty, prompt, choices, answers, [kaa, uz, ru], calculator tip, calculator rows] */
export type Row = [
  SatDomain,
  string,
  SatQuestion['difficulty'],
  string,
  string[],
  string[],
  [string, string, string],
  string,
  string[],
];

export const buildQuestions = (
  testId: string,
  module: SatQuestion['module'],
  idPrefix: string,
  rows: Row[]
): SatQuestion[] =>
  rows.map(([domain, subtopic, difficulty, promptEn, choices, correctAnswers, [kaa, uz, ru], tip, rowsLatex], i) => ({
    id: `${idPrefix}_q${i + 1}`,
    testId,
    module,
    questionNumber: i + 1,
    domain,
    subtopic,
    difficulty,
    type: choices.length ? 'mcq' : 'spr',
    promptEn,
    choices,
    correctAnswers,
    explanationKaa: kaa,
    explanationUz: uz,
    explanationRu: ru,
    desmosTipKaa: tip,
    desmosTipUz: tip,
    desmosTipRu: tip,
    desmosPresetLatex: rowsLatex,
    published: true,
    createdBy: 'system',
  }));
