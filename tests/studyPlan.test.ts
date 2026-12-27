import { expect, test } from 'bun:test';
import { DIAGNOSTIC_ID, DIAGNOSTIC_QUESTIONS } from '../src/data/diagnostic';
import { SEED_QUESTIONS } from '../src/data/seedQuestions';
import {
  diagnosticTally, EMPTY_PLAN, FINAL_TEST_ID, finishDiagnostic, nextDay, parsePlan, PLAN_DOMAINS, recordPlanAnswer,
  shareQuestions, StudyPlan,
} from '../src/lib/studyPlan';
import { SatDomain } from '../src/types/sat';

const byId = new Map(SEED_QUESTIONS.map((q) => [q.id, q]));
const answersMissing = (weak: SatDomain[]) =>
  Object.fromEntries(DIAGNOSTIC_QUESTIONS.map((q) => [q.id, weak.includes(q.domain) ? '' : q.correctAnswers[0]]));
const finishWeek = (plan: StudyPlan, right: (id: string) => boolean) =>
  plan.weeks.at(-1)!.flat().reduce((p, id) => recordPlanAnswer(p, id, right(id), SEED_QUESTIONS), plan);

test('the diagnostic has one easy, two medium and one hard question from each area', () => {
  for (const d of PLAN_DOMAINS)
    expect(DIAGNOSTIC_QUESTIONS.filter((q) => q.domain === d).map((q) => q.difficulty)).toEqual(['easy', 'medium', 'medium', 'hard']);
});

test('the weakest area gets the most questions, equal areas get equal shares', () => {
  for (const d of PLAN_DOMAINS) {
    const share = shareQuestions(diagnosticTally(answersMissing([d])));
    for (const other of PLAN_DOMAINS) if (other !== d) expect(share[d]).toBeGreaterThan(share[other]);
  }
  for (const weak of [[], PLAN_DOMAINS]) expect(Object.values(shareQuestions(diagnosticTally(answersMissing(weak))))).toEqual([4, 4, 4, 4]);
});

test('four full weeks never repeat a question or use the final test', () => {
  for (const weak of [[], PLAN_DOMAINS, ...PLAN_DOMAINS.map((d) => [d])]) {
    let plan = finishDiagnostic(answersMissing(weak), SEED_QUESTIONS);
    for (let w = 0; w < 4; w++) {
      expect(plan.weeks.length).toBe(w + 1);
      expect(plan.weeks[w].map((day) => day.length)).toEqual([4, 4, 4, 4]);
      plan = finishWeek(plan, (id) => !weak.includes(byId.get(id)!.domain));
    }
    const ids = plan.weeks.flat(2);
    expect(new Set(ids).size).toBe(64);
    expect(ids.some((id) => [FINAL_TEST_ID, DIAGNOSTIC_ID].includes(byId.get(id)!.testId))).toBe(false);
    expect(nextDay(plan)).toBeNull();
  }
});

test('the next week follows the answers of the last one', () => {
  const start = finishDiagnostic(answersMissing([]), SEED_QUESTIONS);
  const plan = finishWeek(start, (id) => byId.get(id)!.domain !== 'geometry_trig');
  const count = (d: SatDomain) => plan.weeks[1].flat().filter((id) => byId.get(id)!.domain === d).length;
  for (const d of PLAN_DOMAINS) if (d !== 'geometry_trig') expect(count('geometry_trig')).toBeGreaterThan(count(d));
});

test('only the first answer to a question of the plan counts', () => {
  const plan = finishDiagnostic(answersMissing([]), SEED_QUESTIONS);
  const id = plan.weeks[0][0][0];
  const once = recordPlanAnswer(plan, id, false, SEED_QUESTIONS);
  expect(once.done).toEqual({ [id]: false });
  expect(recordPlanAnswer(once, id, true, SEED_QUESTIONS)).toBe(once);
  expect(recordPlanAnswer(plan, 't4_m1_q1', true, SEED_QUESTIONS)).toBe(plan);
});

test('a saved plan opens again, and one from an untrusted file is checked', () => {
  const plan = finishWeek(finishDiagnostic(answersMissing(['algebra']), SEED_QUESTIONS), () => true);
  expect(parsePlan(JSON.stringify(plan), SEED_QUESTIONS)).toEqual(plan);
  for (const raw of [null, '', '{', '[]', '5', '{"weeks":5,"answers":[],"done":null}', '{"weeks":[5]}', '{"weeks":[[["nope"]]]}'])
    expect(parsePlan(raw, SEED_QUESTIONS)).toEqual(EMPTY_PLAN);
  const id = plan.weeks[0][0][0];
  const odd = parsePlan(
    JSON.stringify({ answers: { diag_q1: 7, x: 'A' }, weeks: [[[id, id, { a: 1 }, '<img>']]], done: { [id]: 'yes', toString: true } }),
    SEED_QUESTIONS
  );
  expect(odd).toEqual({ answers: {}, weeks: [[[id]]], done: {} });
});
