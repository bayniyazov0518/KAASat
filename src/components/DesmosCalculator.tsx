import React, { useEffect, useRef, useState } from 'react';
import { RotateCcw, Plus, Trash2 } from 'lucide-react';
import { LangCode } from '../types/sat';
import { TRANSLATIONS } from '../lib/i18n';

declare global {
  interface Window {
    Desmos?: {
      GraphingCalculator: (
        elt: HTMLElement,
        options?: Record<string, unknown>
      ) => DesmosCalculatorInstance;
    };
  }
}

interface DesmosCalculatorInstance {
  setExpression: (expr: { id?: string; latex: string; color?: string }) => void;
  setExpressions: (exprs: Array<{ id?: string; latex: string; color?: string }>) => void;
  setBlank: () => void;
  resize: () => void;
  destroy: () => void;
}

export interface DesmosExpr {
  id: string;
  latex: string;
  color?: string;
}

interface DesmosCalculatorProps {
  lang: LangCode;
  expressions?: DesmosExpr[];
  expressionTrigger?: number;
  heightClass?: string;
  compact?: boolean;
}

let desmosScriptPromise: Promise<boolean> | null = null;

function loadDesmosScript(): Promise<boolean> {
  if (typeof window === 'undefined') return Promise.resolve(false);
  if (window.Desmos) return Promise.resolve(true);
  if (desmosScriptPromise) return desmosScriptPromise;

  desmosScriptPromise = new Promise<boolean>((resolve) => {
    const existing = document.querySelector<HTMLScriptElement>('script[data-desmos-api="true"]');
    if (existing) {
      existing.addEventListener('load', () => resolve(Boolean(window.Desmos)));
      existing.addEventListener('error', () => resolve(false));
      return;
    }

    const script = document.createElement('script');
    script.src =
      'https://www.desmos.com/api/v1.11/calculator.js?apiKey=dcb31709b452b1cf9dc26972add0fda6';
    script.async = true;
    script.dataset.desmosApi = 'true';

    const timeout = window.setTimeout(() => {
      if (!window.Desmos) resolve(false);
    }, 6500);

    script.onload = () => {
      window.clearTimeout(timeout);
      resolve(Boolean(window.Desmos));
    };
    script.onerror = () => {
      window.clearTimeout(timeout);
      resolve(false);
    };
    document.head.appendChild(script);
  });

  return desmosScriptPromise;
}

// --- Built-in Safe Fallback Plotter when Desmos CDN is unreachable ---
function safeEvalMathExpr(raw: string, xVal: number): number | null {
  try {
    let expr = raw
      .replace(/^y\s*=\s*/i, '')
      .replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g, '(($1)/($2))')
      .replace(/\\sqrt\{([^}]+)\}/g, 'Math.sqrt($1)')
      .replace(/\\left\|([^|]+)\\right\|/g, 'Math.abs($1)')
      .replace(/\\cdot/g, '*')
      .replace(/\^/g, '**')
      .replace(/(\d)(x)/gi, '$1*$2')
      .replace(/(\))(\()/g, '$1*$2')
      .replace(/(\d)(\()/g, '$1*$2')
      .replace(/\bpi\b|\\pi/gi, 'Math.PI')
      .replace(/\bsin\b/gi, 'Math.sin')
      .replace(/\bcos\b/gi, 'Math.cos')
      .replace(/\btan\b/gi, 'Math.tan')
      .replace(/\bsqrt\b/gi, 'Math.sqrt')
      .replace(/\babs\b/gi, 'Math.abs');

    if (/[^0-9xX+\-*/().,\sMathPIncostaqrb_]/.test(expr)) {
      return null;
    }
    const fn = new Function('x', `return (${expr});`);
    const result = fn(xVal);
    return typeof result === 'number' && Number.isFinite(result) ? result : null;
  } catch {
    return null;
  }
}

