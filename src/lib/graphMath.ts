/**
 * Maths behind the built-in graphing calculator. Expressions are parsed, never executed as
 * code, so nothing typed into a row can run in the page.
 */
export type Value = number | number[];
type Env = Record<string, Value>;
type Fn = { arg: string; body: Node };
type Node = (env: Env, fns: Record<string, Fn>) => Value;

export interface Curve {
  color: string;
  /** Negative, zero or positive on the two sides of the curve. */
  f: (x: number, y: number) => number;
  /** y as a function of x, when the row can be written that way. */
  explicit?: (x: number) => number;
  /** x values of vertical lines, when the row has no y. */
  verticals?: number[];
  circle?: { x: number; y: number; r: number };
  region?: '<' | '<=' | '>' | '>=';
}

export interface PlotPoint {
  x: number;
  y: number;
  color: string;
}

export interface RowResult {
  value?: Value;
  /** Set when the row is `k = 4`, which gets a slider. */
  slider?: { name: string; value: number };
  fit?: Record<string, number>;
  missing?: string[];
  error?: boolean;
}

export interface GraphModel {
  rows: RowResult[];
  curves: Curve[];
  points: PlotPoint[];
  /** Intercepts, turning points and intersections. */
  special: PlotPoint[];
}

const STATS: Record<string, (v: number[]) => number> = {
  mean: (v) => v.reduce((a, b) => a + b, 0) / v.length,
  median: (v) => {
    const s = [...v].sort((a, b) => a - b);
    const m = s.length >> 1;
    return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
  },
  // Sample standard deviation, the same as stdev() in Desmos.
  stdev: (v) => {
    const m = v.reduce((a, b) => a + b, 0) / v.length;
    return Math.sqrt(v.reduce((a, b) => a + (b - m) ** 2, 0) / (v.length - 1));
  },
};
const UNARY: Record<string, (v: number) => number> = {
  sin: Math.sin,
  cos: Math.cos,
  tan: Math.tan,
  sqrt: Math.sqrt,
  abs: Math.abs,
  ln: Math.log,
  log: Math.log10,
};
const WORDS = [...Object.keys(STATS), ...Object.keys(UNARY), 'frac', 'pi'].sort(
  (a, b) => b.length - a.length
);

type Token = { t: 'num' | 'id' | 'word' | 'op'; v: string };

function tokenize(raw: string): Token[] {
  const s = raw
    .replace(/\\operatorname\{(\w+)\}/g, '$1')
    .replace(/\\(left|right)/g, '')
    .replace(/\\cdot|\\times|×|·/g, '*')
    .replace(/\\leq?|≤/g, '<=')
    .replace(/\\geq?|≥/g, '>=')
    .replace(/\\sim/g, '~')
    .replace(/%\s*of\b/g, '/100*')
    .replace(/%/g, '/100')
    .replace(/π/g, 'pi')
    .replace(/−/g, '-')
    .replace(/\\/g, '');
  const out: Token[] = [];
  let i = 0;
  while (i < s.length) {
    const rest = s.slice(i);
    if (/^\s/.test(rest)) {
      i += 1;
      continue;
    }
    const num = /^(\d+(\.\d*)?|\.\d+)/.exec(rest);
    if (num) {
      out.push({ t: 'num', v: num[0] });
      i += num[0].length;
      continue;
    }
    const word = WORDS.find((w) => rest.startsWith(w));
    if (word) {
      out.push({ t: 'word', v: word });
      i += word.length;
      continue;
    }
    const id = /^([a-zA-Z])(?:_\{(\w+)\}|_(\w)|(\d+))?/.exec(rest);
    if (id) {
      const sub = id[2] ?? id[3] ?? id[4];
      out.push({ t: 'id', v: sub ? `${id[1]}_${sub}` : id[1] });
      i += id[0].length;
      continue;
    }
    const op = /^(<=|>=|\*\*|[-+*/^()[\]{},|=<>~])/.exec(rest);
    if (!op) throw new Error('syntax');
    out.push({ t: 'op', v: op[0] === '**' ? '^' : op[0] });
    i += op[0].length;
  }
  return out;
}

