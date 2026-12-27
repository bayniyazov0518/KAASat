import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ExternalLink, Home, Plus, Trash2, ZoomIn, ZoomOut } from 'lucide-react';
import { LangCode } from '../types/sat';
import { buildGraph, fitView, formatNumber, PlotPoint, View } from '../lib/graphMath';

const COLORS = ['#2563EB', '#DC2626', '#0D9488', '#7C3AED', '#D97706'];

const TEXT: Record<LangCode, Record<string, string>> = {
  kaa: {
    title: 'Grafik kalkulyator',
    add: 'Qatar qosıw',
    clear: 'Tazalaw',
    remove: 'Qatardı óshiriw',
    row: 'Ańlatpa',
    slider: 'Slider qosıw',
    error: 'Bul jazıwdı oqıy almadım',
    hint: 'Noqatqa basıń: koordinatası shıǵadı. Grafikti súyrep jıljıtıwǵa boladı.',
    desmos: 'Desmos saytı',
    zoomIn: 'Jaqınlatıw',
    zoomOut: 'Uzaqlastırıw',
    home: 'Dáslepki kórinis',
    graph: 'Grafik',
  },
  uz: {
    title: 'Grafik kalkulyator',
    add: 'Qator qoʻshish',
    clear: 'Tozalash',
    remove: 'Qatorni oʻchirish',
    row: 'Ifoda',
    slider: 'Slayder qoʻshish',
    error: 'Bu yozuvni oʻqib boʻlmadi',
    hint: 'Nuqtaga bosing: koordinatasi chiqadi. Grafikni surib siljitish mumkin.',
    desmos: 'Desmos sayti',
    zoomIn: 'Yaqinlashtirish',
    zoomOut: 'Uzoqlashtirish',
    home: 'Boshlangʻich koʻrinish',
    graph: 'Grafik',
  },
  ru: {
    title: 'Графический калькулятор',
    add: 'Добавить строку',
    clear: 'Очистить',
    remove: 'Удалить строку',
    row: 'Выражение',
    slider: 'Добавить слайдер',
    error: 'Не удалось прочитать запись',
    hint: 'Нажмите на точку, чтобы увидеть координаты. График можно перетаскивать.',
    desmos: 'Сайт Desmos',
    zoomIn: 'Приблизить',
    zoomOut: 'Отдалить',
    home: 'Исходный вид',
    graph: 'График',
  },
};

interface Row {
  id: number;
  text: string;
  color: string;
}

let nextId = 1;
const makeRow = (text: string, index: number): Row => ({
  id: nextId++,
  text,
  color: COLORS[index % COLORS.length],
});

function niceStep(span: number): number {
  const raw = span / 8;
  const base = 10 ** Math.floor(Math.log10(raw));
  return [1, 2, 5, 10].map((k) => k * base).find((s) => s >= raw)!;
}

interface GraphCalculatorProps {
  lang: LangCode;
  expressions?: Array<{ latex: string }>;
  expressionTrigger?: number;
}

