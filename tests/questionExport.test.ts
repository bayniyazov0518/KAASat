import { expect, test } from 'bun:test';
import { SEED_QUESTIONS } from '../src/data/seedQuestions';
import { questionExport } from '../src/platform/questionExport';

test('the exported bank holds every question, and every figure is a picture of its own', () => {
  const { questions } = questionExport();
  expect(questions.map((q) => q.id)).toEqual(SEED_QUESTIONS.map((q) => q.id));
  const figures = questions.flatMap((q) => ('figure' in q ? [q.figure!] : []));
  expect(figures.length).toBe(SEED_QUESTIONS.filter((q) => q.figure).length);
  for (const { svg, alt } of figures) {
    expect(alt.length).toBeGreaterThan(0);
    expect(svg).toStartWith('<svg xmlns=');
    expect(svg).not.toContain('class=');
    expect(svg).not.toContain('undefined');
  }
});
