import React, { useState } from 'react';
import { ArrowLeft, Bot, CheckCircle2, XCircle, BookmarkPlus, Check } from 'lucide-react';
import { LangCode, MockAttempt, SatDomain, SatQuestion } from '../types/sat';
import { getDesmosTipByLang, getExplanationByLang, TRANSLATIONS } from '../lib/i18n';
import { isQuestionAnswerCorrect } from '../lib/scoring';
import { MathText } from './MathText';
import { QuestionFigure } from './QuestionFigure';

interface MockScoreReportProps {
  attempt: MockAttempt;
  questions: SatQuestion[];
  lang: LangCode;
  onBack: () => void;
  onSaveMistakes: (wrongQuestions: Array<{ question: SatQuestion; userAnswer: string }>) => Promise<void>;
  onAskTutor: (question: SatQuestion, userAnswer?: string) => void;
}

const DOMAINS: SatDomain[] = ['algebra', 'advanced_math', 'problem_solving', 'geometry_trig'];

export const MockScoreReport: React.FC<MockScoreReportProps> = ({
  attempt,
  questions,
  lang,
  onBack,
  onSaveMistakes,
  onAskTutor,
}) => {
  const t = TRANSLATIONS[lang];
  const [savingMistakes, setSavingMistakes] = useState(false);
  const [savedDone, setSavedDone] = useState(false);

  const wrongItems = questions
    .filter((q) => !isQuestionAnswerCorrect(q, attempt.answers[q.id]))
    .map((q) => ({ question: q, userAnswer: attempt.answers[q.id] || '' }));

  const handleSaveAllMistakes = async () => {
    if (wrongItems.length === 0 || savingMistakes || savedDone) return;
    setSavingMistakes(true);
    try {
      await onSaveMistakes(wrongItems);
      setSavedDone(true);
    } finally {
      setSavingMistakes(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--mk-blue)] dark:text-blue-400 hover:underline"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{t.mock.backToHub}</span>
          </button>
          <h1 className="text-2xl font-extrabold text-[var(--text-heading)]">
            {t.mock.scoreReportTitle}
          </h1>
          <p className="text-sm text-[var(--text-muted)]">
            {attempt.testTitle} ·{' '}
            {attempt.module2Track === 'hard' ? t.dashboard.upperTrack : t.dashboard.lowerTrack}
          </p>
        </div>

        {wrongItems.length > 0 && (
          <button
            type="button"
            onClick={handleSaveAllMistakes}
            disabled={savingMistakes || savedDone}
            className={`inline-flex items-center gap-2 px-4 py-2.5 text-sm font-bold rounded-[11px] transition-all ${
              savedDone
                ? 'bg-emerald-50 dark:bg-emerald-950/45 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-700'
                : 'mk-btn-amber'
            }`}
          >
            {savedDone ? <Check className="w-4 h-4" /> : <BookmarkPlus className="w-4 h-4" />}
            <span>
              {savedDone
                ? t.mock.mistakesSaved
                : `${t.mock.saveMistakesToLog} (${wrongItems.length})`}
            </span>
          </button>
        )}
      </div>

      {/* Score Summary Strip */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="md:col-span-2 mk-hero-surface border border-[var(--border-color)] rounded-[18px] p-6 flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold text-[var(--text-muted)]">
              {t.mock.scaledMathScore}
            </div>
            <div className="font-mono-num text-5xl font-extrabold text-[var(--mk-blue)] dark:text-blue-400 mt-1">
              {attempt.scaledScore}
            </div>
            <div className="text-xs text-[var(--text-secondary)] mt-2">
              {t.mock.adaptiveRouteLabel}:{' '}
              <span className="font-bold text-[var(--text-heading)]">
                {attempt.module2Track === 'hard' ? t.dashboard.upperTrack : t.dashboard.lowerTrack}
              </span>
            </div>
          </div>
          <div className="text-right font-mono-num text-sm font-semibold text-[var(--text-muted)]">
            <div>/ 800</div>
          </div>
        </div>

        <div className="mk-card rounded-[16px] p-6">
          <div className="text-xs font-semibold text-[var(--text-muted)]">
            {t.mock.module1Result}
          </div>
          <div className="font-mono-num text-3xl font-extrabold text-[var(--text-heading)] mt-2">
            {attempt.module1Score} / {attempt.module1Total}
          </div>
          <div className="text-xs text-[var(--text-muted)] mt-1 tabular-nums">
            {Math.round((attempt.module1Score / Math.max(1, attempt.module1Total)) * 100)}%
          </div>
        </div>

        <div className="mk-card rounded-[16px] p-6">
          <div className="text-xs font-semibold text-[var(--text-muted)]">
            {t.mock.module2Result}
          </div>
          <div className="font-mono-num text-3xl font-extrabold text-[var(--text-heading)] mt-2">
            {attempt.module2Score} / {attempt.module2Total}
          </div>
          <div className="text-xs text-[var(--text-muted)] mt-1 tabular-nums">
            {Math.round((attempt.module2Score / Math.max(1, attempt.module2Total)) * 100)}%
          </div>
        </div>
      </div>

      <p className="text-xs text-[var(--text-muted)] leading-relaxed">{t.mock.estimateNote}</p>

      {/* Domain Breakdown */}
      <div className="mk-card rounded-[16px] p-6 space-y-4">
        <h2 className="text-base font-extrabold text-[var(--text-heading)]">
          {t.dashboard.domainMastery}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {DOMAINS.map((dom) => {
            const st = attempt.domainBreakdown?.[dom] || { correct: 0, total: 0 };
            const pct = st.total > 0 ? Math.round((st.correct / st.total) * 100) : 0;
            return (
              <div key={dom} className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[var(--text-secondary)]">
                    {t.domains[dom]}
                  </span>
                  <span className="font-mono-num text-[var(--text-muted)]">
                    {st.correct}/{st.total} ({pct}%)
                  </span>
                </div>
                <div className="h-2 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      pct >= 75 ? 'bg-emerald-500' : pct >= 50 ? 'bg-[#2563EB]' : 'bg-amber-500'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Full Question-by-Question Review */}
      <div className="space-y-4">
        <h2 className="text-lg font-extrabold text-[var(--text-heading)]">
          {t.mock.reviewQuestions}
        </h2>
        <div className="space-y-4">
          {questions.map((q, idx) => {
            const userAns = attempt.answers[q.id] || '';
            const correct = isQuestionAnswerCorrect(q, userAns);
            return (
              <div key={q.id} className="mk-card rounded-[16px] p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border-color)]">
                  <div className="flex items-center gap-2.5 text-xs text-[var(--text-muted)]">
                    <span className="font-mono-num font-bold text-[var(--text-heading)]">
                      #{idx + 1}
                    </span>
                    <span>·</span>
                    <span>{q.module === 'module1' ? 'Module 1' : 'Module 2'}</span>
                    <span>·</span>
                    <span>{t.domains[q.domain]}</span>
                    <span>·</span>
                    <span>{q.subtopic}</span>
                  </div>

                  <div className="flex items-center gap-3">
                    <span
                      className={`inline-flex items-center gap-1 text-xs font-bold ${
                        correct
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-red-600 dark:text-red-400'
                      }`}
                    >
                      {correct ? (
                        <CheckCircle2 className="w-4 h-4" />
                      ) : (
                        <XCircle className="w-4 h-4" />
                      )}
                      <span>{correct ? t.practice.correct : t.practice.incorrect}</span>
                    </span>

                    <button
                      type="button"
                      onClick={() => onAskTutor(q, userAns)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-[var(--mk-blue)] dark:text-blue-400 bg-[var(--mk-blue-soft)] hover:brightness-95 rounded-[9px] transition-all"
                    >
                      <Bot className="w-3.5 h-3.5" />
                      <span>{t.mock.askAiTutor}</span>
                    </button>
                  </div>
                </div>

                <div className="text-sm text-[var(--text-heading)] leading-relaxed">
                  {q.figure && (
                    <div className="mb-3 bg-white rounded-[12px] p-2 inline-block border border-[var(--border-color)]">
                      <QuestionFigure figure={q.figure} />
                    </div>
                  )}
                  <div>
                    <MathText text={q.promptEn} />
                  </div>
                  {q.choices.length > 0 && (
                    <ol className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1.5">
                      {q.choices.map((choice, i) => (
                        <li key={i}>
                          <span className="font-bold">{String.fromCharCode(65 + i)})</span> <MathText text={choice} />
                        </li>
                      ))}
                    </ol>
                  )}
                </div>

                <div className="flex flex-wrap gap-6 text-xs bg-[var(--bg-subtle)] border border-[var(--border-color)] rounded-[10px] px-4 py-2.5">
                  <div>
                    <span className="text-[var(--text-muted)]">{t.mock.yourAnswer}: </span>
                    <span
                      className={`font-mono-num font-bold ${
                        correct
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-red-600 dark:text-red-400'
                      }`}
                    >
                      {userAns || t.mock.unanswered}
                    </span>
                  </div>
                  <div>
                    <span className="text-[var(--text-muted)]">{t.mock.correctAnswer}: </span>
                    <span className="font-mono-num font-bold text-[var(--text-heading)]">
                      {q.correctAnswers[0]}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div className="space-y-1">
                    <div className="text-xs font-bold text-[var(--text-heading)]">
                      {t.practice.stepExplanation}
                    </div>
                    <div className="text-[var(--text-secondary)] leading-relaxed">
                      <MathText text={getExplanationByLang(q, lang)} />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <div className="text-xs font-bold text-[var(--mk-teal)] dark:text-teal-400">
                      {t.practice.desmosShortcut}
                    </div>
                    <div className="text-[var(--text-secondary)] leading-relaxed">
                      <MathText text={getDesmosTipByLang(q, lang)} />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
