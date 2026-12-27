import React, { useEffect, useState } from 'react';
import { FileSpreadsheet, Play } from 'lucide-react';
import { LangCode } from '../types/sat';
import { TRANSLATIONS } from '../lib/i18n';
import { DESMOS_HACKS, DesmosHack } from '../data/desmosHacks';
import { DesmosCalculator, DesmosExpr } from '../components/DesmosCalculator';

interface DesmosStudioViewProps {
  lang: LangCode;
  initialHackId?: string | null;
  onOpenReference: () => void;
}

export const DesmosStudioView: React.FC<DesmosStudioViewProps> = ({
  lang,
  initialHackId,
  onOpenReference,
}) => {
  const t = TRANSLATIONS[lang].desmos;
  const [activeHack, setActiveHack] = useState<DesmosHack>(() => {
    if (initialHackId) {
      const found = DESMOS_HACKS.find((h) => h.id === initialHackId);
      if (found) return found;
    }
    return DESMOS_HACKS[0];
  });
  const [loadedExpressions, setLoadedExpressions] = useState<DesmosExpr[]>(
    activeHack.expressions
  );
  const [triggerCount, setTriggerCount] = useState(1);

  useEffect(() => {
    if (initialHackId) {
      const found = DESMOS_HACKS.find((h) => h.id === initialHackId);
      if (found) {
        setActiveHack(found);
        setLoadedExpressions(found.expressions);
        setTriggerCount((c) => c + 1);
      }
    }
  }, [initialHackId]);

  const handleLoadHack = (hack: DesmosHack) => {
    setActiveHack(hack);
    setLoadedExpressions(hack.expressions);
    setTriggerCount((c) => c + 1);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1 max-w-2xl">
          <h1 className="text-2xl font-extrabold text-[var(--text-heading)]">{t.title}</h1>
          <p className="text-sm text-[var(--text-secondary)]">{t.subtitle}</p>
        </div>
        <button
          type="button"
          onClick={onOpenReference}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-[var(--text-secondary)] bg-[var(--bg-surface)] border border-[var(--border-color)] rounded-[11px] hover:border-[var(--border-strong)] hover:text-[var(--text-heading)] transition-colors shrink-0"
        >
          <FileSpreadsheet className="w-4 h-4 text-[var(--mk-blue)] dark:text-blue-400" />
          <span>{t.referenceButton}</span>
        </button>
      </div>

      {/* Main Split Workspace: Desmos Left (7 cols), SAT Lifehack Presets Right (5 cols) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-7 space-y-3">
          <DesmosCalculator
            lang={lang}
            expressions={loadedExpressions}
            expressionTrigger={triggerCount}
            heightClass="h-[580px]"
          />
          <div className="mk-card rounded-[14px] p-4 text-sm text-[var(--text-secondary)]">
            <span className="font-bold text-[var(--text-heading)]">{t.tipsHeader} </span>
            {activeHack.howTo[lang]}
          </div>
        </div>

        <div className="xl:col-span-5 mk-card rounded-[16px] overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[var(--border-color)] bg-[var(--bg-subtle)]">
            <h2 className="text-sm font-bold text-[var(--text-heading)]">{t.presetsTitle}</h2>
          </div>
          <div className="divide-y divide-[var(--border-color)]">
            {DESMOS_HACKS.map((hack) => {
              const isSelected = activeHack.id === hack.id;
              return (
                <div
                  key={hack.id}
                  className={`p-4 transition-colors ${
                    isSelected
                      ? 'bg-[var(--mk-teal-soft)]'
                      : 'hover:bg-[var(--bg-subtle)]/50'
                  }`}
                >
                  <div className="text-xs font-semibold text-[var(--mk-teal)] dark:text-teal-400 mb-0.5">
                    {hack.domain}
                  </div>
                  <div className="text-sm font-bold text-[var(--text-heading)]">
                    {hack.title[lang]}
                  </div>
                  <p className="text-xs text-[var(--text-secondary)] mt-1 leading-relaxed">
                    {hack.summary[lang]}
                  </p>
                  <div className="mt-3 flex items-center justify-between gap-2">
                    <code className="text-[11px] font-mono-num text-[var(--text-muted)] truncate max-w-[210px]">
                      {hack.expressions[0]?.latex}
                    </code>
                    <button
                      type="button"
                      onClick={() => handleLoadHack(hack)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-[9px] transition-all shrink-0 ${
                        isSelected
                          ? 'mk-btn-teal'
                          : 'bg-[var(--bg-surface)] border border-[var(--border-color)] text-[var(--text-heading)] hover:border-[var(--mk-teal)] hover:text-[var(--mk-teal)]'
                      }`}
                    >
                      <Play className="w-3 h-3" />
                      <span>{t.loadPreset}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
