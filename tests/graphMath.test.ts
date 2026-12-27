import { expect, test } from 'bun:test';
import { DESMOS_HACKS } from '../src/data/desmosHacks';
import { SEED_QUESTIONS } from '../src/data/seedQuestions';
import { buildGraph } from '../src/lib/graphMath';

const graph = (...texts: string[]) => buildGraph(texts.map((text) => ({ text, color: '#000' })));
const has = (g: ReturnType<typeof graph>, x: number, y: number) =>
  g.special.some((p) => Math.abs(p.x - x) < 1e-3 && Math.abs(p.y - y) < 1e-3);

test('values', () => {
  const value = (s: string) => graph(s).rows[0].value as number;
  expect(value('0.35 \\cdot 240')).toBeCloseTo(84);
  expect(value('35% of 240')).toBeCloseTo(84);
  expect(value('-3^2')).toBe(-9);
  expect(value('2^3^2')).toBe(512);
  expect(value('\\frac{5}{13} + \\sqrt{1 - (5/13)^2}')).toBeCloseTo(17 / 13);
  expect(value('median(14, 9, 22, 11, 18, 14, 7)')).toBe(14);
  expect(value('stdev(10,12,14,16,18)')).toBeCloseTo(Math.sqrt(10));
  expect(value('3|2-7|')).toBe(15);
  expect(value('(-8)^{1/3}')).toBeCloseTo(-2);
});

test('functions, sliders and composition', () => {
  expect(graph('f(x) = 3x - 2', 'g(x) = x^2 + 4', 'f(g(3))').rows[2].value).toBe(37);
  expect(graph('y = 2x^2 + bx + 18').rows[0].missing).toEqual(['b']);
  expect(has(graph('y = 2x^2 + bx + 18', 'b = 12'), -3, 0)).toBe(true);
});

test('marked points match the tips', () => {
  expect(has(graph('2x + 3y = 12', 'y = x - 1'), 3, 2)).toBe(true);
  expect(has(graph('y = x^2 - 6x + 5'), 3, -4)).toBe(true);
  const roots = graph('y = |2x - 7|', 'y = 11');
  expect(has(roots, -2, 11) && has(roots, 9, 11)).toBe(true);
  expect(has(graph('18x + 11y = 352', 'x + y = 25'), 11, 14)).toBe(true);
  expect(graph('500 \\cdot 3^{x/4} = 40500').curves[0].verticals).toEqual([16]);
  expect(graph('360 + 40x = 2400').curves[0].verticals).toEqual([51]);
  expect(graph('x^2 + y^2 - 8x + 6y = 24').curves[0].circle).toEqual({ x: 4, y: -3, r: 7 });
  const radical = graph('y = \\sqrt{x + 12}', 'y = x');
  expect(has(radical, 4, 4)).toBe(true);
  expect(has(radical, -3, -3)).toBe(false);
});

test('a pole is not a root', () => {
  expect(graph('y = \\frac{5}{x - 2}').special.filter((p) => p.y === 0)).toEqual([]);
});

test('regression', () => {
  expect(graph('x_1 = [2, 6]', 'y_1 = [5, 17]', 'y_1 \\sim m x_1 + b').rows[2].fit).toEqual({ m: 3, b: -1 });
  const g = graph('x_1 = [0, 1, 2]', 'y_1 = [4, 9, 18]', 'y_1 ~ a x_1^2 + b x_1 + c', 'a(4)^2 + b(4) + c');
  expect(g.rows[2].fit).toEqual({ a: 2, b: 3, c: 4 });
  expect(g.rows[3].value).toBeCloseTo(48);
});

test('typed text is never run as code', () => {
  for (const bad of ['alert(1)', 'constructor', 'x=>x', '__proto__', '2 +', '(((', 'y = ']) {
    const row = graph(bad).rows[0];
    expect(row.value).toBeUndefined();
  }
});

test('every prepared example opens without an error', () => {
  const sets = [
    ...SEED_QUESTIONS.map((q) => [q.id, q.desmosPresetLatex] as const),
    ...DESMOS_HACKS.map((h) => [h.id, h.expressions.map((e) => e.latex)] as const),
  ];
  for (const [id, set] of sets) {
    graph(...set).rows.forEach((row, i) => {
      expect(`${id} ${set[i]} ${row.error ? 'error' : row.missing ?? 'ok'}`).toBe(`${id} ${set[i]} ok`);
    });
  }
});