const map2 = (a: Value, b: Value, f: (x: number, y: number) => number): Value => {
  if (Array.isArray(a)) return a.map((v, i) => f(v, Array.isArray(b) ? b[i] : b));
  if (Array.isArray(b)) return b.map((v) => f(a, v));
  return f(a, b);
};
const map1 = (a: Value, f: (x: number) => number): Value => (Array.isArray(a) ? a.map(f) : f(a));

/** x^(p/q) with an odd q is real for negative x, as on a school calculator. */
function power(a: number, b: number): number {
  const p = a ** b;
  if (!Number.isNaN(p) || !(a < 0)) return p;
  for (const q of [3, 5, 7, 9]) {
    const n = Math.round(b * q);
    if (Math.abs(b * q - n) < 1e-12) return (n % 2 ? -1 : 1) * (-a) ** b;
  }
  return NaN;
}

class Parser {
  private i = 0;
  private bars = 0;
  readonly names = new Set<string>();
  constructor(private tokens: Token[], private fnNames: Set<string>) {}

  parse(): Node {
    const node = this.sum();
    if (this.i < this.tokens.length) throw new Error('syntax');
    return node;
  }
  private is(v: string): boolean {
    const tk = this.tokens[this.i];
    return tk?.t === 'op' && tk.v === v;
  }
  private take(v: string): boolean {
    if (!this.is(v)) return false;
    this.i += 1;
    return true;
  }
  private need(v: string) {
    if (!this.take(v)) throw new Error('syntax');
  }
  private sum(): Node {
    let left = this.product();
    for (;;) {
      if (this.take('+')) {
        const a = left, b = this.product();
        left = (e, f) => map2(a(e, f), b(e, f), (x, y) => x + y);
      } else if (this.take('-')) {
        const a = left, b = this.product();
        left = (e, f) => map2(a(e, f), b(e, f), (x, y) => x - y);
      } else return left;
    }
  }
  private startsFactor(): boolean {
    const tk = this.tokens[this.i];
    if (!tk) return false;
    if (tk.t !== 'op') return true;
    return tk.v === '(' || tk.v === '{' || (tk.v === '|' && this.bars === 0);
  }
  private product(): Node {
    let left = this.unary();
    for (;;) {
      if (this.take('/')) {
        const a = left, b = this.unary();
        left = (e, f) => map2(a(e, f), b(e, f), (x, y) => x / y);
      } else if (this.take('*') || this.startsFactor()) {
        const a = left, b = this.unary();
        left = (e, f) => map2(a(e, f), b(e, f), (x, y) => x * y);
      } else return left;
    }
  }
  private unary(): Node {
    if (this.take('-')) {
      const a = this.unary();
      return (e, f) => map1(a(e, f), (x) => -x);
    }
    if (this.take('+')) return this.unary();
    const base = this.atom();
    if (!this.take('^')) return base;
    const exp = this.unary();
    return (e, f) => map2(base(e, f), exp(e, f), power);
  }
  private group(): Node {
    const close = this.take('{') ? '}' : (this.need('('), ')');
    const outer = this.bars;
    this.bars = 0;
    const node = this.sum();
    this.bars = outer;
    this.need(close);
    return node;
  }
  private list(close: string): Node[] {
    const items = [this.sum()];
    while (this.take(',')) items.push(this.sum());
    this.need(close);
    return items;
  }
  private atom(): Node {
    const tk = this.tokens[this.i];
    if (!tk) throw new Error('syntax');
    if (tk.t === 'num') {
      this.i += 1;
      const v = Number(tk.v);
      return () => v;
    }
    if (tk.t === 'word') {
      this.i += 1;
      if (tk.v === 'pi') return () => Math.PI;
      if (tk.v === 'frac') {
        const a = this.group(), b = this.group();
        return (e, f) => map2(a(e, f), b(e, f), (x, y) => x / y);
      }
      if (STATS[tk.v]) {
        this.need('(');
        const items = this.list(')');
        return (e, f) => STATS[tk.v](items.flatMap((n) => n(e, f)));
      }
      const a = this.group();
      return (e, f) => map1(a(e, f), UNARY[tk.v]);
    }
    if (tk.t === 'id') {
      this.i += 1;
      if (this.fnNames.has(tk.v)) {
        const a = this.group();
        return (e, f) => {
          const fn = f[tk.v];
          return map1(a(e, f), (x) => fn.body({ ...e, [fn.arg]: x }, f) as number);
        };
      }
      if (tk.v === 'e') return () => Math.E;
      this.names.add(tk.v);
      return (e) => e[tk.v];
    }
    if (this.take('[')) {
      const items = this.list(']');
      return (e, f) => items.flatMap((n) => n(e, f));
    }
    if (this.is('|') && this.bars === 0) {
      this.i += 1;
      this.bars = 1;
      const a = this.sum();
      this.bars = 0;
      this.need('|');
      return (e, f) => map1(a(e, f), Math.abs);
    }
    return this.group();
  }
}

