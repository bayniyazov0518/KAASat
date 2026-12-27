import React, { useMemo, useState } from 'react';
import {
  Bot,
  Calculator,
  CheckCircle2,
  XCircle,
  FileSpreadsheet,
  Search,
  BookmarkPlus,
  Check,
  ChevronLeft,
  ChevronRight,
  ShieldPlus,
} from 'lucide-react';
import { LangCode, QuestionDifficulty, QuestionType, SatDomain, SatQuestion } from '../types/sat';
import { getDesmosTipByLang, getExplanationByLang, TRANSLATIONS } from '../lib/i18n';
import { isQuestionAnswerCorrect } from '../lib/scoring';
import { MathText } from '../components/MathText';
import { QuestionFigure } from '../components/QuestionFigure';
import { DesmosCalculator, DesmosExpr } from '../components/DesmosCalculator';

interface PracticeViewProps {
  questions: SatQuestion[];
  lang: LangCode;
  isAdmin?: boolean;
  onAddQuestionAdmin?: () => void;
  initialQuestionIds?: string[] | null;
  onClearDrillFilter?: () => void;
  /** A day of the study plan: its own heading, no filters, a way back. */
  planDrill?: { title: string; onBack: () => void } | null;
  onChecked?: (question: SatQuestion, correct: boolean) => void;
  onSaveError: (question: SatQuestion, userAnswer: string) => Promise<void>;
  onAskTutor: (question: SatQuestion, userAnswer?: string) => void;
  onOpenReference: () => void;
}

const DOMAINS: SatDomain[] = ['algebra', 'advanced_math', 'problem_solving', 'geometry_trig'];