const FallbackGraphingCalculator: React.FC<{
  lang: LangCode;
  initialExprs?: DesmosExpr[];
}> = ({ lang, initialExprs }) => {
  const t = TRANSLATIONS[lang];
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [rows, setRows] = useState<Array<{ id: string; text: string; color: string }>>(() =>
    initialExprs && initialExprs.length > 0
      ? initialExprs.map((e, i) => ({
          id: e.id || `r${i}`,
          text: e.latex,
          color: e.color || ['#1D4ED8', '#DC2626', '#15803D', '#7C3AED'][i % 4],
        }))
      : [{ id: 'r1', text: 'y = x^2 - 4', color: '#1D4ED8' }]
  );

  useEffect(() => {
    if (initialExprs && initialExprs.length > 0) {
      setRows(
        initialExprs.map((e, i) => ({
          id: e.id || `r${i}`,
          text: e.latex,
          color: e.color || ['#1D4ED8', '#DC2626', '#15803D', '#7C3AED'][i % 4],
        }))
      );
    }
  }, [initialExprs]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    const scale = 28;
    const ox = w / 2;
    const oy = h / 2;

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, w, h);

    // Grid
    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 1;
    for (let x = ox % scale; x < w; x += scale) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = oy % scale; y < h; y += scale) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Axes
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, oy);
    ctx.lineTo(w, oy);
    ctx.moveTo(ox, 0);
    ctx.lineTo(ox, h);
    ctx.stroke();

    // Plot curves
    for (const row of rows) {
      if (!row.text.trim()) continue;
      ctx.strokeStyle = row.color;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      let started = false;
      for (let px = 0; px < w; px += 2) {
        const xVal = (px - ox) / scale;
        const yVal = safeEvalMathExpr(row.text, xVal);
        if (yVal === null || Math.abs(yVal) > 50) {
          started = false;
          continue;
        }
        const py = oy - yVal * scale;
        if (!started) {
          ctx.moveTo(px, py);
          started = true;
        } else {
          ctx.lineTo(px, py);
        }
      }
      ctx.stroke();
    }
  }, [rows]);

  return (
    <div className="flex flex-col h-full bg-white border border-slate-200 rounded-lg overflow-hidden">
      <div className="px-3 py-2 bg-slate-50 border-b border-slate-200 text-xs text-slate-600 flex items-center justify-between">
        <span>{t.desmos.fallbackBanner}</span>
        <button
          type="button"
          onClick={() =>
            setRows((prev) => [
              ...prev,
              {
                id: `r_${Date.now()}`,
                text: '',
                color: ['#1D4ED8', '#DC2626', '#15803D', '#7C3AED'][prev.length % 4],
              },
            ])
          }
          className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-[#1E40AF] hover:bg-blue-50 rounded"
        >
          <Plus className="w-3.5 h-3.5" /> Add
        </button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-12 flex-1 min-h-0">
        <div className="md:col-span-5 border-r border-slate-200 p-2.5 space-y-2 overflow-y-auto">
          {rows.map((row, idx) => {
            const evalVal = !row.text.includes('x') && !row.text.includes('y')
              ? safeEvalMathExpr(row.text, 0)
              : null;
            return (
              <div key={row.id} className="border border-slate-200 rounded-md p-2 space-y-1">
                <div className="flex items-center gap-2">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: row.color }}
                  />
                  <input
                    value={row.text}
                    onChange={(e) =>
                      setRows((prev) =>
                        prev.map((r, i) => (i === idx ? { ...r, text: e.target.value } : r))
                      )
                    }
                    placeholder="y = 2x + 1"
                    className="w-full text-xs font-mono text-slate-900 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setRows((prev) => prev.filter((_, i) => i !== idx))}
                    className="text-slate-400 hover:text-red-600"
                    aria-label="Remove expression"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                {evalVal !== null && (
                  <div className="text-right font-mono text-xs text-slate-600">
                    = {Number(evalVal.toFixed(4))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
        <div className="md:col-span-7 flex items-center justify-center bg-white p-2">
          <canvas ref={canvasRef} width={440} height={340} className="w-full h-full object-contain" />
        </div>
      </div>
    </div>
  );
};

export const DesmosCalculator: React.FC<DesmosCalculatorProps> = ({
  lang,
  expressions,
  expressionTrigger = 0,
  heightClass = 'h-[520px]',
  compact = false,
}) => {
  const t = TRANSLATIONS[lang];
  const containerRef = useRef<HTMLDivElement | null>(null);
  const calcRef = useRef<DesmosCalculatorInstance | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'fallback'>('loading');

  useEffect(() => {
    let active = true;
    loadDesmosScript().then((loaded) => {
      if (!active) return;
      if (!loaded || !window.Desmos || !containerRef.current) {
        setStatus('fallback');
        return;
      }
      try {
        const calc = window.Desmos.GraphingCalculator(containerRef.current, {
          expressions: true,
          settingsMenu: true,
          zoomButtons: true,
          keypad: !compact,
          border: false,
          lockViewport: false,
          expressionsTopbar: true,
          autosize: true,
        });
        calcRef.current = calc;
        setStatus('ready');
        if (expressions && expressions.length > 0) {
          calc.setExpressions(expressions);
        }
      } catch {
        setStatus('fallback');
      }
    });

    return () => {
      active = false;
      if (calcRef.current) {
        try {
          calcRef.current.destroy();
        } catch {
          // ignore cleanup error
        }
        calcRef.current = null;
      }
    };
  }, [compact]);

  useEffect(() => {
    if (status === 'ready' && calcRef.current && expressions && expressions.length > 0) {
      try {
        calcRef.current.setBlank();
        calcRef.current.setExpressions(expressions);
      } catch {
        // ignore invalid latex
      }
    }
  }, [status, expressions, expressionTrigger]);

  const handleClear = () => {
    if (calcRef.current) {
      calcRef.current.setBlank();
    }
  };

  if (status === 'fallback') {
    return (
      <div className={heightClass}>
        <FallbackGraphingCalculator lang={lang} initialExprs={expressions} />
      </div>
    );
  }

  return (
    <div className={`relative flex flex-col bg-white border border-[var(--border-color)] rounded-[16px] overflow-hidden shadow-sm ${heightClass}`}>
      <div className="flex items-center justify-between px-3.5 py-2 bg-[#0f172a] text-white text-xs shrink-0">
        <span className="font-medium tracking-tight">Desmos Graphing Calculator · Digital SAT Mode</span>
        <button
          type="button"
          onClick={handleClear}
          className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors"
        >
          <RotateCcw className="w-3 h-3" />
          <span>{t.desmos.clearGraph}</span>
        </button>
      </div>
      <div className="relative flex-1 min-h-0">
        {status === 'loading' && (
          <div className="absolute inset-0 flex items-center justify-center bg-slate-50 text-sm text-slate-500 z-10">
            Loading Desmos Graphing Calculator...
          </div>
        )}
        <div ref={containerRef} className="w-full h-full" />
      </div>
    </div>
  );
};