const near = (a: number, b: number, tol = 1e-7) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(a), Math.abs(b));
const tidy = (v: number) => {
  const r = Math.round(v * 1e4) / 1e4;
  return Math.abs(v - r) < 1e-6 ? r + 0 : v;
};

const SCAN = 120;
const STEP = 0.0625;

/** Zeros of f, including those where it only touches zero. */
function zeros(f: (x: number) => number): number[] {
  const out: number[] = [];
  const add = (x: number) => {
    if (!out.some((o) => Math.abs(o - x) < 1e-4)) out.push(tidy(x));
  };
  let same = 0;
  let total = 0;
  for (let x = -SCAN; x < SCAN && out.length < 24; x += STEP) {
    const a = f(x);
    const b = f(x + STEP);
    if (!Number.isFinite(a) || !Number.isFinite(b)) continue;
    total += 1;
    if (Math.abs(a) < 1e-9 && Math.abs(b) < 1e-9) {
      same += 1;
      continue;
    }
    if (a === 0) add(x);
    if (a * b < 0) {
      let lo = x, hi = x + STEP;
      for (let k = 0; k < 60; k += 1) {
        const m = (lo + hi) / 2;
        if (f(lo) * f(m) <= 0) hi = m;
        else lo = m;
      }
      // A jump through a pole changes sign without a zero.
      if (Math.abs(f((lo + hi) / 2)) < 1e-4 * Math.max(1, Math.abs(a), Math.abs(b))) add((lo + hi) / 2);
    }
  }
  if (total && same / total > 0.2) return [];
  for (const x of turning(f)) if (Math.abs(f(x)) < 1e-7) add(x);
  return out.sort((a, b) => a - b);
}

function turning(f: (x: number) => number): number[] {
  const out: number[] = [];
  for (let x = -SCAN; x < SCAN && out.length < 12; x += STEP) {
    const a = f(x - STEP), b = f(x), c = f(x + STEP);
    if (![a, b, c].every(Number.isFinite)) continue;
    const sign = b < a && b <= c ? 1 : b > a && b >= c ? -1 : 0;
    if (!sign) continue;
    let lo = x - STEP, hi = x + STEP;
    for (let k = 0; k < 80; k += 1) {
      const p = lo + (hi - lo) / 3, q = hi - (hi - lo) / 3;
      if (sign * f(p) < sign * f(q)) hi = q;
      else lo = p;
    }
    const m = (lo + hi) / 2;
    const rounded = Math.round(m * 1e3) / 1e3;
    const best = Math.abs(m - rounded) < 1e-5 ? rounded : m;
    // Next to a pole the values run away instead of turning.
    if (Math.abs(f(best) - b) <= 10 * Math.max(Math.abs(a - b), Math.abs(c - b), 1e-9)) out.push(best);
  }
  return out;
}

