import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bookmark,
  Calculator,
  ChevronDown,
  ChevronUp,
  Clock,
  FileSpreadsheet,
  MoreVertical,
  X,
  CheckCircle2,
  ArrowRight,
  LogOut,
  MapPin,
} from 'lucide-react';
import { LangCode, MockAttempt, PracticeTest, SatQuestion } from '../types/sat';
import { TRANSLATIONS } from '../lib/i18n';
import {
  computeDomainBreakdown,
  computeScaledSatMathScore,
  determineAdaptiveTrack,
  formatTimerSeconds,
  isQuestionAnswerCorrect,
} from '../lib/scoring';
import { MathText } from './MathText';
import { QuestionFigure } from './QuestionFigure';
import { DesmosCalculator } from './DesmosCalculator';
import { ReferenceSheetModal } from './ReferenceSheetModal';

interface BluebookExamShellProps {
  test: PracticeTest;
  allQuestions: SatQuestion[];
  studentName: string;
  lang: LangCode;
  onExit: () => void;
  onComplete: (
    result: Omit<MockAttempt, 'id' | 'userId' | 'createdAtMs'>,
    examQuestions: SatQuestion[]
  ) => void;
}

type ExamStage = 'module1' | 'review1' | 'routing' | 'module2' | 'review2';

