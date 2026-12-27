import React, { useEffect, useMemo, useState } from 'react';
import { RotateCw, Search, ChevronLeft, ChevronRight, CheckCircle2, XCircle, ShieldPlus } from 'lucide-react';
import { GlossaryTerm, LangCode, SatDomain } from '../types/sat';
import { getTermDefinition, getTermTranslation, TRANSLATIONS } from '../lib/i18n';
import { MathText } from '../components/MathText';

interface GlossaryViewProps {
  terms: GlossaryTerm[];
  lang: LangCode;
  isAdmin?: boolean;
  onAddTermAdmin?: () => void;
  initialSearch?: string;
}

const DOMAINS: SatDomain[] = ['algebra', 'advanced_math', 'problem_solving', 'geometry_trig'];

export const GlossaryView: React.FC<GlossaryViewProps> = ({
  terms,
  lang,
  isAdmin = false,
  onAddTermAdmin,
  initialSearch = '',
}) => {
  const t = TRANSLATIONS[lang];
  const [tab, setTab] = useState<'browse' | 'flashcards' | 'quiz'>('browse');
  const [domainFilter, setDomainFilter] = useState<'all' | SatDomain>('all');
  const [search, setSearch] = useState(initialSearch);

  useEffect(() => {
    if (initialSearch) {
      setSearch(initialSearch);
      setTab('browse');
    }
  }, [initialSearch]);

  // Flashcards state
  const [cardIdx, setCardIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);

  // Quiz state
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizScore, setQuizScore] = useState(0);
  const [quizTotal, setQuizTotal] = useState(0);
  const [quizChoice, setQuizChoice] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return terms.filter((item) => {
      if (domainFilter !== 'all' && item.domain !== domainFilter) return false;
      if (search.trim()) {
        const needle = search.toLowerCase();
        const hay = `${item.termEn} ${item.translationKaa} ${item.translationUz} ${item.translationRu}`.toLowerCase();
        if (!hay.includes(needle)) return false;
      }
      return true;
    });
  }, [terms, domainFilter, search]);

  const activeCard = filtered[cardIdx % Math.max(1, filtered.length)];

  const quizQuestion = useMemo(() => {
    if (terms.length < 4) return null;
    const target = terms[quizIdx % terms.length];
    const distractors: GlossaryTerm[] = [];
    let offset = 1;
    while (distractors.length < 3 && offset < terms.length) {
      const candidate = terms[(quizIdx + offset * 5) % terms.length];
      if (candidate.id !== target.id && !distractors.some((d) => d.id === candidate.id)) {
        distractors.push(candidate);
      }
      offset += 1;
    }
    const options = [target, ...distractors].sort((a, b) => a.id.localeCompare(b.id));
    return { target, options };
  }, [terms, quizIdx]);

  const handleSelectQuiz = (termId: string) => {
    if (quizChoice || !quizQuestion) return;
    setQuizChoice(termId);
    setQuizTotal((n) => n + 1);
    if (termId === quizQuestion.target.id) {
      setQuizScore((s) => s + 1);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1 max-w-2xl">
          <h1 className="text-2xl font-extrabold text-[var(--text-heading)]">{t.glossary.title}</h1>
          <p className="text-sm text-[var(--text-secondary)]">{t.glossary.subtitle}</p>
        </div>

        {/* Mode Segmented Control + Admin-Only Add Term Button */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {isAdmin && onAddTermAdmin && (
            <button
              type="button"
              onClick={onAddTermAdmin}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-[11px] mk-btn-primary"
            >
              <ShieldPlus className="w-4 h-4" />
              <span>{t.admin.tabGlossary}</span>
            </button>
          )}
          <div className="flex items-center gap-1 p-1 bg-[var(--bg-subtle)] border border-[var(--border-color)] rounded-[11px]">
          {(['browse', 'flashcards', 'quiz'] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setTab(mode)}
              className={`px-3.5 py-1.5 text-xs font-bold rounded-[8px] transition-all whitespace-nowrap ${
                tab === mode
                  ? 'bg-[var(--bg-surface)] text-[var(--mk-blue)] dark:text-blue-400 shadow-sm'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-heading)]'
              }`}
            >
              {mode === 'browse'
                ? t.glossary.browseTab
                : mode === 'flashcards'
                ? t.glossary.flashcardsTab
                : t.glossary.quizTab}
            </button>
          ))}
          </div>
        </div>
      </div>

      {/* Browse Tab */}
      {tab === 'browse' && (
        <div className="space-y-4">
          <div className="mk-card rounded-[16px] p-4 flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[220px]">
              <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t.glossary.searchPlaceholder}
                className="w-full pl-9 pr-3 py-2 text-sm bg-[var(--bg-subtle)] border border-[var(--border-color)] text-[var(--text-main)] placeholder:text-[var(--text-muted)] rounded-[11px] focus:outline-none focus:bg-[var(--bg-surface)] focus:border-[var(--mk-blue)]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1 p-1 bg-[var(--bg-subtle)] border border-[var(--border-color)] rounded-[11px]">
              <button
                type="button"
                onClick={() => setDomainFilter('all')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-[8px] transition-colors ${
                  domainFilter === 'all'
                    ? 'bg-[var(--bg-surface)] text-[var(--text-heading)] shadow-sm'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-heading)]'
                }`}
              >
                {t.practice.allDomains}
              </button>
              {DOMAINS.map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDomainFilter(d)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-[8px] transition-colors whitespace-nowrap ${
                    domainFilter === d
                      ? 'bg-[var(--bg-surface)] text-[var(--text-heading)] shadow-sm'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-heading)]'
                  }`}
                >
                  {t.domains[d]}
                </button>
              ))}
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="mk-card rounded-[16px] p-10 text-center text-sm text-[var(--text-muted)]">
              {t.glossary.noResults}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filtered.map((item) => (
                <div
                  key={item.id}
                  className="mk-card rounded-[16px] p-5 flex flex-col justify-between space-y-3 hover:border-[var(--border-strong)] transition-colors"
                >
                  <div className="space-y-2">
                    <div className="text-xs font-semibold text-[var(--mk-teal)] dark:text-teal-400">
                      {t.domains[item.domain]}
                    </div>
                    <div>
                      <h3 className="text-base font-extrabold text-[var(--text-heading)]">
                        {item.termEn}
                      </h3>
                      <div className="text-sm font-bold text-[var(--mk-blue)] dark:text-blue-400 mt-0.5">
                        {getTermTranslation(item, lang)}
                      </div>
                      <div className="text-xs text-[var(--text-muted)] mt-1">
                        KAA: {item.translationKaa} · UZ: {item.translationUz} · RU: {item.translationRu}
                      </div>
                    </div>
                    <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                      {getTermDefinition(item, lang)}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[var(--border-color)] space-y-2">
                    {item.formulaLatex && (
                      <div className="bg-[var(--bg-subtle)] border border-[var(--border-color)] rounded-[10px] px-3 py-2 text-sm text-[var(--text-heading)] overflow-x-auto">
                        <span className="text-xs text-[var(--text-muted)] mr-2">
                          {t.glossary.formula}:
                        </span>
                        <MathText text={`$${item.formulaLatex}$`} />
                      </div>
                    )}
                    {item.exampleEn && (
                      <div className="text-xs text-[var(--text-secondary)] leading-relaxed">
                        <span className="font-semibold text-[var(--text-heading)]">
                          {t.glossary.satExample}:{' '}
                        </span>
                        {item.exampleEn}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Flashcards Tab */}
      {tab === 'flashcards' && activeCard && (
        <div className="max-w-2xl mx-auto space-y-5">
          <div className="text-center text-xs text-[var(--text-muted)] font-mono-num">
            {(cardIdx % filtered.length) + 1} / {filtered.length} · {t.domains[activeCard.domain]}
          </div>

          <button
            type="button"
            onClick={() => setFlipped((f) => !f)}
            className="w-full min-h-[280px] mk-hero-surface border border-[var(--border-color)] rounded-[20px] p-8 flex flex-col items-center justify-center text-center space-y-4 hover:border-[var(--mk-blue)] transition-colors"
          >
            {!flipped ? (
              <>
                <div className="text-xs font-semibold text-[var(--text-muted)]">
                  English SAT Math Term
                </div>
                <div className="text-3xl font-extrabold text-[var(--text-heading)]">
                  {activeCard.termEn}
                </div>
                {activeCard.formulaLatex && (
                  <div className="text-lg text-[var(--mk-blue)] dark:text-blue-400 pt-2">
                    <MathText text={`$${activeCard.formulaLatex}$`} />
                  </div>
                )}
                <div className="inline-flex items-center gap-1.5 text-xs text-[var(--text-muted)] pt-4">
                  <RotateCw className="w-3.5 h-3.5" />
                  <span>{t.glossary.flipCard}</span>
                </div>
              </>
            ) : (
              <>
                <div className="text-xs text-[var(--text-muted)]">{activeCard.termEn}</div>
                <div className="text-2xl font-extrabold text-[var(--mk-blue)] dark:text-blue-400">
                  {getTermTranslation(activeCard, lang)}
                </div>
                <p className="text-sm text-[var(--text-secondary)] max-w-lg leading-relaxed">
                  {getTermDefinition(activeCard, lang)}
                </p>
                <div className="text-xs text-[var(--text-muted)] pt-2">
                  KAA: {activeCard.translationKaa} · UZ: {activeCard.translationUz} · RU:{' '}
                  {activeCard.translationRu}
                </div>
              </>
            )}
          </button>

          <div className="flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                setFlipped(false);
                setCardIdx((i) => (i - 1 + filtered.length) % filtered.length);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-[var(--text-secondary)] bg-[var(--bg-surface)] border border-[var(--border-color)] rounded-[11px] hover:border-[var(--border-strong)] hover:text-[var(--text-heading)]"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>{t.glossary.prevCard}</span>
            </button>
            <button
              type="button"
              onClick={() => setFlipped((f) => !f)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-bold text-[var(--mk-blue)] dark:text-blue-400 bg-[var(--mk-blue-soft)] rounded-[11px] hover:brightness-95"
            >
              <RotateCw className="w-4 h-4" />
              <span>{t.glossary.flipCard}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setFlipped(false);
                setCardIdx((i) => (i + 1) % filtered.length);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-bold rounded-[11px] mk-btn-primary"
            >
              <span>{t.glossary.nextCard}</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Mini-Quiz Tab */}
      {tab === 'quiz' && quizQuestion && (
        <div className="max-w-2xl mx-auto mk-card rounded-[16px] p-6 space-y-6">
          <div className="flex items-center justify-between text-xs text-[var(--text-muted)] pb-3 border-b border-[var(--border-color)]">
            <span>{t.glossary.quizPrompt}</span>
            <span className="font-mono-num font-bold text-[var(--text-heading)]">
              {t.glossary.quizScore}: {quizScore} / {quizTotal}
            </span>
          </div>

          <div className="text-center py-4 space-y-2">
            <div className="text-xs font-semibold text-[var(--mk-teal)] dark:text-teal-400">
              {t.domains[quizQuestion.target.domain]}
            </div>
            <div className="text-2xl font-extrabold text-[var(--text-heading)]">
              {quizQuestion.target.termEn}
            </div>
            {quizQuestion.target.formulaLatex && (
              <div className="text-base text-[var(--text-secondary)]">
                <MathText text={`$${quizQuestion.target.formulaLatex}$`} />
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 gap-2.5">
            {quizQuestion.options.map((opt) => {
              const isSelected = quizChoice === opt.id;
              const isCorrectOpt = opt.id === quizQuestion.target.id;
              let btnClass =
                'border-[var(--border-color)] bg-[var(--bg-surface)] hover:border-[var(--mk-blue)] text-[var(--text-heading)]';
              if (quizChoice) {
                if (isCorrectOpt) {
                  btnClass =
                    'border-emerald-500 bg-emerald-50/80 dark:bg-emerald-950/45 text-emerald-900 dark:text-emerald-200';
                } else if (isSelected) {
                  btnClass =
                    'border-red-400 bg-red-50/80 dark:bg-red-950/45 text-red-900 dark:text-red-200';
                }
              }

              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={Boolean(quizChoice)}
                  onClick={() => handleSelectQuiz(opt.id)}
                  className={`w-full px-4 py-3 text-left text-sm font-semibold border rounded-[12px] flex items-center justify-between transition-colors ${btnClass}`}
                >
                  <span>{getTermTranslation(opt, lang)}</span>
                  {quizChoice && isCorrectOpt && (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  )}
                  {quizChoice && isSelected && !isCorrectOpt && (
                    <XCircle className="w-4 h-4 text-red-600 dark:text-red-400" />
                  )}
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={() => {
                setQuizIdx(0);
                setQuizScore(0);
                setQuizTotal(0);
                setQuizChoice(null);
              }}
              className="text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text-heading)]"
            >
              {t.glossary.restartQuiz}
            </button>
            {quizChoice && (
              <button
                type="button"
                onClick={() => {
                  setQuizChoice(null);
                  setQuizIdx((i) => i + 1);
                }}
                className="px-4 py-2 text-sm font-bold rounded-[11px] mk-btn-primary"
              >
                {t.glossary.nextQuiz}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