export const PracticeView: React.FC<PracticeViewProps> = ({
  questions,
  lang,
  isAdmin = false,
  onAddQuestionAdmin,
  initialQuestionIds,
  onClearDrillFilter,
  planDrill,
  onChecked,
  onSaveError,
  onAskTutor,
  onOpenReference,
}) => {
  const t = TRANSLATIONS[lang];

  const [domainFilter, setDomainFilter] = useState<'all' | SatDomain>('all');
  const [diffFilter, setDiffFilter] = useState<'all' | QuestionDifficulty>('all');
  const [typeFilter, setTypeFilter] = useState<'all' | QuestionType>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState('');
  const [checked, setChecked] = useState(false);
  const [savedIds, setSavedIds] = useState<Record<string, boolean>>({});

  const [showDesmos, setShowDesmos] = useState(false);
  const [desmosExprs, setDesmosExprs] = useState<DesmosExpr[]>([]);
  const [desmosTrigger, setDesmosTrigger] = useState(0);

  const filteredQuestions = useMemo(() => {
    return questions.filter((q) => {
      if (initialQuestionIds && initialQuestionIds.length > 0 && !initialQuestionIds.includes(q.id)) {
        return false;
      }
      if (domainFilter !== 'all' && q.domain !== domainFilter) return false;
      if (diffFilter !== 'all' && q.difficulty !== diffFilter) return false;
      if (typeFilter !== 'all' && q.type !== typeFilter) return false;
      if (searchQuery.trim()) {
        const needle = searchQuery.toLowerCase();
        const hay = `${q.subtopic} ${q.promptEn} ${q.domain}`.toLowerCase();
        if (!hay.includes(needle)) return false;
      }
      return true;
    });
  }, [questions, initialQuestionIds, domainFilter, diffFilter, typeFilter, searchQuery]);

  const safeIdx = Math.min(currentIdx, Math.max(0, filteredQuestions.length - 1));
  const currentQ = filteredQuestions[safeIdx];

  const goToQuestion = (nextIdx: number) => {
    setCurrentIdx(nextIdx);
    setSelectedAnswer('');
    setChecked(false);
  };

  const handleCheck = async () => {
    if (!currentQ || !selectedAnswer.trim()) return;
    setChecked(true);
    const correct = isQuestionAnswerCorrect(currentQ, selectedAnswer);
    onChecked?.(currentQ, correct);
    if (!correct) {
      await onSaveError(currentQ, selectedAnswer);
      setSavedIds((prev) => ({ ...prev, [currentQ.id]: true }));
    }
  };

  const handleOpenPresetInDesmos = () => {
    if (!currentQ) return;
    setShowDesmos(true);
    if (currentQ.desmosPresetLatex.length > 0) {
      setDesmosExprs(
        currentQ.desmosPresetLatex.map((latex, i) => ({
          id: `p_${currentQ.id}_${i}`,
          latex,
          color: ['#2563EB', '#DC2626', '#0D9488'][i % 3],
        }))
      );
      setDesmosTrigger((c) => c + 1);
    }
  };

  const isCorrect = currentQ && checked ? isQuestionAnswerCorrect(currentQ, selectedAnswer) : false;

  const inputBase =
    'px-3 py-2 text-sm rounded-[11px] bg-[var(--bg-subtle)] border border-[var(--border-color)] text-[var(--text-main)] focus:outline-none focus:bg-[var(--bg-surface)] focus:border-[var(--mk-blue)]';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1 max-w-2xl">
          <h1 className="text-2xl font-extrabold text-[var(--text-heading)]">{t.practice.title}</h1>
          <p className="text-sm text-[var(--text-secondary)]">{t.practice.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {isAdmin && onAddQuestionAdmin && (
            <button
              type="button"
              onClick={onAddQuestionAdmin}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-[11px] mk-btn-primary"
            >
              <ShieldPlus className="w-4 h-4" />
              <span>{t.admin.tabQuestion}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setShowDesmos((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-semibold rounded-[11px] border transition-all ${
              showDesmos
                ? 'mk-btn-teal border-transparent'
                : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-color)] hover:border-[var(--mk-teal)] hover:text-[var(--text-heading)]'
            }`}
          >
            <Calculator className="w-4 h-4" />
            <span>{t.practice.toggleDesmos}</span>
          </button>
          <button
            type="button"
            onClick={onOpenReference}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-semibold text-[var(--text-secondary)] bg-[var(--bg-surface)] border border-[var(--border-color)] rounded-[11px] hover:border-[var(--border-strong)] hover:text-[var(--text-heading)] transition-colors"
          >
            <FileSpreadsheet className="w-4 h-4 text-[var(--mk-blue)] dark:text-blue-400" />
            <span>{t.practice.referenceSheet}</span>
          </button>
        </div>
      </div>

      {/* Active Drill Banner (from Error Log or Quick Search) */}
      {initialQuestionIds && initialQuestionIds.length > 0 && (
        <div className="flex items-center justify-between bg-[var(--mk-amber-soft)] border border-amber-300/60 dark:border-amber-500/35 rounded-[14px] px-4 py-3 text-sm text-[var(--text-heading)]">
          <span className="font-semibold">
            {planDrill?.title ?? t.errors.drillMistakes} · {filteredQuestions.length}
          </span>
          {(planDrill || onClearDrillFilter) && (
            <button
              type="button"
              onClick={planDrill?.onBack ?? onClearDrillFilter}
              className="text-xs font-bold text-[var(--mk-amber-ink)] dark:text-amber-300 underline"
            >
              {planDrill ? t.plan.backToPlan : t.practice.resetFilters}
            </button>
          )}
        </div>
      )}

      {/* Filter Bar */}
      {!planDrill && (
      <div className="mk-card rounded-[16px] p-4 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              goToQuestion(0);
            }}
            placeholder={t.practice.searchPlaceholder}
            className={`w-full pl-9 pr-3 placeholder:text-[var(--text-muted)] ${inputBase}`}
          />
        </div>

        <select
          value={domainFilter}
          onChange={(e) => {
            setDomainFilter(e.target.value as 'all' | SatDomain);
            goToQuestion(0);
          }}
          className={inputBase}
        >
          <option value="all">{t.practice.allDomains}</option>
          {DOMAINS.map((d) => (
            <option key={d} value={d}>
              {t.domains[d]}
            </option>
          ))}
        </select>

        <select
          value={diffFilter}
          onChange={(e) => {
            setDiffFilter(e.target.value as 'all' | QuestionDifficulty);
            goToQuestion(0);
          }}
          className={inputBase}
        >
          <option value="all">{t.difficulty.all}</option>
          <option value="easy">{t.difficulty.easy}</option>
          <option value="medium">{t.difficulty.medium}</option>
          <option value="hard">{t.difficulty.hard}</option>
        </select>

        <select
          value={typeFilter}
          onChange={(e) => {
            setTypeFilter(e.target.value as 'all' | QuestionType);
            goToQuestion(0);
          }}
          className={inputBase}
        >
          <option value="all">{t.practice.allTypes}</option>
          <option value="mcq">{t.practice.mcq}</option>
          <option value="spr">{t.practice.spr}</option>
        </select>
      </div>
      )}

      {/* Content Grid */}
      {!currentQ ? (
        <div className="mk-card rounded-[16px] p-10 text-center space-y-3">
          <p className="text-sm text-[var(--text-secondary)]">{t.practice.emptyFilter}</p>
          <button
            type="button"
            onClick={() => {
              setDomainFilter('all');
              setDiffFilter('all');
              setTypeFilter('all');
              setSearchQuery('');
              if (onClearDrillFilter) onClearDrillFilter();
            }}
            className="px-4 py-2 text-sm font-semibold rounded-[11px] mk-btn-primary"
          >
            {t.practice.resetFilters}
          </button>
        </div>
      ) : (
        <div className={`grid grid-cols-1 ${showDesmos ? 'xl:grid-cols-12' : ''} gap-6 items-start`}>
          {showDesmos && (
            <div className="xl:col-span-6">
              <DesmosCalculator
                lang={lang}
                expressions={desmosExprs}
                expressionTrigger={desmosTrigger}
                heightClass="h-[560px]"
              />
            </div>
          )}

          <div
            className={`${
              showDesmos ? 'xl:col-span-6' : 'max-w-3xl'
            } mk-card rounded-[16px] p-6 space-y-6`}
          >
            {/* Clean Unboxed Metadata Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[var(--border-color)]">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)]">
                <span className="font-mono-num font-bold text-[var(--text-heading)]">
                  {safeIdx + 1} / {filteredQuestions.length}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-semibold text-[var(--mk-blue)] dark:text-blue-400">
                  {t.domains[currentQ.domain]}
                </span>
                <span aria-hidden="true">·</span>
                <span>{currentQ.subtopic}</span>
                <span aria-hidden="true">·</span>
                <span className="capitalize">{t.difficulty[currentQ.difficulty]}</span>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={safeIdx === 0}
                  onClick={() => goToQuestion(safeIdx - 1)}
                  className="p-1.5 rounded-[9px] border border-[var(--border-color)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] disabled:opacity-40"
                  aria-label={t.practice.prevQuestion}
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  disabled={safeIdx >= filteredQuestions.length - 1}
                  onClick={() => goToQuestion(safeIdx + 1)}
                  className="p-1.5 rounded-[9px] border border-[var(--border-color)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] disabled:opacity-40"
                  aria-label={t.practice.nextQuestion}
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Question Stem */}
            <div className="text-[16px] text-[var(--text-heading)] leading-relaxed">
              {currentQ.figure && (
                <div className="mb-3 bg-white rounded-[12px] p-2 inline-block border border-[var(--border-color)]">
                  <QuestionFigure figure={currentQ.figure} />
                </div>
              )}
              <MathText text={currentQ.promptEn} />
            </div>

            {/* Answer Controls */}
            {currentQ.type === 'mcq' ? (
              <div className="space-y-2.5">
                {currentQ.choices.map((choice, idx) => {
                  const letter = String.fromCharCode(65 + idx);
                  const isSel = selectedAnswer === letter;
                  const isRightChoice = currentQ.correctAnswers.includes(letter);

                  let style =
                    'border-[var(--border-color)] bg-[var(--bg-surface)] hover:border-[var(--mk-blue)]';
                  if (checked) {
                    if (isRightChoice) {
                      style =
                        'border-emerald-500 bg-emerald-50/80 dark:bg-emerald-950/45 dark:border-emerald-500/70';
                    } else if (isSel && !isRightChoice) {
                      style =
                        'border-red-400 bg-red-50/80 dark:bg-red-950/45 dark:border-red-500/70';
                    }
                  } else if (isSel) {
                    style =
                      'border-[var(--mk-blue)] bg-[var(--mk-blue-soft)]';
                  }

                  return (
                    <button
                      key={letter}
                      type="button"
                      disabled={checked}
                      onClick={() => setSelectedAnswer(letter)}
                      className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-[12px] border text-left transition-colors ${style}`}
                    >
                      <span
                        className={`w-7 h-7 rounded-full border flex items-center justify-center text-xs font-bold shrink-0 ${
                          isSel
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
              <div className="max-w-xs space-y-2">
                <input
                  type="text"
                  disabled={checked}
                  value={selectedAnswer}
                  onChange={(e) => setSelectedAnswer(e.target.value.slice(0, 12))}
                  placeholder={t.bluebook.sprPlaceholder}
                  className="w-full px-3.5 py-2.5 font-mono-num text-base bg-[var(--bg-subtle)] text-[var(--text-heading)] border border-[var(--border-strong)] rounded-[11px] focus:outline-none focus:bg-[var(--bg-surface)] focus:border-[var(--mk-blue)]"
                />
              </div>
            )}

            {/* Action Row */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              {!checked ? (
                <button
                  type="button"
                  disabled={!selectedAnswer.trim()}
                  onClick={handleCheck}
                  className="px-5 py-2.5 text-sm font-bold rounded-[11px] mk-btn-primary disabled:opacity-45 transition-all"
                >
                  {t.practice.checkAnswer}
                </button>
              ) : (
                <div className="flex flex-wrap items-center gap-3">
                  <span
                    className={`inline-flex items-center gap-1.5 text-sm font-bold ${
                      isCorrect
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-red-600 dark:text-red-400'
                    }`}
                  >
                    {isCorrect ? (
                      <CheckCircle2 className="w-4 h-4" />
                    ) : (
                      <XCircle className="w-4 h-4" />
                    )}
                    <span>
                      {isCorrect
                        ? t.practice.correct
                        : `${t.practice.incorrect} (${currentQ.correctAnswers[0]})`}
                    </span>
                  </span>

                  {safeIdx < filteredQuestions.length - 1 && (
                    <button
                      type="button"
                      onClick={() => goToQuestion(safeIdx + 1)}
                      className="px-4 py-2 text-sm font-bold rounded-[10px] mk-btn-primary"
                    >
                      {t.practice.nextQuestion}
                    </button>
                  )}
                  {planDrill && safeIdx === filteredQuestions.length - 1 && (
                    <button
                      type="button"
                      onClick={planDrill.onBack}
                      className="px-4 py-2 text-sm font-bold rounded-[10px] mk-btn-primary"
                    >
                      {t.plan.backToPlan}
                    </button>
                  )}
                </div>
              )}

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={async () => {
                    await onSaveError(currentQ, selectedAnswer || '');
                    setSavedIds((prev) => ({ ...prev, [currentQ.id]: true }));
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[var(--text-secondary)] bg-[var(--bg-subtle)] border border-[var(--border-color)] rounded-[10px] hover:border-[var(--border-strong)] hover:text-[var(--text-heading)]"
                >
                  {savedIds[currentQ.id] ? (
                    <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  ) : (
                    <BookmarkPlus className="w-3.5 h-3.5" />
                  )}
                  <span>
                    {savedIds[currentQ.id] ? t.practice.savedInErrorLog : t.practice.saveToErrorLog}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => onAskTutor(currentQ, selectedAnswer)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-[var(--mk-blue)] dark:text-blue-400 bg-[var(--mk-blue-soft)] hover:brightness-95 rounded-[10px] transition-all"
                >
                  <Bot className="w-3.5 h-3.5" />
                  <span>{t.practice.askAiTutor}</span>
                </button>
              </div>
            </div>

            {/* Revealed Step-by-Step Explanation & Desmos Hack */}
            {checked && (
              <div className="pt-5 border-t border-[var(--border-color)] space-y-4">
                <div className="space-y-1.5">
                  <h3 className="text-xs font-bold text-[var(--text-heading)]">
                    {t.practice.stepExplanation}
                  </h3>
                  <div className="text-sm text-[var(--text-secondary)] leading-relaxed">
                    <MathText text={getExplanationByLang(currentQ, lang)} />
                  </div>
                </div>

                <div className="bg-[var(--bg-subtle)] border border-[var(--border-color)] rounded-[12px] p-4 flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1 flex-1 min-w-[200px]">
                    <div className="text-xs font-bold text-[var(--mk-teal)] dark:text-teal-400">
                      {t.practice.desmosShortcut}
                    </div>
                    <div className="text-sm text-[var(--text-secondary)] leading-relaxed">
                      <MathText text={getDesmosTipByLang(currentQ, lang)} />
                    </div>
                  </div>
                  {currentQ.desmosPresetLatex.length > 0 && (
                    <button
                      type="button"
                      onClick={handleOpenPresetInDesmos}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-[9px] mk-btn-teal shrink-0"
                    >
                      <Calculator className="w-3.5 h-3.5" />
                      <span>{t.practice.openInDesmos}</span>
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
