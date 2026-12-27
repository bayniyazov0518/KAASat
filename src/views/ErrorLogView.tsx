import React, { useMemo, useState } from 'react';
import { Bot, CheckCircle2, Play, RotateCcw, Trash2 } from 'lucide-react';
import { ErrorLogEntry, LangCode, MistakeReason, SatQuestion } from '../types/sat';
import { TRANSLATIONS } from '../lib/i18n';
import { MathText } from '../components/MathText';

interface ErrorLogViewProps {
  entries: ErrorLogEntry[];
  questions: SatQuestion[];
  lang: LangCode;
  onUpdateEntry: (
    logId: string,
    updates: { mistakeReason?: MistakeReason; note?: string; mastered?: boolean }
  ) => Promise<void>;
  onDeleteEntry: (logId: string) => Promise<void>;
  onLaunchDrill: (questionIds: string[]) => void;
  onAskTutor: (question: SatQuestion, userAnswer?: string) => void;
}

const REASONS: MistakeReason[] = ['formula', 'misread', 'desmos', 'careless', 'concept'];

export const ErrorLogView: React.FC<ErrorLogViewProps> = ({
  entries,
  questions,
  lang,
  onUpdateEntry,
  onDeleteEntry,
  onLaunchDrill,
  onAskTutor,
}) => {
  const t = TRANSLATIONS[lang];
  const [filter, setFilter] = useState<'active' | 'mastered' | 'all'>('active');
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});

  const questionMap = useMemo(() => {
    const map = new Map<string, SatQuestion>();
    for (const q of questions) map.set(q.id, q);
    return map;
  }, [questions]);

  const filtered = useMemo(() => {
    return entries.filter((e) => {
      if (filter === 'active') return !e.mastered;
      if (filter === 'mastered') return e.mastered;
      return true;
    });
  }, [entries, filter]);

  const activeQuestionIds = useMemo(
    () => entries.filter((e) => !e.mastered).map((e) => e.questionId),
    [entries]
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1 max-w-2xl">
          <h1 className="text-2xl font-extrabold text-[var(--text-heading)]">{t.errors.title}</h1>
          <p className="text-sm text-[var(--text-secondary)]">{t.errors.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 p-1 bg-[var(--bg-subtle)] border border-[var(--border-color)] rounded-[11px]">
            {(['active', 'mastered', 'all'] as const).map((tabKey) => (
              <button
                key={tabKey}
                type="button"
                onClick={() => setFilter(tabKey)}
                className={`px-3 py-1.5 text-xs font-bold rounded-[8px] transition-colors whitespace-nowrap ${
                  filter === tabKey
                    ? 'bg-[var(--bg-surface)] text-[var(--mk-blue)] dark:text-blue-400 shadow-sm'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-heading)]'
                }`}
              >
                {tabKey === 'active'
                  ? t.errors.activeOnly
                  : tabKey === 'mastered'
                  ? t.errors.masteredOnly
                  : t.errors.allEntries}
              </button>
            ))}
          </div>

          {activeQuestionIds.length > 0 && (
            <button
              type="button"
              onClick={() => onLaunchDrill(activeQuestionIds)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-bold rounded-[11px] mk-btn-amber transition-all shrink-0"
            >
              <Play className="w-4 h-4" />
              <span>
                {t.errors.drillMistakes} ({activeQuestionIds.length})
              </span>
            </button>
          )}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="mk-card rounded-[16px] p-12 text-center space-y-2">
          <div className="text-base font-bold text-[var(--text-heading)]">{t.errors.emptyState}</div>
          <p className="text-sm text-[var(--text-muted)] max-w-md mx-auto">{t.errors.emptyHint}</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((entry) => {
            const q = questionMap.get(entry.questionId);
            if (!q) return null;
            const draft = noteDrafts[entry.id] !== undefined ? noteDrafts[entry.id] : entry.note;

            return (
              <div key={entry.id} className="mk-card rounded-[16px] p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[var(--border-color)]">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)]">
                    <span className="font-bold text-[var(--text-heading)]">
                      {t.domains[q.domain]}
                    </span>
                    <span>·</span>
                    <span>{q.subtopic}</span>
                    <span>·</span>
                    <span className="font-mono-num">
                      {t.mock.yourAnswer}: {entry.userAnswer || '—'} / {t.mock.correctAnswer}:{' '}
                      {q.correctAnswers[0]}
                    </span>
                    <span>·</span>
                    <span
                      className={
                        entry.mastered
                          ? 'text-emerald-600 dark:text-emerald-400 font-bold'
                          : 'text-[var(--mk-amber-ink)] dark:text-amber-400 font-bold'
                      }
                    >
                      {entry.mastered ? t.errors.masteredOnly : t.errors.activeOnly}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onAskTutor(q, entry.userAnswer)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-[var(--mk-blue)] dark:text-blue-400 bg-[var(--mk-blue-soft)] hover:brightness-95 rounded-[9px]"
                    >
                      <Bot className="w-3.5 h-3.5" />
                      <span>{t.mock.askAiTutor}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onUpdateEntry(entry.id, { mastered: !entry.mastered })}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-[9px] border transition-colors ${
                        entry.mastered
                          ? 'border-[var(--border-color)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
                          : 'border-emerald-300/70 dark:border-emerald-500/40 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300'
                      }`}
                    >
                      {entry.mastered ? (
                        <>
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>{t.errors.reopenError}</span>
                        </>
                      ) : (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>{t.errors.markMastered}</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => onDeleteEntry(entry.id)}
                      className="p-1.5 text-[var(--text-muted)] hover:text-red-600 dark:hover:text-red-400 rounded-[9px] hover:bg-red-50 dark:hover:bg-red-950/40"
                      aria-label={t.errors.deleteEntry}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="text-sm text-[var(--text-main)] leading-relaxed">
                  <MathText text={q.promptEn} />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center pt-1">
                  <div className="md:col-span-4">
                    <label className="block text-[11px] font-semibold text-[var(--text-muted)] mb-1">
                      {t.errors.reasonLabel}
                    </label>
                    <select
                      value={entry.mistakeReason}
                      onChange={(e) =>
                        onUpdateEntry(entry.id, { mistakeReason: e.target.value as MistakeReason })
                      }
                      className="w-full px-3 py-2 text-xs bg-[var(--bg-subtle)] border border-[var(--border-color)] text-[var(--text-main)] rounded-[10px] focus:outline-none focus:border-[var(--mk-blue)]"
                    >
                      {REASONS.map((r) => (
                        <option key={r} value={r}>
                          {t.errors.reasons[r]}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="md:col-span-8">
                    <label className="block text-[11px] font-semibold text-[var(--text-muted)] mb-1">
                      Note
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={draft}
                        onChange={(e) =>
                          setNoteDrafts((prev) => ({ ...prev, [entry.id]: e.target.value }))
                        }
                        placeholder={t.errors.notePlaceholder}
                        className="flex-1 px-3 py-2 text-xs bg-[var(--bg-subtle)] border border-[var(--border-color)] text-[var(--text-main)] placeholder:text-[var(--text-muted)] rounded-[10px] focus:outline-none focus:bg-[var(--bg-surface)] focus:border-[var(--mk-blue)]"
                      />
                      <button
                        type="button"
                        onClick={() => onUpdateEntry(entry.id, { note: draft })}
                        className="px-3.5 py-2 text-xs font-bold rounded-[10px] mk-btn-primary shrink-0"
                      >
                        {t.errors.saveNote}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