export const BluebookExamShell: React.FC<BluebookExamShellProps> = ({
  test,
  allQuestions,
  studentName,
  lang,
  onExit: exitExam,
  onComplete,
}) => {
  const t = TRANSLATIONS[lang].bluebook;
  const [confirmExit, setConfirmExit] = useState(false);

  const module1Questions = useMemo(
    () =>
      allQuestions
        .filter((q) => q.testId === test.id && q.module === 'module1')
        .sort((a, b) => a.questionNumber - b.questionNumber),
    [allQuestions, test.id]
  );

  const module2EasyQuestions = useMemo(
    () =>
      allQuestions
        .filter((q) => q.testId === test.id && q.module === 'module2_easy')
        .sort((a, b) => a.questionNumber - b.questionNumber),
    [allQuestions, test.id]
  );

  const module2HardQuestions = useMemo(
    () =>
      allQuestions
        .filter((q) => q.testId === test.id && q.module === 'module2_hard')
        .sort((a, b) => a.questionNumber - b.questionNumber),
    [allQuestions, test.id]
  );

  const [stage, setStage] = useState<ExamStage>('module1');
  const [module2Track, setModule2Track] = useState<'easy' | 'hard'>('hard');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [flagged, setFlagged] = useState<Record<string, boolean>>({});
  const [eliminated, setEliminated] = useState<Record<string, Record<string, boolean>>>({});
  const [eliminatorMode, setEliminatorMode] = useState(false);

  const moduleSeconds = (test.durationMinutesPerModule || 35) * 60;
  const [deadline, setDeadline] = useState(() => Date.now() + moduleSeconds * 1000);
  const [secondsLeft, setSecondsLeft] = useState(moduleSeconds);
  const finished = useRef(false);
  const [timerHidden, setTimerHidden] = useState(false);

  const [showDirections, setShowDirections] = useState(false);
  const [showDesmos, setShowDesmos] = useState(false);
  const [showReference, setShowReference] = useState(false);
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [showNavigator, setShowNavigator] = useState(false);

  const activeModuleQuestions = useMemo(() => {
    if (stage === 'module1' || stage === 'review1') return module1Questions;
    return module2Track === 'hard' ? module2HardQuestions : module2EasyQuestions;
  }, [stage, module1Questions, module2HardQuestions, module2EasyQuestions, module2Track]);

  const currentQuestion = activeModuleQuestions[currentIndex] || activeModuleQuestions[0];

  // The clock follows the deadline, so typing or a background tab cannot slow it down, and it
  // keeps running on the review page.
  useEffect(() => {
    if (stage === 'routing') return;
    const tick = () => setSecondsLeft(Math.max(0, Math.ceil((deadline - Date.now()) / 1000)));
    const interval = window.setInterval(tick, 500);
    return () => window.clearInterval(interval);
  }, [stage === 'routing', deadline]);

  useEffect(() => {
    if (secondsLeft > 0) return;
    if (stage === 'module1' || stage === 'review1') handleFinishModule1();
    else if (stage === 'module2' || stage === 'review2') handleFinishExam();
  }, [secondsLeft, stage]);

  const handleSelectAnswer = (questionId: string, val: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: val }));
  };

  const handleToggleFlag = (questionId: string) => {
    setFlagged((prev) => ({ ...prev, [questionId]: !prev[questionId] }));
  };

  const handleToggleEliminate = (questionId: string, letter: string) => {
    setEliminated((prev) => ({
      ...prev,
      [questionId]: {
        ...(prev[questionId] || {}),
        [letter]: !prev[questionId]?.[letter],
      },
    }));
  };

  const handleFinishModule1 = () => {
    const m1Correct = module1Questions.filter((q) =>
      isQuestionAnswerCorrect(q, answers[q.id])
    ).length;
    const track = determineAdaptiveTrack(m1Correct, module1Questions.length);
    setModule2Track(track);
    setShowNavigator(false);
    setStage('routing');
  };

  const handleStartModule2 = () => {
    setCurrentIndex(0);
    setDeadline(Date.now() + moduleSeconds * 1000);
    setSecondsLeft(moduleSeconds);
    setEliminatorMode(false);
    setStage('module2');
  };

  const handleFinishExam = () => {
    if (finished.current) return;
    finished.current = true;
    const m2Questions = module2Track === 'hard' ? module2HardQuestions : module2EasyQuestions;
    const m1Correct = module1Questions.filter((q) =>
      isQuestionAnswerCorrect(q, answers[q.id])
    ).length;
    const m2Correct = m2Questions.filter((q) =>
      isQuestionAnswerCorrect(q, answers[q.id])
    ).length;

    const combinedQuestions = [...module1Questions, ...m2Questions];
    const scaledScore = computeScaledSatMathScore(
      m1Correct,
      module1Questions.length,
      m2Correct,
      m2Questions.length,
      module2Track
    );
    const domainBreakdown = computeDomainBreakdown(combinedQuestions, answers);

    onComplete(
      {
        testId: test.id,
        testTitle: test.title,
        module1Score: m1Correct,
        module1Total: module1Questions.length,
        module2Track,
        module2Score: m2Correct,
        module2Total: m2Questions.length,
        scaledScore,
        domainBreakdown,
        answers,
        status: 'completed',
      },
      combinedQuestions
    );
  };

  const handleNext = () => {
    setShowNavigator(false);
    if (stage === 'module1') {
      if (currentIndex < activeModuleQuestions.length - 1) {
        setCurrentIndex((i) => i + 1);
      } else {
        setStage('review1');
      }
    } else if (stage === 'module2') {
      if (currentIndex < activeModuleQuestions.length - 1) {
        setCurrentIndex((i) => i + 1);
      } else {
        setStage('review2');
      }
    } else if (stage === 'review1') {
      handleFinishModule1();
    } else if (stage === 'review2') {
      handleFinishExam();
    }
  };

  const handleBack = () => {
    setShowNavigator(false);
    if (stage === 'review1') {
      setStage('module1');
      setCurrentIndex(activeModuleQuestions.length - 1);
    } else if (stage === 'review2') {
      setStage('module2');
      setCurrentIndex(activeModuleQuestions.length - 1);
    } else if (currentIndex > 0) {
      setCurrentIndex((i) => i - 1);
    }
  };

  const isLowTime = secondsLeft <= 300;
  const isModule1 = stage === 'module1' || stage === 'review1';

  return (
    <div className="fixed inset-0 z-40 bg-white text-[#1E1E1E] flex flex-col select-none">
      {/* ==================== TOP HEADER ==================== */}
      <header className="relative bg-[#F5F7FA] bluebook-dashed-border-b px-4 md:px-8 h-20 flex items-center justify-between shrink-0">
        {/* Left: Section & Module + Directions */}
        <div className="min-w-0 flex flex-col items-start">
          <div className="text-sm md:text-base font-bold text-[#1E1E1E] tracking-tight truncate">
            <span className="hidden sm:inline">{isModule1 ? t.sectionTitleMod1 : t.sectionTitleMod2}</span>
            <span className="sm:hidden">Module {isModule1 ? 1 : 2}</span>
          </div>
          <button
            type="button"
            onClick={() => setShowDirections((v) => !v)}
            className="mt-0.5 inline-flex items-center gap-1 text-xs font-medium text-slate-700 hover:text-slate-950"
          >
            <span>{t.directions}</span>
            {showDirections ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>

        {/* Center: Hideable Countdown Timer */}
        <div className="flex flex-col items-center">
          {stage === 'routing' ? (
            <div className="text-xs font-semibold text-slate-600">Module Transition</div>
          ) : (
            <>
              <div
                className={`font-mono-num text-xl md:text-2xl font-semibold tracking-tight flex items-center gap-1.5 ${
                  isLowTime ? 'text-red-600' : 'text-[#1E1E1E]'
                }`}
              >
                {timerHidden ? (
                  <Clock className="w-5 h-5 text-slate-500 my-1" />
                ) : (
                  formatTimerSeconds(secondsLeft)
                )}
              </div>
              <button
                type="button"
                onClick={() => setTimerHidden((v) => !v)}
                className="mt-0.5 px-3 py-0.5 text-[11px] font-semibold text-slate-700 bg-white border border-slate-400 rounded-full hover:bg-slate-100 transition-colors"
              >
                {timerHidden ? t.show : t.hide}
              </button>
            </>
          )}
        </div>

        {/* Right: tools (calculator, reference, more) */}
        <div className="flex items-center gap-2 md:gap-4 shrink-0">
          <button
            type="button"
            onClick={() => setShowDesmos((v) => !v)}
            aria-label={t.calculator}
            className={`flex flex-col items-center justify-center px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              showDesmos
                ? 'bg-[#2B59C3] text-white'
                : 'text-slate-800 hover:bg-slate-200/70'
            }`}
          >
            <Calculator className="w-5 h-5 mb-0.5" />
            <span className="hidden sm:inline">{t.calculator}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowReference(true)}
            aria-label={t.reference}
            className="flex flex-col items-center justify-center px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-800 hover:bg-slate-200/70 transition-colors"
          >
            <FileSpreadsheet className="w-5 h-5 mb-0.5" />
            <span className="hidden sm:inline">{t.reference}</span>
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={() => setShowMoreMenu((v) => !v)}
            aria-label={t.more}
              className="flex flex-col items-center justify-center px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-800 hover:bg-slate-200/70 transition-colors"
            >
              <MoreVertical className="w-5 h-5 mb-0.5" />
              <span className="hidden sm:inline">{t.more}</span>
            </button>

            {showMoreMenu && (
              <div className="absolute right-0 mt-2 w-48 bg-white border border-slate-200 rounded-lg shadow-lg py-1 z-30">
                <button
                  type="button"
                  onClick={() => {
                    setShowMoreMenu(false);
                    setConfirmExit(true);
                  }}
                  className="w-full px-4 py-2.5 text-left text-sm text-red-700 hover:bg-red-50 flex items-center gap-2"
                >
                  <LogOut className="w-4 h-4" />
                  <span>{t.exitExam}</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Directions Dropdown Panel */}
        {showDirections && (
          <div className="absolute top-20 left-4 md:left-8 max-w-2xl bg-white border border-slate-300 rounded-b-xl shadow-xl p-5 z-30">
            <div className="flex items-start justify-between gap-4">
              <p className="text-sm text-slate-800 leading-relaxed select-text">
                {t.directionsBody}
              </p>
              <button
                type="button"
                onClick={() => setShowDirections(false)}
                className="p-1 text-slate-500 hover:text-slate-900"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </header>

      {/* ==================== MAIN EXAM BODY ==================== */}
      <main className="flex-1 min-h-0 overflow-hidden bg-white">
        {stage === 'routing' ? (
          <div className="h-full flex items-center justify-center p-6 bg-[#F8FAFC]">
            <div className="max-w-lg w-full bg-white border border-slate-200 rounded-xl p-8 text-center space-y-5 shadow-sm">
              <div className="w-12 h-12 rounded-full bg-blue-50 text-[#2B59C3] flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h2 className="text-xl font-bold text-slate-900">{t.routingTitle}</h2>
              <p className="text-sm text-slate-600 leading-relaxed">{t.routingBody}</p>
              <div className="py-3 px-4 bg-slate-50 border border-slate-200 rounded-lg text-sm font-medium text-slate-800">
                Module 2 Adaptive Track:{' '}
                <span className="font-bold text-[#2B59C3]">
                  {module2Track === 'hard' ? 'Upper Difficulty (Up to 800)' : 'Lower Difficulty (Foundational)'}
                </span>
              </div>
              <button
                type="button"
                onClick={handleStartModule2}
                className="inline-flex items-center gap-2 px-6 py-3 bg-[#2B59C3] text-white font-semibold rounded-full hover:bg-[#1E40AF] transition-colors"
              >
                <span>{t.continueToMod2}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        ) : stage === 'review1' || stage === 'review2' ? (
          /* "Check Your Work" review Screen */
          <div className="h-full overflow-y-auto bg-[#F8FAFC] p-6 md:p-10">
            <div className="max-w-3xl mx-auto space-y-6">
              <div className="text-center space-y-2">
                <h2 className="text-2xl font-bold text-slate-900">{t.checkYourWork}</h2>
                <p className="text-sm text-slate-600 max-w-xl mx-auto">{t.checkYourWorkSub}</p>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200">
                  <div className="font-bold text-slate-900">
                    {stage === 'review1' ? t.sectionTitleMod1 : t.sectionTitleMod2}
                  </div>
                  <div className="flex items-center gap-5 text-xs text-slate-600">
                    <span className="flex items-center gap-1.5">
                      <span className="w-3.5 h-3.5 rounded-sm bg-[#2B59C3] inline-block" />
                      {t.answered}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="w-3.5 h-3.5 rounded-sm border border-dashed border-slate-400 inline-block" />
                      {t.unanswered}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Bookmark className="w-3.5 h-3.5 text-red-600 fill-red-600" />
                      {t.forReview}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-5 sm:grid-cols-8 md:grid-cols-11 gap-3">
                  {activeModuleQuestions.map((q, idx) => {
                    const isAns = Boolean(answers[q.id]?.trim());
                    const isFl = Boolean(flagged[q.id]);
                    return (
                      <button
                        key={q.id}
                        type="button"
                        onClick={() => {
                          setCurrentIndex(idx);
                          setStage(stage === 'review1' ? 'module1' : 'module2');
                        }}
                        className={`relative h-11 rounded-md font-mono-num text-sm font-semibold transition-colors ${
                          isAns
                            ? 'bg-[#2B59C3] text-white hover:bg-[#1E40AF]'
                            : 'bg-white border-2 border-dashed border-slate-400 text-slate-800 hover:bg-slate-50'
                        }`}
                      >
                        {idx + 1}
                        {isFl && (
                          <Bookmark className="w-3.5 h-3.5 text-red-600 fill-red-600 absolute -top-1.5 -right-1.5 bg-white rounded-full p-0.5" />
                        )}
                      </button>
                    );
                  })}
                </div>

                <div className="pt-4 border-t border-slate-200 flex justify-end">
                  <button
                    type="button"
                    onClick={stage === 'review1' ? handleFinishModule1 : handleFinishExam}
                    className="px-6 py-2.5 bg-[#2B59C3] text-white text-sm font-semibold rounded-full hover:bg-[#1E40AF] transition-colors"
                  >
                    {stage === 'review1' ? t.finishModule1 : t.submitExam}
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* Active Question View (with optional split-view calculator) */
          <div className={`h-full grid grid-cols-1 ${showDesmos ? 'lg:grid-cols-12' : ''}`}>
            {showDesmos && (
              <div className="lg:col-span-6 h-full border-b lg:border-b-0 lg:border-r border-slate-300 bg-[#F8FAFC] p-3 flex flex-col min-h-[340px]">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-slate-700">Calculator</span>
                  <button
                    type="button"
                    onClick={() => setShowDesmos(false)}
                    className="p-1 rounded hover:bg-slate-200 text-slate-600"
                    aria-label="Close calculator"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="flex-1 min-h-0">
                  <DesmosCalculator lang={lang} heightClass="h-full" compact={false} />
                </div>
              </div>
            )}

            {/* Question Pane */}
            <div className={`${showDesmos ? 'lg:col-span-6' : 'w-full'} h-full overflow-y-auto px-4 md:px-10 py-6 md:py-8`}>
              {currentQuestion && (
                <div
                  className={`mx-auto ${
                    !showDesmos && currentQuestion.type === 'spr'
                      ? 'max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-8'
                      : 'max-w-2xl'
                  }`}
                >
                  {/* Left SPR Directions Pane (shown when calculator is closed) */}
                  {!showDesmos && currentQuestion.type === 'spr' && (
                    <div className="lg:col-span-5 lg:border-r lg:border-slate-200 lg:pr-8 space-y-3 select-text">
                      <h3 className="text-base font-bold text-slate-900">
                        {t.sprDirectionsTitle}
                      </h3>
                      <ul className="list-disc pl-5 space-y-2 text-xs text-slate-700 leading-relaxed">
                        {t.sprRules.map((rule, idx) => (
                          <li key={idx}>{rule}</li>
                        ))}
                      </ul>
                      <div className="mt-4 border border-slate-200 rounded-lg overflow-hidden text-xs">
                        <div className="grid grid-cols-2 bg-slate-100 font-semibold text-slate-800 px-3 py-1.5 border-b border-slate-200">
                          <span>Answer</span>
                          <span>Acceptable ways to enter</span>
                        </div>
                        <div className="grid grid-cols-2 px-3 py-1.5 border-b border-slate-100 font-mono">
                          <span>3.5</span>
                          <span>3.5, 3.50, 7/2</span>
                        </div>
                        <div className="grid grid-cols-2 px-3 py-1.5 font-mono">
                          <span>-1/3</span>
                          <span>-1/3, -.3333, -0.333</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Right / Center Question Column */}
                  <div className={!showDesmos && currentQuestion.type === 'spr' ? 'lg:col-span-7' : ''}>
                    {/* Question number + Mark for Review + ABC Eliminator Bar */}
                    <div className="flex items-center justify-between bg-[#F1F4F8] border-b-2 border-dashed border-slate-400 px-3 py-2 mb-6">
                      <div className="flex items-center gap-3">
                        <span className="w-7 h-7 bg-[#1E1E1E] text-white font-mono-num text-sm font-bold flex items-center justify-center rounded-sm">
                          {currentIndex + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleToggleFlag(currentQuestion.id)}
                          className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2 py-1 rounded transition-colors ${
                            flagged[currentQuestion.id]
                              ? 'text-red-700 bg-red-50'
                              : 'text-slate-700 hover:bg-slate-200/70'
                          }`}
                        >
                          <Bookmark
                            className={`w-4 h-4 ${
                              flagged[currentQuestion.id] ? 'fill-red-600 text-red-600' : ''
                            }`}
                          />
                          <span>{t.markForReview}</span>
                        </button>
                      </div>

                      {currentQuestion.type === 'mcq' && (
                        <button
                          type="button"
                          onClick={() => setEliminatorMode((v) => !v)}
                          title="Cross out choices"
                          className={`px-2.5 py-1 text-xs font-bold rounded border transition-colors ${
                            eliminatorMode
                              ? 'bg-[#2B59C3] text-white border-[#2B59C3]'
                              : 'bg-white text-slate-700 border-slate-400 hover:bg-slate-100'
                          }`}
                        >
                          <span className="line-through">{t.eliminator}</span>
                        </button>
                      )}
                    </div>

                    {/* Question Stem & Optional SVG Diagram */}
                    <div className="select-text text-[16px] text-[#1E1E1E] leading-relaxed mb-6">
                      {currentQuestion.figure && <QuestionFigure figure={currentQuestion.figure} />}
                      <MathText text={currentQuestion.promptEn} />
                    </div>

                    {/* Answer Input Area */}
                    {currentQuestion.type === 'mcq' ? (
                      <div className="space-y-3">
                        {currentQuestion.choices.map((choice, cIdx) => {
                          const letter = String.fromCharCode(65 + cIdx);
                          const isSelected = answers[currentQuestion.id] === letter;
                          const isEliminated = Boolean(eliminated[currentQuestion.id]?.[letter]);

                          return (
                            <div key={letter} className="flex items-center gap-2.5">
                              <button
                                type="button"
                                onClick={() => {
                                  if (!isEliminated) handleSelectAnswer(currentQuestion.id, letter);
                                }}
                                className={`flex-1 flex items-center gap-3.5 px-4 py-3.5 rounded-lg border-2 text-left transition-all ${
                                  isSelected
                                    ? 'border-[#2B59C3] bg-[#EEF4FF]'
                                    : 'border-slate-300 bg-white hover:border-slate-500'
                                } ${isEliminated ? 'opacity-40 line-through' : ''}`}
                              >
                                <span
                                  className={`w-7 h-7 rounded-full border-2 flex items-center justify-center text-xs font-bold shrink-0 ${
                                    isSelected
                                      ? 'bg-[#2B59C3] border-[#2B59C3] text-white'
                                      : 'border-slate-700 text-slate-900 bg-white'
                                  }`}
                                >
                                  {letter}
                                </span>
                                <span className="text-[15px] text-slate-900 select-text">
                                  <MathText text={choice} />
                                </span>
                              </button>

                              {eliminatorMode && (
                                <button
                                  type="button"
                                  onClick={() => handleToggleEliminate(currentQuestion.id, letter)}
                                  className={`w-9 h-9 rounded-full border text-xs font-bold shrink-0 transition-colors ${
                                    isEliminated
                                      ? 'bg-slate-800 text-white border-slate-800'
                                      : 'bg-white text-slate-600 border-slate-400 hover:bg-slate-100'
                                  }`}
                                  title={isEliminated ? 'Undo cross out' : 'Cross out choice'}
                                >
                                  {isEliminated ? 'Undo' : letter}
                                </button>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      /* SPR Student-Produced Response Input */
                      <div className="space-y-4 max-w-sm">
                        <input
                          type="text"
                          value={answers[currentQuestion.id] || ''}
                          onChange={(e) => {
                            const raw = e.target.value;
                            if (/^(-[0-9./]{0,5}|[0-9./]{0,5})$/.test(raw)) {
                              handleSelectAnswer(currentQuestion.id, raw);
                            }
                          }}
                          placeholder={t.sprPlaceholder}
                          className="w-full px-4 py-3 text-lg font-mono-num border-2 border-slate-500 rounded-lg focus:outline-none focus:border-[#2B59C3] focus:ring-2 focus:ring-[#2B59C3]/20 select-text"
                        />
                        <div className="text-sm text-slate-700 flex items-center gap-2">
                          <span className="font-semibold">{t.answerPreview}</span>
                          <span className="font-mono-num px-2.5 py-1 bg-slate-100 border border-slate-200 rounded min-w-[60px] text-center">
                            {answers[currentQuestion.id] || '—'}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* ==================== BOTTOM FOOTER ==================== */}
      {stage !== 'routing' && (
        <footer className="relative bg-[#F5F7FA] bluebook-dashed-border-t px-4 md:px-8 h-16 flex items-center justify-between shrink-0">
          {/* Left: Student Name */}
          <div className="text-sm font-bold text-[#1E1E1E] truncate hidden sm:block sm:max-w-xs">
            {studentName}
          </div>

          {/* Center: Black Question Navigator Pill */}
          {(stage === 'module1' || stage === 'module2') && (
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowNavigator((v) => !v)}
                className="inline-flex items-center gap-2 px-4 py-2 bg-[#1E1E1E] text-white text-xs sm:text-sm font-semibold rounded-md hover:bg-slate-800 transition-colors"
              >
                <span className="tabular-nums">
                  {t.questionOf
                    .replace('{current}', String(currentIndex + 1))
                    .replace('{total}', String(activeModuleQuestions.length))}
                </span>
                {showNavigator ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
              </button>

              {showNavigator && (
                <div className="fixed sm:absolute inset-x-3 bottom-[72px] sm:inset-x-auto sm:bottom-14 sm:left-1/2 sm:-translate-x-1/2 sm:w-[440px] bg-white border border-slate-300 rounded-xl shadow-2xl p-5 z-40">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                    <span className="text-sm font-bold text-slate-900">
                      {isModule1 ? t.sectionTitleMod1 : t.sectionTitleMod2}
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowNavigator(false)}
                      className="p-1 text-slate-500 hover:text-slate-900"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center justify-center gap-4 py-3 text-xs text-slate-600 border-b border-slate-200">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-slate-900" /> {t.current}
                    </span>
                    <span className="flex items-center gap-1">
                      <span className="w-3 h-3 rounded-sm bg-[#2B59C3]" /> {t.answered}
                    </span>
                    <span className="flex items-center gap-1">
                      <span className="w-3 h-3 rounded-sm border border-dashed border-slate-400" /> {t.unanswered}
                    </span>
                    <span className="flex items-center gap-1">
                      <Bookmark className="w-3.5 h-3.5 text-red-600 fill-red-600" /> {t.forReview}
                    </span>
                  </div>

                  <div className="grid grid-cols-6 gap-2.5 py-4">
                    {activeModuleQuestions.map((q, idx) => {
                      const isAns = Boolean(answers[q.id]?.trim());
                      const isCur = idx === currentIndex;
                      const isFl = Boolean(flagged[q.id]);
                      return (
                        <button
                          key={q.id}
                          type="button"
                          onClick={() => {
                            setCurrentIndex(idx);
                            setShowNavigator(false);
                          }}
                          className={`relative h-9 rounded font-mono-num text-xs font-bold transition-colors ${
                            isCur
                              ? 'ring-2 ring-offset-1 ring-slate-900 bg-[#2B59C3] text-white'
                              : isAns
                              ? 'bg-[#2B59C3] text-white hover:bg-[#1E40AF]'
                              : 'bg-white border-2 border-dashed border-slate-400 text-slate-800 hover:bg-slate-50'
                          }`}
                        >
                          {idx + 1}
                          {isFl && (
                            <Bookmark className="w-3 h-3 text-red-600 fill-red-600 absolute -top-1.5 -right-1.5 bg-white rounded-full" />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setShowNavigator(false);
                      setStage(isModule1 ? 'review1' : 'review2');
                    }}
                    className="w-full py-2 text-xs font-semibold text-[#2B59C3] border border-[#2B59C3] rounded-full hover:bg-blue-50 transition-colors"
                  >
                    {t.goToReviewPage}
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Right: Back / Next */}
          <div className="flex items-center gap-2.5">
            {(currentIndex > 0 || stage === 'review1' || stage === 'review2') && (
              <button
                type="button"
                onClick={handleBack}
                className="px-5 py-2 text-sm font-semibold text-[#2B59C3] bg-white border border-[#2B59C3] rounded-full hover:bg-blue-50 transition-colors"
              >
                {t.back}
              </button>
            )}
            <button
              type="button"
              onClick={handleNext}
              className="px-6 py-2 text-sm font-semibold text-white bg-[#2B59C3] rounded-full hover:bg-[#1E40AF] transition-colors"
            >
              {stage === 'review1'
                ? t.finishModule1
                : stage === 'review2'
                ? t.submitExam
                : t.next}
            </button>
          </div>
        </footer>
      )}

      <ReferenceSheetModal
        open={showReference}
        onClose={() => setShowReference(false)}
        lang={lang}
      />

      {confirmExit && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4">
          <div role="alertdialog" aria-modal="true" aria-labelledby="exit-exam" className="w-full max-w-sm bg-white rounded-2xl p-5 space-y-4 shadow-2xl">
            <p id="exit-exam" className="text-sm font-semibold text-slate-900">{t.exitConfirm}</p>
            <div className="flex justify-end gap-2">
              <button type="button" autoFocus onClick={() => setConfirmExit(false)} className="px-4 min-h-11 text-sm font-semibold rounded-full border border-slate-300 hover:bg-slate-50">
                {t.back}
              </button>
              <button type="button" onClick={exitExam} className="px-4 min-h-11 text-sm font-semibold rounded-full bg-[#1D4ED8] text-white hover:bg-[#1E40AF]">
                {t.exitExam}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