function solveLinear(m: number[][], v: number[]): number[] | null {
  const n = v.length;
  const a = m.map((row, i) => [...row, v[i]]);
  for (let c = 0; c < n; c += 1) {
    let p = c;
    for (let r = c + 1; r < n; r += 1) if (Math.abs(a[r][c]) > Math.abs(a[p][c])) p = r;
    if (Math.abs(a[p][c]) < 1e-10) return null;
    [a[c], a[p]] = [a[p], a[c]];
    for (let r = 0; r < n; r += 1) {
      if (r === c) continue;
      const k = a[r][c] / a[c][c];
      for (let j = c; j <= n; j += 1) a[r][j] -= k * a[c][j];
    }
  }
  return a.map((row, i) => row[n] / row[i]);
}

/** Recognises a straight line or a circle among equations in x and y. */
function classify(curve: Curve) {
  const { f } = curve;
  const c0 = f(0, 0);
  const A = (f(1, 0) + f(-1, 0)) / 2 - c0;
  const B = (f(0, 1) + f(0, -1)) / 2 - c0;
  const D = (f(1, 0) - f(-1, 0)) / 2;
  const E = (f(0, 1) - f(0, -1)) / 2;
  const fits = [[2, 3], [-3, 5], [4, -1.5], [-2.5, -6]].every(([x, y]) =>
    near(f(x, y), A * x * x + B * y * y + D * x + E * y + c0)
  );
  if (!fits) return;
  if (near(A, 0) && near(B, 0) && !near(E, 0)) curve.explicit = (x) => tidy(-(D * x + c0) / E);
  if (near(A, B) && !near(A, 0)) {
    const x = -D / (2 * A), y = -E / (2 * A);
    const r2 = x * x + y * y - c0 / A;
    if (r2 > 0) curve.circle = { x: tidy(x), y: tidy(y), r: tidy(Math.sqrt(r2)) };
  }
}