export const GraphCalculator: React.FC<GraphCalculatorProps> = ({
  lang,
  expressions,
  expressionTrigger = 0,
}) => {
  const t = TEXT[lang];
  const start = () =>
    expressions?.length ? expressions.map((e, i) => makeRow(e.latex, i)) : [makeRow('', 0)];
  const [rows, setRows] = useState<Row[]>(start);
  const model = useMemo(() => buildGraph(rows), [rows]);
  const [view, setView] = useState<View>(() => fitView(model));
  const [picked, setPicked] = useState<PlotPoint | null>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const boxRef = useRef<HTMLDivElement | null>(null);
  const drag = useRef<{ x: number; y: number; view: View; moved: boolean } | null>(null);
  const loaded = useRef(expressionTrigger);

  useEffect(() => {
    if (loaded.current === expressionTrigger) return;
    loaded.current = expressionTrigger;
    const next = start();
    setRows(next);
    setView(fitView(buildGraph(next)));
    setPicked(null);
  }, [expressionTrigger]);

  useEffect(() => {
    const box = boxRef.current!;
    const observer = new ResizeObserver(() => setSize({ w: box.clientWidth, h: box.clientHeight }));
    observer.observe(box);
    return () => observer.disconnect();
  }, []);

  // Points move when a slider moves, so an old label would be wrong.
  const edit = (change: (prev: Row[]) => Row[]) => {
    setPicked(null);
    setRows(change);
  };

  useEffect(() => {
    const canvas = canvasRef.current!;
    const { w, h } = size;
    if (!w || !h) return;
    const ratio = window.devicePixelRatio || 1;
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
    const ctx = canvas.getContext('2d')!;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    const { x0, x1, y0, y1 } = view;
    const px = (x: number) => ((x - x0) / (x1 - x0)) * w;
    const py = (y: number) => h - ((y - y0) / (y1 - y0)) * h;
    const ux = (p: number) => x0 + (p / w) * (x1 - x0);
    const uy = (p: number) => y1 - (p / h) * (y1 - y0);

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, w, h);

    const sx = niceStep(x1 - x0), sy = niceStep(y1 - y0);
    const axisX = Math.min(Math.max(py(0), 0), h - 14), axisY = Math.min(Math.max(px(0), 0), w - 28);
    ctx.font = '11px sans-serif';
    ctx.lineWidth = 1;
    for (let k = Math.ceil(x0 / sx); k * sx <= x1; k += 1) {
      ctx.strokeStyle = k ? '#E2E8F0' : '#475569';
      ctx.beginPath();
      ctx.moveTo(px(k * sx), 0);
      ctx.lineTo(px(k * sx), h);
      ctx.stroke();
      ctx.fillStyle = '#64748B';
      ctx.fillText(formatNumber(k * sx), px(k * sx) + 3, axisX + 12);
    }
    for (let k = Math.ceil(y0 / sy); k * sy <= y1; k += 1) {
      ctx.strokeStyle = k ? '#E2E8F0' : '#475569';
      ctx.beginPath();
      ctx.moveTo(0, py(k * sy));
      ctx.lineTo(w, py(k * sy));
      ctx.stroke();
      ctx.fillStyle = '#64748B';
      if (k) ctx.fillText(formatNumber(k * sy), axisY + 3, py(k * sy) - 3);
    }

    for (const curve of model.curves) {
      ctx.strokeStyle = curve.color;
      ctx.lineWidth = 2.4;
      ctx.setLineDash(curve.region === '<' || curve.region === '>' ? [7, 5] : []);
      if (curve.region) {
        const up = curve.region[0] === '>' ? 1 : -1;
        ctx.globalAlpha = 0.16;
        ctx.fillStyle = curve.color;
        for (let i = 0; i < w; i += 4) {
          for (let j = 0; j < h; j += 4) {
            if (up * curve.f(ux(i + 2), uy(j + 2)) > 0) ctx.fillRect(i, j, 4, 4);
          }
        }
        ctx.globalAlpha = 1;
      }
      ctx.beginPath();
      if (curve.verticals) {
        for (const x of curve.verticals) {
          ctx.moveTo(px(x), 0);
          ctx.lineTo(px(x), h);
        }
      } else if (curve.circle) {
        const { x, y, r } = curve.circle;
        const sizeX = (r / (x1 - x0)) * w, sizeY = (r / (y1 - y0)) * h;
        ctx.ellipse(px(x), py(y), sizeX, sizeY, 0, 0, 2 * Math.PI);
      } else if (curve.explicit) {
        let last = NaN;
        for (let i = 0; i <= w; i += 1) {
          const j = py(curve.explicit(ux(i)));
          const joined = Number.isFinite(last) && Number.isFinite(j) && Math.abs(j - last) < 2 * h;
          if (Number.isFinite(j)) {
            if (joined) ctx.lineTo(i, j);
            else ctx.moveTo(i, j);
          }
          last = j;
        }
      } else {
        // Any other equation: follow the sign change through small squares.
        const s = 4;
        for (let i = 0; i < w; i += s) {
          for (let j = 0; j < h; j += s) {
            const c = [curve.f(ux(i), uy(j)), curve.f(ux(i + s), uy(j)), curve.f(ux(i + s), uy(j + s)), curve.f(ux(i), uy(j + s))];
            const at = [[i, j], [i + s, j], [i + s, j + s], [i, j + s]];
            const cut: number[][] = [];
            for (let k = 0; k < 4; k += 1) {
              const a = c[k], b = c[(k + 1) % 4];
              if (a > 0 === b > 0 || !Number.isFinite(a - b)) continue;
              const q = a / (a - b), p = at[k], n = at[(k + 1) % 4];
              cut.push([p[0] + q * (n[0] - p[0]), p[1] + q * (n[1] - p[1])]);
            }
            if (cut.length >= 2) {
              ctx.moveTo(cut[0][0], cut[0][1]);
              ctx.lineTo(cut[1][0], cut[1][1]);
            }
          }
        }
      }
      ctx.stroke();
      ctx.setLineDash([]);
    }

    const dot = (p: PlotPoint, radius: number, fill: string) => {
      ctx.beginPath();
      ctx.arc(px(p.x), py(p.y), radius, 0, 2 * Math.PI);
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    };
    model.special.forEach((p) => dot(p, 4.5, '#94A3B8'));
    model.points.forEach((p) => dot(p, 5.5, p.color));

    if (picked) {
      dot(picked, 6, '#0F172A');
      const label = `(${formatNumber(picked.x)}, ${formatNumber(picked.y)})`;
      ctx.font = 'bold 13px sans-serif';
      const wide = ctx.measureText(label).width + 14;
      const left = Math.min(Math.max(px(picked.x) + 10, 2), w - wide - 2);
      const top = Math.max(py(picked.y) - 32, 2);
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(left, top, wide, 24);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(label, left + 7, top + 16);
    }
  }, [model, view, size, picked]);

  const zoom = (k: number) =>
    setView((v) => {
      const cx = (v.x0 + v.x1) / 2, cy = (v.y0 + v.y1) / 2;
      const hx = ((v.x1 - v.x0) / 2) * k, hy = ((v.y1 - v.y0) / 2) * k;
      return hx > 1e7 || hx < 1e-3 ? v : { x0: cx - hx, x1: cx + hx, y0: cy - hy, y1: cy + hy };
    });

  const pick = (clientX: number, clientY: number) => {
    const box = canvasRef.current!.getBoundingClientRect();
    let best: PlotPoint | null = null;
    let distance = 22;
    for (const p of [...model.points, ...model.special]) {
      const d = Math.hypot(
        ((p.x - view.x0) / (view.x1 - view.x0)) * size.w - (clientX - box.left),
        size.h - ((p.y - view.y0) / (view.y1 - view.y0)) * size.h - (clientY - box.top)
      );
      if (d < distance) [best, distance] = [p, d];
    }
    setPicked(best);
  };

  const iconButton = 'p-2 rounded-md bg-white/95 border border-slate-300 text-slate-700 hover:bg-slate-100';

  return (
    <div className="flex flex-col h-full bg-white text-slate-900 border border-slate-200 rounded-[14px] overflow-hidden" data-testid="graph-calculator">
      <div className="flex items-center justify-between gap-2 px-3 py-2 bg-[#0f172a] text-white text-xs shrink-0">
        <span className="font-semibold">{t.title}</span>
        <span className="flex items-center gap-3">
          <a
            href="https://www.desmos.com/calculator"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-slate-200 hover:text-white"
          >
            <ExternalLink className="w-3 h-3" /> {t.desmos}
          </a>
          <button type="button" onClick={() => edit(() => [makeRow('', 0)])} className="text-slate-200 hover:text-white">
            {t.clear}
          </button>
        </span>
      </div>
      <div className="flex-1 min-h-0 grid grid-rows-[minmax(0,2fr)_minmax(0,3fr)] sm:grid-rows-1 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <div className="overflow-y-auto border-b sm:border-b-0 sm:border-r border-slate-200 p-2 space-y-2">
          {rows.map((row, i) => {
            const info = model.rows[i];
            const span = info.slider ? Math.max(10, Math.ceil(Math.abs(info.slider.value) / 10) * 10) : 0;
            return (
              <div key={row.id} className="border border-slate-200 rounded-lg px-2 py-1.5">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: row.color }} />
                  <input
                    value={row.text}
                    onChange={(e) => {
                      const text = e.target.value.slice(0, 200);
                      edit((prev) => prev.map((r) => (r.id === row.id ? { ...r, text } : r)));
                    }}
                    aria-label={`${t.row} ${i + 1}`}
                    placeholder="y = 2x + 1"
                    spellCheck={false}
                    autoCapitalize="off"
                    className="flex-1 min-w-0 py-1 text-sm font-mono-num bg-transparent focus:outline-none"
                  />
                  <button
                    type="button"
                    aria-label={t.remove}
                    onClick={() => edit((prev) => prev.filter((r) => r.id !== row.id))}
                    className="p-1 text-slate-400 hover:text-red-600"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                {info.error && <div className="text-[11px] text-red-600">{t.error}</div>}
                {info.missing && (
                  <button
                    type="button"
                    onClick={() =>
                      edit((prev) => [...prev, ...info.missing!.map((n, k) => makeRow(`${n} = 1`, prev.length + k))])
                    }
                    className="text-xs font-semibold text-blue-700 underline"
                  >
                    {t.slider}: {info.missing.join(', ')}
                  </button>
                )}
                {info.value !== undefined && (
                  <div className="text-right text-sm font-mono-num text-slate-700">
                    = {Array.isArray(info.value) ? `[${info.value.map(formatNumber).join(', ')}]` : formatNumber(info.value)}
                  </div>
                )}
                {info.fit && (
                  <div className="text-xs font-mono-num text-slate-700">
                    {Object.entries(info.fit).map(([n, v]) => `${n} = ${formatNumber(v)}`).join(',  ')}
                  </div>
                )}
                {info.slider && (
                  <input
                    type="range"
                    min={-span}
                    max={span}
                    step={0.1}
                    value={info.slider.value}
                    aria-label={info.slider.name}
                    onChange={(e) => {
                      const text = `${info.slider!.name} = ${Number(e.target.value)}`;
                      edit((prev) => prev.map((r) => (r.id === row.id ? { ...r, text } : r)));
                    }}
                    className="w-full accent-blue-600"
                  />
                )}
              </div>
            );
          })}
          <button
            type="button"
            onClick={() => edit((prev) => [...prev, makeRow('', prev.length)])}
            className="inline-flex items-center gap-1 px-2 py-1 text-xs font-semibold text-blue-700"
          >
            <Plus className="w-3.5 h-3.5" /> {t.add}
          </button>
          <p className="px-1 text-[11px] leading-snug text-slate-500">{t.hint}</p>
        </div>
        <div ref={boxRef} className="relative min-h-0 min-w-0 overflow-hidden">
          <canvas
            ref={canvasRef}
            role="img"
            aria-label={t.graph}
            className="absolute inset-0 w-full h-full touch-none cursor-grab"
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              drag.current = { x: e.clientX, y: e.clientY, view, moved: false };
            }}
            onPointerMove={(e) => {
              const d = drag.current;
              if (!d) return;
              const dx = e.clientX - d.x, dy = e.clientY - d.y;
              if (Math.hypot(dx, dy) > 4) d.moved = true;
              if (!d.moved) return;
              const mx = (dx / size.w) * (d.view.x1 - d.view.x0), my = (dy / size.h) * (d.view.y1 - d.view.y0);
              setView({ x0: d.view.x0 - mx, x1: d.view.x1 - mx, y0: d.view.y0 + my, y1: d.view.y1 + my });
            }}
            onPointerUp={(e) => {
              if (drag.current && !drag.current.moved) pick(e.clientX, e.clientY);
              drag.current = null;
            }}
            onPointerCancel={() => (drag.current = null)}
          />
          <div className="absolute right-2 top-2 flex flex-col gap-1">
            <button type="button" aria-label={t.zoomIn} onClick={() => zoom(0.7)} className={iconButton}>
              <ZoomIn className="w-4 h-4" />
            </button>
            <button type="button" aria-label={t.zoomOut} onClick={() => zoom(1 / 0.7)} className={iconButton}>
              <ZoomOut className="w-4 h-4" />
            </button>
            <button type="button" aria-label={t.home} onClick={() => setView(fitView(model))} className={iconButton}>
              <Home className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
