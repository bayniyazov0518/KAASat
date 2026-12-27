import React, { useMemo, useState } from 'react';
import { ArrowRight, Calculator, CheckCircle2, ClipboardCheck, RotateCcw } from 'lucide-react';
import { LangCode, SatQuestion } from '../types/sat';
import { DIAGNOSTIC_QUESTIONS } from '../data/diagnostic';
import { TRANSLATIONS } from '../lib/i18n';
import { isQuestionAnswerCorrect } from '../lib/scoring';
import { diagnosticTally, FINAL_TEST_ID, nextDay, PLAN_DOMAINS, PLAN_WEEKS, StudyPlan } from '../lib/studyPlan';
import { DesmosCalculator } from '../components/DesmosCalculator';
import { MathText } from '../components/MathText';

interface PlanViewProps {
  plan: StudyPlan;
  questions: SatQuestion[];
  lang: LangCode;
  onAnswerDiagnostic: (questionId: string, answer: string) => void;
  onFinishDiagnostic: (answers: StudyPlan['answers']) => void;
  onRestart: () => void;
  onOpenDay: (week: number, day: number) => void;
  onReviewDiagnostic: (questionIds: string[]) => void;
  onStartTest: (testId: string) => void;
}

export const PlanView: React.FC<PlanViewProps> = (props) => {
  const t = TRANSLATIONS[props.lang].plan;
  const [open, setOpen] = useState(false);
  const ready = props.plan.weeks.length > 0;
  return (
    <div className="space-y-6">
      <div className="space-y-1 max-w-2xl">
        <h1 className="text-2xl font-extrabold text-[var(--text-heading)]">{t.title}</h1>
        <p className="text-sm text-[var(--text-secondary)]">{t.subtitle}</p>
      </div>
      {ready ? (
        <PlanBoard {...props} />
      ) : open ? (
        <Diagnostic {...props} />
      ) : (
        <div className="mk-card rounded-[16px] p-6 max-w-3xl space-y-5">
          <ol className="space-y-3 text-sm text-[var(--text-secondary)] leading-relaxed">
            {t.introSteps.map((step, i) => (
              <li key={step} className="flex gap-3">
                <span className="font-mono-num font-bold text-[var(--mk-blue)] dark:text-blue-400">{i + 1}</span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="inline-flex items-center gap-2 px-5 min-h-11 text-sm font-bold rounded-[12px] mk-btn-primary"
          >
            <span>{Object.keys(props.plan.answers).length ? t.resume : t.start}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
};

const Diagnostic: React.FC<PlanViewProps> = ({ plan, lang, onAnswerDiagnostic, onFinishDiagnostic }) => {
  const dict = TRANSLATIONS[lang];
  const t = dict.plan;
  const [index, setIndex] = useState(() =>
    Math.max(0, DIAGNOSTIC_QUESTIONS.findIndex((q) => !Object.hasOwn(plan.answers, q.id)))
  );
  const question = DIAGNOSTIC_QUESTIONS[index];
  const [answer, setAnswer] = useState('');
  const [showCalculator, setShowCalculator] = useState(false);

  const submit = (value: string) => {
    if (index < DIAGNOSTIC_QUESTIONS.length - 1) {
      onAnswerDiagnostic(question.id, value);
      setIndex(index + 1);
      setAnswer('');
    } else {
      onFinishDiagnostic({ ...plan.answers, [question.id]: value });
    }
  };

  return (
    <div className={`grid grid-cols-1 ${showCalculator ? 'xl:grid-cols-2' : ''} gap-6 items-start`}>
      <form
        className="mk-card rounded-[16px] p-5 md:p-6 max-w-3xl w-full min-w-0 space-y-6"
        onSubmit={(e) => {
          e.preventDefault();
          if (answer.trim()) submit(answer);
        }}
      >
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <span className="font-mono-num text-sm font-bold text-[var(--text-heading)]">
              {index + 1} / {DIAGNOSTIC_QUESTIONS.length}
            </span>
            <button
              type="button"
              aria-pressed={showCalculator}
              onClick={() => setShowCalculator((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 min-h-11 text-sm font-semibold text-[var(--text-secondary)] border border-[var(--border-color)] rounded-[11px] hover:border-[var(--mk-teal)] hover:text-[var(--text-heading)]"
            >
              <Calculator className="w-4 h-4" />
              <span>{dict.practice.toggleDesmos}</span>
            </button>
          </div>
          <div className="h-1.5 bg-[var(--bg-subtle)] rounded-full overflow-hidden">
            <div
              className="h-full bg-[var(--mk-blue)] rounded-full transition-all"
              style={{ width: `${(index / DIAGNOSTIC_QUESTIONS.length) * 100}%` }}
            />
          </div>
        </div>

        <div className="text-[16px] text-[var(--text-heading)] leading-relaxed">
          <MathText text={question.promptEn} />
        </div>

        {question.type === 'mcq' ? (
          <div className="space-y-2.5">
            {question.choices.map((choice, i) => {
              const letter = 'ABCD'[i];
              const selected = answer === letter;
              return (
                <button
                  key={letter}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setAnswer(letter)}
                  className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-[12px] border text-left transition-colors ${
                    selected
                      ? 'border-[var(--mk-blue)] bg-[var(--mk-blue-soft)]'
                      : 'border-[var(--border-color)] bg-[var(--bg-surface)] hover:border-[var(--mk-blue)]'
                  }`}
                >
                  <span
                    className={`w-7 h-7 rounded-full border flex items-center justify-center text-xs font-bold shrink-0 ${
                      selected
                        ? 'bg-[var(--mk-blue)] border-[var(--mk-blue)] text-white'
                        : 'border-[var(--border-strong)] text-[var(--text-secondary)] bg-[var(--bg-subtle)]'
                    }`}
                  >
                    {letter}
                  </span>
                  <span className="text-sm text-[var(--text-main)]">
                    <MathText text={choice} />
                  </span>
                </button>
              );
            })}
          </div>
        ) : (
          <input
            type="text"
            value={answer}
            onChange={(e) => setAnswer(e.target.value.slice(0, 12))}
            aria-label={dict.bluebook.sprPlaceholder}
            placeholder={dict.bluebook.sprPlaceholder}
            className="w-full max-w-xs px-3.5 py-2.5 font-mono-num text-base bg-[var(--bg-subtle)] text-[var(--text-heading)] border border-[var(--border-strong)] rounded-[11px] focus:outline-none focus:border-[var(--mk-blue)]"
          />
        )}

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            disabled={!answer.trim()}
            className="px-5 min-h-11 text-sm font-bold rounded-[11px] mk-btn-primary disabled:opacity-45"
          >
            {index < DIAGNOSTIC_QUESTIONS.length - 1 ? t.next : t.finish}
          </button>
          <button
            type="button"
            onClick={() => submit('')}
            className="px-4 min-h-11 text-sm font-semibold text-[var(--text-secondary)] hover:text-[var(--text-heading)] rounded-[11px]"
          >
            {t.dontKnow}
          </button>
        </div>
      </form>
      {showCalculator && <DesmosCalculator lang={lang} heightClass="h-[520px]" />}
    </div>
  );
};

const PlanBoard: React.FC<PlanViewProps> = ({
  plan,
  questions,
  lang,
  onRestart,
  onOpenDay,
  onReviewDiagnostic,
  onStartTest,
}) => {
  const dict = TRANSLATIONS[lang];
  const t = dict.plan;
  const [confirming, setConfirming] = useState(false);
  const tally = useMemo(() => diagnosticTally(plan.answers), [plan.answers]);
  const byId = useMemo(() => new Map(questions.map((q) => [q.id, q])), [questions]);
  const next = nextDay(plan);
  const rate = (d: (typeof PLAN_DOMAINS)[number]) => tally[d].correct / tally[d].total;
  const lowest = Math.min(...PLAN_DOMAINS.map(rate));
  const weakest = lowest < 1 ? PLAN_DOMAINS.filter((d) => rate(d) === lowest) : [];
  const missed = DIAGNOSTIC_QUESTIONS.filter((q) => !isQuestionAnswerCorrect(q, plan.answers[q.id])).map((q) => q.id);

  return (
    <div className="space-y-6">
      <section className="mk-card rounded-[16px] p-5 md:p-6 space-y-5">
        <h2 className="text-base font-bold text-[var(--text-heading)]">{t.resultTitle}</h2>
        <div className="grid sm:grid-cols-2 gap-x-8 gap-y-4">
          {PLAN_DOMAINS.map((d) => (
            <div key={d} className="space-y-1.5">
              <div className="flex items-baseline justify-between gap-3 text-sm">
                <span className="font-semibold text-[var(--text-heading)]">{dict.domains[d]}</span>
                <span className="font-mono-num text-[var(--text-secondary)]">
                  {tally[d].correct} / {tally[d].total}
                </span>
              </div>
              <div className="h-2 bg-[var(--bg-subtle)] rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full ${weakest.includes(d) ? 'bg-[var(--mk-amber)]' : 'bg-[var(--mk-blue)]'}`}
                  style={{ width: `${rate(d) * 100}%` }}
                />
              </div>
            </div>
          ))}
        </div>
        <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
          {weakest.length === 0
            ? t.allRight
            : weakest.length === PLAN_DOMAINS.length
              ? t.allEqual
              : `${t.focus} ${weakest.map((d) => dict.domains[d]).join(', ')}.`}{' '}
          {t.estimateNote}
        </p>
        {missed.length > 0 && (
          <button
            type="button"
            onClick={() => onReviewDiagnostic(missed)}
            className="px-4 min-h-11 text-sm font-semibold text-[var(--mk-blue)] dark:text-blue-400 bg-[var(--mk-blue-soft)] rounded-[11px]"
          >
            {t.reviewMissed} ({missed.length})
          </button>
        )}
      </section>

      {Array.from({ length: PLAN_WEEKS }, (_, w) => {
        const days = plan.weeks[w];
        if (!days) {
          return next ? (
            <section
              key={w}
              className="rounded-[16px] border border-dashed border-[var(--border-strong)] px-5 py-4 text-sm text-[var(--text-muted)]"
            >
              <span className="font-bold text-[var(--text-secondary)]">{t.week(w + 1)}</span> · {t.weekLocked}
            </section>
          ) : null;
        }
        return (
          <section key={w} className="space-y-3">
            <h2 className="text-base font-bold text-[var(--text-heading)]">{t.week(w + 1)}</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {days.map((ids, d) => {
                const answered = ids.filter((id) => Object.hasOwn(plan.done, id));
                const right = answered.filter((id) => plan.done[id]).length;
                const complete = answered.length === ids.length;
                const current = next?.week === w && next.day === d;
                const areas = PLAN_DOMAINS.filter((dom) => ids.some((id) => byId.get(id)?.domain === dom));
                return (
                  <div
                    key={d}
                    className={`mk-card rounded-[14px] p-4 flex flex-col gap-3 ${current ? 'border-[var(--mk-blue)]' : ''}`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-bold text-[var(--text-heading)]">{t.day(d + 1)}</h3>
                      <span className="inline-flex items-center gap-1 text-xs font-mono-num text-[var(--text-secondary)]">
                        {complete && <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />}
                        {complete ? t.correctOf(right, ids.length) : `${answered.length} / ${ids.length}`}
                      </span>
                    </div>
                    <p className="flex-1 text-xs text-[var(--text-muted)] leading-relaxed">
                      {areas.map((dom) => dict.domains[dom]).join(' · ')}
                    </p>
                    <button
                      type="button"
                      onClick={() => onOpenDay(w, d)}
                      aria-label={`${t.week(w + 1)}, ${t.day(d + 1)}: ${complete ? t.repeat : t.open}`}
                      className={`min-h-11 px-4 text-sm font-bold rounded-[11px] ${
                        current
                          ? 'mk-btn-primary'
                          : 'text-[var(--text-secondary)] border border-[var(--border-color)] hover:border-[var(--border-strong)] hover:text-[var(--text-heading)]'
                      }`}
                    >
                      {complete ? t.repeat : t.open}
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}

      <section className="mk-card rounded-[16px] p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1 max-w-xl">
          <h2 className="text-base font-bold text-[var(--text-heading)]">{t.finalTitle}</h2>
          <p className="text-sm text-[var(--text-secondary)]">{t.finalBody}</p>
        </div>
        <button
          type="button"
          onClick={() => onStartTest(FINAL_TEST_ID)}
          className={`inline-flex items-center gap-2 px-5 min-h-11 text-sm font-bold rounded-[12px] ${
            next ? 'text-[var(--text-secondary)] border border-[var(--border-color)]' : 'mk-btn-primary'
          }`}
        >
          <ClipboardCheck className="w-4 h-4" />
          <span>{t.finalStart}</span>
        </button>
      </section>

      <div className="flex flex-wrap items-center gap-3 text-sm">
        {confirming ? (
          <>
            <span className="text-[var(--text-secondary)]">{t.restartWarning}</span>
            <button
              type="button"
              onClick={onRestart}
              className="px-4 min-h-11 font-bold text-red-600 dark:text-red-400 border border-red-300 dark:border-red-500/50 rounded-[11px]"
            >
              {t.restartConfirm}
            </button>
            <button
              type="button"
              onClick={() => setConfirming(false)}
              className="px-4 min-h-11 font-semibold text-[var(--text-secondary)]"
            >
              {t.cancel}
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={() => setConfirming(true)}
            className="inline-flex items-center gap-1.5 min-h-11 font-semibold text-[var(--text-muted)] hover:text-[var(--text-heading)]"
          >
            <RotateCcw className="w-4 h-4" />
            <span>{t.restart}</span>
          </button>
        )}
      </div>
    </div>
  );
};