export function buildGraph(rows: Array<{ text: string; color: string }>): GraphModel {
  const tokens = rows.map((r) => {
    try {
      return tokenize(r.text);
    } catch {
      return null;
    }
  });
  const isOp = (tk: Token | undefined, v: string) => tk?.t === 'op' && tk.v === v;
  const isFnDef = (tk: Token[]) =>
    tk.length > 5 && tk[0].t === 'id' && isOp(tk[1], '(') && tk[2].t === 'id' && isOp(tk[3], ')') &&
    isOp(tk[4], '=') && !['x', 'y'].includes(tk[0].v);
  const fnNames = new Set<string>();
  tokens.forEach((tk) => tk && isFnDef(tk) && fnNames.add(tk[0].v));

  const results: RowResult[] = rows.map(() => ({}));
  const curves: Curve[] = [];
  const points: PlotPoint[] = [];
  const env: Env = {};
  const fns: Record<string, Fn> = {};
  const compile = (tk: Token[]) => {
    const p = new Parser(tk, fnNames);
    return { node: p.parse(), names: p.names };
  };

  // Definitions first, so that a row can use a value given in a later row.
  const pending: number[] = [];
  const definitions: Array<{ i: number; name: string; node: Node; names: Set<string> }> = [];
  tokens.forEach((tk, i) => {
    if (!tk) {
      results[i].error = true;
      return;
    }
    if (!tk.length) return;
    try {
      if (isFnDef(tk)) {
        const { node, names } = compile(tk.slice(5));
        fns[tk[0].v] = { arg: tk[2].v, body: node };
        names.delete(tk[2].v);
        definitions.push({ i, name: '', node, names });
      } else if (tk.length > 2 && tk[0].t === 'id' && isOp(tk[1], '=') && !['x', 'y'].includes(tk[0].v)) {
        const { node, names } = compile(tk.slice(2));
        if (names.has('x') || names.has('y')) pending.push(i);
        else definitions.push({ i, name: tk[0].v, node, names });
      } else pending.push(i);
    } catch {
      results[i].error = true;
    }
  });
  const known = (names: Set<string>, extra: string[] = []) =>
    [...names].filter((n) => !(n in env) && !extra.includes(n));

  const settle = () => {
    for (let pass = 0; pass <= definitions.length; pass += 1) {
      for (const d of definitions) {
        if (d.name && !(d.name in env) && !known(d.names).length) {
          const value = d.node(env, fns);
          env[d.name] = value;
          if (typeof value === 'number') results[d.i].slider = { name: d.name, value };
        }
      }
    }
  };
  settle();

  // Regressions such as y_1 ~ m x_1 + b, which define their own parameters.
  for (const i of [...pending]) {
    const tk = tokens[i]!;
    const at = tk.findIndex((k) => isOp(k, '~'));
    if (at < 0) continue;
    pending.splice(pending.indexOf(i), 1);
    try {
      const left = compile(tk.slice(0, at));
      const right = compile(tk.slice(at + 1));
      const target = left.node(env, fns);
      const params = known(right.names);
      const lists = [...right.names].filter((n) => Array.isArray(env[n]));
      if (!Array.isArray(target) || lists.length !== 1 || !params.length) throw new Error('fit');
      const model = (p: number[]) => {
        const e = { ...env };
        params.forEach((n, k) => (e[n] = p[k]));
        return right.node(e, fns) as number[];
      };
      const zero = model(params.map(() => 0));
      const basis = params.map((_, k) => model(params.map((__, j) => (j === k ? 1 : 0))).map((v, q) => v - zero[q]));
      const probe = model(params.map((_, k) => k + 2));
      const linear = probe.every((v, q) => near(v, zero[q] + basis.reduce((s, b, k) => s + b[q] * (k + 2), 0)));
      const rest = target.map((v, q) => v - zero[q]);
      const dot = (a: number[], b: number[]) => a.reduce((s, v, q) => s + v * b[q], 0);
      const solution = linear && solveLinear(basis.map((a) => basis.map((b) => dot(a, b))), basis.map((a) => dot(a, rest)));
      if (!solution || !solution.every(Number.isFinite)) throw new Error('fit');
      const fit: Record<string, number> = {};
      params.forEach((n, k) => (env[n] = fit[n] = tidy(solution[k])));
      results[i].fit = fit;
      const list = lists[0];
      const xs = env[list] as number[];
      xs.forEach((x, q) => points.push({ x, y: target[q], color: rows[i].color }));
      const explicit = (x: number) => right.node({ ...env, [list]: x }, fns) as number;
      curves.push({ color: rows[i].color, explicit, f: (x, y) => y - explicit(x) });
    } catch {
      results[i].error = true;
    }
  }
  settle();

  for (const d of definitions) {
    const missing = known(d.names);
    if (missing.length) results[d.i].missing = missing;
    else if (!d.name) {
      const name = tokens[d.i]![0].v;
      const explicit = (x: number) => fns[name].body({ ...env, [fns[name].arg]: x }, fns) as number;
      curves.push({ color: rows[d.i].color, explicit, f: (x, y) => y - explicit(x) });
    }
  }

  for (const i of pending) {
    const tk = tokens[i]!;
    const { color } = rows[i];
    try {
      // A point: (3, 2)
      let depth = 0;
      const comma = tk.findIndex((k) => {
        if (k.t === 'op' && '([{'.includes(k.v)) depth += 1;
        if (k.t === 'op' && ')]}'.includes(k.v)) depth -= 1;
        return depth === 1 && isOp(k, ',');
      });
      if (isOp(tk[0], '(') && comma > 0 && isOp(tk[tk.length - 1], ')') && !tk.some((k) => k.t === 'op' && /[=<>~]/.test(k.v))) {
        const a = compile(tk.slice(1, comma));
        const b = compile(tk.slice(comma + 1, -1));
        const missing = known(new Set([...a.names, ...b.names]));
        if (missing.length) results[i].missing = missing;
        else points.push({ x: a.node(env, fns) as number, y: b.node(env, fns) as number, color });
        continue;
      }
      const rel = tk.findIndex((k) => k.t === 'op' && /[=<>]/.test(k.v));
      if (rel < 0) {
        const { node, names } = compile(tk);
        if (names.has('x') && !names.has('y')) {
          const missing = known(names, ['x']);
          if (missing.length) results[i].missing = missing;
          else {
            const explicit = (x: number) => node({ ...env, x }, fns) as number;
            curves.push({ color, explicit, f: (x, y) => y - explicit(x) });
          }
          continue;
        }
        const missing = known(names);
        if (missing.length) results[i].missing = missing;
        else results[i].value = node(env, fns);
        continue;
      }
      const left = compile(tk.slice(0, rel));
      const right = compile(tk.slice(rel + 1));
      const names = new Set([...left.names, ...right.names]);
      const missing = known(names, ['x', 'y']);
      if (missing.length) {
        results[i].missing = missing;
        continue;
      }
      if (!names.has('x') && !names.has('y')) throw new Error('syntax');
      // One mutable environment: this runs for every pixel of a shaded region.
      const e: Env = { ...env };
      const f = (x: number, y: number) => {
        e.x = x;
        e.y = y;
        return (left.node(e, fns) as number) - (right.node(e, fns) as number);
      };
      const curve: Curve = { color, f };
      if (tk[rel].v !== '=') curve.region = tk[rel].v as Curve['region'];
      const loneY = rel === 1 && tk[0].v === 'y' && !right.names.has('y');
      if (loneY) {
        curve.explicit = (x) => {
          e.x = x;
          return right.node(e, fns) as number;
        };
      } else if (!names.has('y')) curve.verticals = zeros((x) => f(x, 0));
      else classify(curve);
      curves.push(curve);
    } catch {
      results[i].error = true;
    }
  }

  const special: PlotPoint[] = [];
  const mark = (x: number, y: number, color: string) => {
    if (!Number.isFinite(x) || !Number.isFinite(y) || special.length > 40) return;
    if (!special.some((p) => Math.abs(p.x - x) < 1e-3 && Math.abs(p.y - y) < 1e-3)) {
      special.push({ x: tidy(x), y: tidy(y), color });
    }
  };
  curves.forEach((c, i) => {
    for (const d of curves.slice(i + 1)) {
      if (c.explicit && d.explicit) {
        for (const x of zeros((v) => c.explicit!(v) - d.explicit!(v))) mark(x, c.explicit(x), '#0F172A');
      }
      const [v, g] = c.verticals ? [c, d] : [d, c];
      if (v.verticals && g.explicit) for (const x of v.verticals) mark(x, g.explicit(x), '#0F172A');
    }
  });
  for (const c of curves) {
    if (c.explicit) {
      mark(0, c.explicit(0), c.color);
      for (const x of zeros(c.explicit)) mark(x, 0, c.color);
      for (const x of turning(c.explicit)) mark(x, c.explicit(x), c.color);
    }
    for (const x of c.verticals ?? []) mark(x, 0, c.color);
    if (c.circle) {
      const { x, y, r } = c.circle;
      mark(x, y + r, c.color);
      mark(x, y - r, c.color);
      mark(x - r, y, c.color);
      mark(x + r, y, c.color);
    }
  }
  return { rows: results, curves, points, special };
}

