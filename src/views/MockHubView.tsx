import React from 'react';
import { ArrowRight, Clock, Layers, FileText, ClipboardCheck, ShieldPlus } from 'lucide-react';
import { LangCode, MockAttempt, PracticeTest, SatQuestion } from '../types/sat';
import { TRANSLATIONS } from '../lib/i18n';

interface MockHubViewProps {
  tests: PracticeTest[];
  questions: SatQuestion[];
  attempts: MockAttempt[];
  lang: LangCode;
  isAdmin?: boolean;
  onAddTestAdmin?: () => void;
  onStartTest: (test: PracticeTest) => void;
  onViewAttempt: (attempt: MockAttempt) => void;
}

export const MockHubView: React.FC<MockHubViewProps> = ({
  tests,
  questions,
  attempts,
  lang,
  isAdmin = false,
  onAddTestAdmin,
  onStartTest,
  onViewAttempt,
}) => {
  const t = TRANSLATIONS[lang];

  const getDesc = (test: PracticeTest) => {
    if (lang === 'uz') return test.descriptionUz || test.descriptionKaa;
    if (lang === 'ru') return test.descriptionRu || test.descriptionKaa;
    return test.descriptionKaa;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1.5 max-w-3xl">
          <h1 className="text-2xl font-extrabold text-[var(--text-heading)]">{t.mock.title}</h1>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{t.mock.subtitle}</p>
        </div>

        {isAdmin && onAddTestAdmin && (
          <button
            type="button"
            onClick={onAddTestAdmin}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-[11px] mk-btn-primary shrink-0"
          >
            <ShieldPlus className="w-4 h-4" />
            <span>{t.admin.saveTest}</span>
          </button>
        )}
      </div>

      {/* MathKAA Bluebook Mode Notice */}
      <div className="mk-hero-surface border border-[var(--border-color)] rounded-[16px] p-4 md:p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-[11px] bg-[var(--mk-blue-soft)] text-[var(--mk-blue)] dark:text-blue-400 flex items-center justify-center shrink-0">
            <ClipboardCheck className="w-5 h-5" />
          </div>
          <div className="text-sm font-medium text-[var(--text-heading)]">
            {t.mock.bluebookNotice}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-[var(--text-muted)]">
          <span>Module 1 (Routing)</span>
          <span>·</span>
          <span>Module 2 (Adaptive)</span>
          <span>·</span>
          <span>Desmos + Reference Sheet</span>
        </div>
      </div>

      {/* Practice Tests List */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {tests.map((test) => {
          const m1Count = questions.filter((q) => q.testId === test.id && q.module === 'module1').length;
          const m2HardCount = questions.filter((q) => q.testId === test.id && q.module === 'module2_hard').length;
          const latestAttempt = attempts.find((a) => a.testId === test.id);

          return (
            <div
              key={test.id}
              className="mk-card rounded-[16px] p-6 flex flex-col justify-between space-y-5 hover:border-[var(--border-strong)] transition-colors"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="text-xs font-semibold text-[var(--text-muted)]">
                    Digital SAT Math · Adaptive 2-Module
                  </div>
                  {latestAttempt && (
                    <div className="font-mono-num text-sm font-bold text-[var(--mk-blue)] dark:text-blue-400">
                      {t.mock.previousScore}: {latestAttempt.scaledScore}/800
                    </div>
                  )}
                </div>

                <h2 className="text-lg font-extrabold text-[var(--text-heading)]">{test.title}</h2>
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                  {getDesc(test)}
                </p>

                <div className="pt-2 flex flex-wrap items-center gap-5 text-xs text-[var(--text-secondary)]">
                  <span className="inline-flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5 text-[var(--mk-teal)] dark:text-teal-400" />
                    <span className="font-mono-num font-semibold">{m1Count}</span>{' '}
                    {t.mock.questionsCount}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-[var(--mk-amber-ink)] dark:text-amber-400" />
                    <span className="font-mono-num font-semibold">
                      {test.durationMinutesPerModule}
                    </span>{' '}
                    {t.mock.minutesPerMod}
                  </span>
                  <span className="font-mono-num text-[var(--text-muted)]">
                    M2 Hard: {m2HardCount} Qs
                  </span>
                </div>
              </div>

              <div className="pt-4 border-t border-[var(--border-color)] flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  disabled={m1Count === 0}
                  onClick={() => onStartTest(test)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold rounded-[12px] mk-btn-primary disabled:opacity-45 transition-all"
                >
                  <span>{latestAttempt ? t.mock.retake : t.mock.startExam}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                {latestAttempt && (
                  <button
                    type="button"
                    onClick={() => onViewAttempt(latestAttempt)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[var(--text-secondary)] bg-[var(--bg-subtle)] border border-[var(--border-color)] rounded-[10px] hover:border-[var(--border-strong)] hover:text-[var(--text-heading)] transition-colors"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>{t.mock.viewReport}</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
