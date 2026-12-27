import { describe, expect, test } from 'bun:test';
import katex from 'katex';
import { SEED_GLOSSARY_TERMS } from '../src/data/seedGlossary';
import { SEED_PRACTICE_TESTS, SEED_QUESTIONS } from '../src/data/seedQuestions';
import { tokenizeMath } from '../src/components/MathText';
import { parseProgress } from '../src/lib/localProgress';
import { formatTutorReply, tutorProblem } from '../src/lib/platformTutor';
import { isQuestionAnswerCorrect } from '../src/lib/scoring';
import { SatQuestion } from '../src/types/sat';

const spr = (...correctAnswers: string[]) => ({ type: 'spr', correctAnswers, choices: [] }) as unknown as SatQuestion;

describe('typed answers', () => {
  test('equal values count, close ones do not', () => {
    for (const a of ['3.5', '7/2', '3,5']) expect(isQuestionAnswerCorrect(spr('7/2'), a)).toBe(true);
    for (const a of ['3.504', '3.49', '', 'x', '7/0']) expect(isQuestionAnswerCorrect(spr('7/2'), a)).toBe(false);
  });
  test('a long decimal must fill the space', () => {
    for (const a of ['1/3', '.3333', '0.333']) expect(isQuestionAnswerCorrect(spr('1/3'), a)).toBe(true);
    for (const a of ['.33', '0.33', '.333', '0.334']) expect(isQuestionAnswerCorrect(spr('1/3'), a)).toBe(false);
    for (const a of ['.6666', '.6667', '0.666', '0.667']) expect(isQuestionAnswerCorrect(spr('2/3'), a)).toBe(true);
    for (const a of ['-.3333', '-0.333']) expect(isQuestionAnswerCorrect(spr('-1/3'), a)).toBe(true);
  });
});

describe('question bank', () => {
  const texts = (q: SatQuestion) => [q.promptEn, ...q.choices, q.explanationKaa, q.explanationUz, q.explanationRu];
  test('every question is complete and accepts its own answer', () => {
    expect(new Set(SEED_QUESTIONS.map((q) => q.id)).size).toBe(SEED_QUESTIONS.length);
    for (const q of SEED_QUESTIONS) {
      for (const answer of q.correctAnswers) expect(isQuestionAnswerCorrect(q, answer)).toBe(true);
      expect(texts(q).every((s) => s.trim().length > 0)).toBe(true);
      if (q.type === 'mcq') {
        expect(new Set(q.choices).size).toBe(4);
        expect('ABCD').toContain(q.correctAnswers[0]);
      }
    }
  });
  test('every formula can be drawn', () => {
    const all = [...SEED_QUESTIONS.flatMap(texts), ...SEED_GLOSSARY_TERMS.flatMap((g) => [g.definitionKaa, g.definitionUz, g.definitionRu])];
    for (const s of all) {
      for (const token of tokenizeMath(s)) {
        if (token.type === 'text') expect(token.content).not.toContain('$');
        else katex.renderToString(token.content, { throwOnError: true, strict: false });
      }
    }
  });
  test('each test has all three modules', () => {
    for (const t of SEED_PRACTICE_TESTS)
      for (const m of ['module1', 'module2_easy', 'module2_hard'])
        expect(SEED_QUESTIONS.some((q) => q.testId === t.id && q.module === m)).toBe(true);
  });
});

test('test 4 has the size and the mix of topics of the real exam', () => {
  const module = (m: string) => SEED_QUESTIONS.filter((q) => q.testId === 'kaasat_practice_4' && q.module === m);
  for (const second of ['module2_easy', 'module2_hard']) {
    const questions = [...module('module1'), ...module(second)];
    expect(questions.length).toBe(44);
    const count = (d: string) => questions.filter((q) => q.domain === d).length;
    expect([count('algebra'), count('advanced_math'), count('problem_solving'), count('geometry_trig')]).toEqual([15, 15, 7, 7]);
  }
});

test('an escaped dollar sign stays inside its formula', () => {
  expect(tokenizeMath('costs $\\$60$ now')).toEqual([
    { type: 'text', content: 'costs ' },
    { type: 'inline', content: '\\$60' },
    { type: 'text', content: ' now' },
  ]);
});

test('saved work from an untrusted file is checked record by record', () => {
  const good = {
    id: 'err_q', userId: 'guest', questionId: 'q', domain: 'algebra', userAnswer: 'A',
    mistakeReason: 'concept', note: '<img src=x onerror=1>', mastered: false, attemptsCount: 1, updatedAtMs: 1,
  };
  const saved = { attempts: [{ id: 'x' }, null], errors: [good, good, { ...good, id: 'b', domain: 'x' }, { ...good, id: 'c', note: {} }] };
  const parsed = parseProgress(JSON.stringify(saved));
  expect(parsed.attempts).toEqual([]);
  expect(parsed.errors.map((e) => e.id)).toEqual(['err_q']);
  for (const raw of [null, '', '[]', '{"errors":5}', 'null', '{']) expect(parseProgress(raw)).toEqual({ attempts: [], errors: [] });
});

test('AI tutor gets the checked answer within the limit of the proxy', () => {
  for (const q of SEED_QUESTIONS) {
    const problem = tutorProblem(q);
    expect(problem.length).toBeLessThanOrEqual(600);
    expect(problem.endsWith(`Correct answer: ${q.correctAnswers[0]}`)).toBe(true);
    expect(problem).toContain(q.choices.at(-1) ?? q.promptEn);
  }
  expect(formatTutorReply({ summary: 'S', steps: [{ title: 'T', explanation: 'E', formulaLatex: '$x=1$' }, null], finalAnswerLatex: '1' }, 'Juwap')).toContain('$$x=1$$');
  expect(formatTutorReply(null, 'Juwap')).toBe('');
});