export interface View {
  x0: number;
  x1: number;
  y0: number;
  y1: number;
}

/** A window that holds the marked points, never smaller than -10..10. */
export function fitView(model: GraphModel): View {
  const all = [...model.points, ...model.special].filter((p) => Math.abs(p.x) < 1e6 && Math.abs(p.y) < 1e6);
  const reach = (vals: number[]) => {
    const lo = Math.min(0, ...vals), hi = Math.max(0, ...vals);
    if (lo >= -9 && hi <= 9) return [-10, 10];
    const pad = (hi - lo) * 0.15;
    return [lo - pad, hi + pad];
  };
  let [x0, x1] = reach(all.map((p) => p.x));
  let [y0, y1] = reach(all.map((p) => p.y));
  if (model.curves.some((c) => c.circle)) {
    const half = Math.max(x1 - x0, y1 - y0) / 2;
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    [x0, x1, y0, y1] = [cx - half, cx + half, cy - half, cy + half];
  }
  return { x0, x1, y0, y1 };
}

export function formatNumber(v: number): string {
  if (!Number.isFinite(v)) return '—';
  if (v !== 0 && (Math.abs(v) >= 1e9 || Math.abs(v) < 1e-4)) return v.toExponential(3);
  return String(Number(v.toFixed(4)));
}
