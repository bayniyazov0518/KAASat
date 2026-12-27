import React, { useEffect, useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { LangCode } from '../types/sat';
import { TRANSLATIONS } from '../lib/i18n';
import { IS_PLATFORM } from '../lib/platform';
import { GraphCalculator } from './GraphCalculator';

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
  const [status, setStatus] = useState<'loading' | 'ready' | 'fallback'>(
    IS_PLATFORM ? 'fallback' : 'loading'
  );

  useEffect(() => {
    // The key below is the public demo key of Desmos, for development only. MathKAA therefore
    // uses its own calculator and loads no script from another site.
    if (IS_PLATFORM) return;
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
        <GraphCalculator lang={lang} expressions={expressions} expressionTrigger={expressionTrigger} />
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
