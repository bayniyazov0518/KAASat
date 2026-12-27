import React, { useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import { CheckCircle2, CloudUpload, ShieldAlert, ShieldCheck, Trash2 } from 'lucide-react';
import {
  GlossaryTerm,
  LangCode,
  PracticeTest,
  QuestionDifficulty,
  QuestionModule,
  QuestionType,
  SatDomain,
  SatQuestion,
} from '../types/sat';
import { TRANSLATIONS } from '../lib/i18n';
import {
  deleteGlossaryTermCloud,
  deletePracticeTestCloud,
  deleteQuestionCloud,
  publishGlossaryTermCloud,
  publishPracticeTestCloud,
  publishQuestionCloud,
  sanitizeId,
} from '../lib/firestoreRepo';
import { SEED_PRACTICE_TESTS, SEED_QUESTIONS } from '../data/seedQuestions';
import { SEED_GLOSSARY_TERMS } from '../data/seedGlossary';
import { MathText } from '../components/MathText';

interface AdminViewProps {
  user: User | null;
  isAdmin: boolean;
  lang: LangCode;
  initialTab?: 'question' | 'glossary' | 'tests';
  tests: PracticeTest[];
  cloudTests: PracticeTest[];
  cloudQuestions: SatQuestion[];
  cloudTerms: GlossaryTerm[];
  totalQuestions: number;
  totalTerms: number;
  onDataUpdated: () => Promise<void>;
}

export const AdminView: React.FC<AdminViewProps> = ({
  user,
  isAdmin,
  lang,
  initialTab = 'question',
  tests,
  cloudTests,
  cloudQuestions,
  cloudTerms,
  totalQuestions,
  totalTerms,
  onDataUpdated,
}) => {
  const t = TRANSLATIONS[lang];
  const [tab, setTab] = useState<'question' | 'glossary' | 'tests'>(initialTab);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  // Question form state
  const [qTestId, setQTestId] = useState(tests[0]?.id || 'kaasat_practice_1');
  const [qModule, setQModule] = useState<QuestionModule>('practice');
  const [qDomain, setQDomain] = useState<SatDomain>('algebra');
  const [qSubtopic, setQSubtopic] = useState('Linear equations');
  const [qDifficulty, setQDifficulty] = useState<QuestionDifficulty>('medium');
  const [qType, setQType] = useState<QuestionType>('mcq');
  const [qPromptEn, setQPromptEn] = useState('If $3x + 5 = 20$, what is the value of $x + 2$?');
  const [qChoices, setQChoices] = useState(['$5$', '$7$', '$9$', '$11$']);
  const [qCorrect, setQCorrect] = useState('B');
  const [qExpKaa, setQExpKaa] = useState('$3x = 15 \\implies x = 5$, demek $x + 2 = 7$.');
  const [qExpUz, setQExpUz] = useState('$3x = 15 \\implies x = 5$, demak $x + 2 = 7$.');
  const [qExpRu, setQExpRu] = useState('$3x = 15 \\implies x = 5$, значит $x + 2 = 7$.');
  const [qDesmosKaa, setQDesmosKaa] = useState('Desmosqa 3x + 5 = 20 jazıń -> x = 5.');
  const [qDesmosLatex, setQDesmosLatex] = useState('3x + 5 = 20');

  // Glossary form state
  const [termEn, setTermEn] = useState('');
  const [termDomain, setTermDomain] = useState<SatDomain>('algebra');
  const [termKaa, setTermKaa] = useState('');
  const [termUz, setTermUz] = useState('');
  const [termRu, setTermRu] = useState('');
  const [defKaa, setDefKaa] = useState('');
  const [defUz, setDefUz] = useState('');
  const [defRu, setDefRu] = useState('');
  const [formulaLatex, setFormulaLatex] = useState('');
  const [exampleEn, setExampleEn] = useState('');

  // New Practice Test form
  const [newTestTitle, setNewTestTitle] = useState('');
  const [newTestDescKaa, setNewTestDescKaa] = useState('');
  const [newTestDuration, setNewTestDuration] = useState(35);

  const fieldCls =
    'w-full px-3 py-2 text-sm bg-[var(--bg-subtle)] border border-[var(--border-color)] text-[var(--text-main)] placeholder:text-[var(--text-muted)] rounded-[10px] focus:outline-none focus:bg-[var(--bg-surface)] focus:border-[var(--mk-blue)]';
  const labelCls = 'block text-xs font-semibold text-[var(--text-muted)] mb-1';

  if (!user || !isAdmin) {
    return (
      <div className="max-w-xl mx-auto mk-card rounded-[16px] p-8 text-center space-y-3">
        <ShieldAlert className="w-8 h-8 text-[var(--mk-amber-ink)] dark:text-amber-400 mx-auto" />
        <h2 className="text-lg font-extrabold text-[var(--text-heading)]">{t.admin.accessDenied}</h2>
        <p className="text-sm text-[var(--text-secondary)]">{t.admin.accessDeniedHint}</p>
      </div>
    );
  }

  const handleSaveQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!qPromptEn.trim() || !qCorrect.trim()) return;
    setBusy(true);
    setStatusMsg(null);
    try {
      const id = sanitizeId(`custom_q_${Date.now()}`);
      await publishQuestionCloud(user, {
        id,
        testId: qTestId,
        module: qModule,
        questionNumber: totalQuestions + 1,
        domain: qDomain,
        subtopic: qSubtopic.trim() || 'General',
        difficulty: qDifficulty,
        type: qType,
        promptEn: qPromptEn.trim(),
        choices: qType === 'mcq' ? qChoices.map((c) => c.trim()).filter(Boolean) : [],
        correctAnswers: qCorrect
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        explanationKaa: qExpKaa.trim(),
        explanationUz: qExpUz.trim() || qExpKaa.trim(),
        explanationRu: qExpRu.trim() || qExpKaa.trim(),
        desmosTipKaa: qDesmosKaa.trim(),
        desmosTipUz: qDesmosKaa.trim(),
        desmosTipRu: qDesmosKaa.trim(),
        desmosPresetLatex: qDesmosLatex
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        published: true,
      });
      await onDataUpdated();
      setStatusMsg(t.admin.savedSuccess);
    } finally {
      setBusy(false);
    }
  };

  const handleSaveTerm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!termEn.trim() || !termKaa.trim()) return;
    setBusy(true);
    setStatusMsg(null);
    try {
      const id = sanitizeId(`term_${termEn.toLowerCase()}_${Date.now()}`);
      await publishGlossaryTermCloud(user, {
        id,
        termEn: termEn.trim(),
        domain: termDomain,
        translationKaa: termKaa.trim(),
        translationUz: termUz.trim() || termKaa.trim(),
        translationRu: termRu.trim() || termKaa.trim(),
        definitionKaa: defKaa.trim() || termKaa.trim(),
        definitionUz: defUz.trim() || defKaa.trim() || termKaa.trim(),
        definitionRu: defRu.trim() || defKaa.trim() || termKaa.trim(),
        formulaLatex: formulaLatex.trim(),
        exampleEn: exampleEn.trim(),
        published: true,
      });
      setTermEn('');
      setTermKaa('');
      setTermUz('');
      setTermRu('');
      setDefKaa('');
      setDefUz('');
      setDefRu('');
      setFormulaLatex('');
      setExampleEn('');
      await onDataUpdated();
      setStatusMsg(t.admin.savedSuccess);
    } finally {
      setBusy(false);
    }
  };

  const handleCreateTest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTestTitle.trim()) return;
    setBusy(true);
    setStatusMsg(null);
    try {
      const id = sanitizeId(`kaasat_test_${Date.now()}`);
      await publishPracticeTestCloud(user, {
        id,
        title: newTestTitle.trim(),
        order: tests.length + 1,
        descriptionKaa: newTestDescKaa.trim() || 'KAASat Practice Test',
        descriptionUz: newTestDescKaa.trim() || 'KAASat Practice Test',
        descriptionRu: newTestDescKaa.trim() || 'KAASat Practice Test',
        durationMinutesPerModule: Number(newTestDuration) || 35,
        published: true,
      });
      setNewTestTitle('');
      setNewTestDescKaa('');
      await onDataUpdated();
      setStatusMsg(t.admin.savedSuccess);
    } finally {
      setBusy(false);
    }
  };

  const handleSeedCloud = async () => {
    setBusy(true);
    setStatusMsg(null);
    try {
      for (const test of SEED_PRACTICE_TESTS) {
        await publishPracticeTestCloud(user, test);
      }
      for (const q of SEED_QUESTIONS.slice(0, 10)) {
        await publishQuestionCloud(user, q);
      }
      for (const term of SEED_GLOSSARY_TERMS.slice(0, 10)) {
        await publishGlossaryTermCloud(user, term);
      }
      await onDataUpdated();
      setStatusMsg(t.admin.seedCloudDone);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-extrabold text-[var(--text-heading)]">{t.admin.title}</h1>
          <p className="text-sm text-[var(--text-secondary)]">{t.admin.subtitle}</p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-[var(--bg-subtle)] border border-[var(--border-color)] rounded-[11px]">
          {(['question', 'glossary', 'tests'] as const).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => {
                setTab(k);
                setStatusMsg(null);
              }}
              className={`px-3.5 py-1.5 text-xs font-bold rounded-[8px] transition-colors whitespace-nowrap ${
                tab === k
                  ? 'bg-[var(--bg-surface)] text-[var(--mk-blue)] dark:text-blue-400 shadow-sm'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-heading)]'
              }`}
            >
              {k === 'question'
                ? t.admin.tabQuestion
                : k === 'glossary'
                ? t.admin.tabGlossary
                : t.admin.tabTests}
            </button>
          ))}
        </div>
      </div>

      {/* Verified Admin-Only Access Banner */}
      <div className="bg-[var(--bg-subtle)] border border-[var(--border-color)] rounded-[14px] px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2 text-[var(--text-heading)] font-semibold">
          <ShieldCheck className="w-4 h-4 text-[var(--mk-teal)] dark:text-teal-400 shrink-0" />
          <span>
            {user.email} · {t.auth.adminRole}
          </span>
        </div>
        <div className="text-[var(--text-muted)]">
          Firestore Rules: practiceTests · questions · glossaryTerms → Admin Write-Only
        </div>
      </div>

      {statusMsg && (
        <div className="flex items-center gap-2 bg-emerald-50 dark:bg-emerald-950/45 border border-emerald-200 dark:border-emerald-700 text-emerald-800 dark:text-emerald-200 text-sm px-4 py-3 rounded-[12px]">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{statusMsg}</span>
        </div>
      )}

      {/* TAB 1: Add SAT Question */}
      {tab === 'question' && (
        <form onSubmit={handleSaveQuestion} className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <div className="xl:col-span-7 mk-card rounded-[16px] p-6 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className={labelCls}>Test</label>
                <select value={qTestId} onChange={(e) => setQTestId(e.target.value)} className={fieldCls}>
                  {tests.map((test) => (
                    <option key={test.id} value={test.id}>
                      {test.title}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelCls}>Module</label>
                <select
                  value={qModule}
                  onChange={(e) => setQModule(e.target.value as QuestionModule)}
                  className={fieldCls}
                >
                  <option value="practice">Practice Bank</option>
                  <option value="module1">Module 1 (Routing)</option>
                  <option value="module2_easy">Module 2 (Lower/Easy)</option>
                  <option value="module2_hard">Module 2 (Upper/Hard)</option>
                </select>
              </div>
              <div>
                <label className={labelCls}>Domain</label>
                <select
                  value={qDomain}
                  onChange={(e) => setQDomain(e.target.value as SatDomain)}
                  className={fieldCls}
                >
                  <option value="algebra">Algebra</option>
                  <option value="advanced_math">Advanced Math</option>
                  <option value="problem_solving">Problem-Solving & Data</option>
                  <option value="geometry_trig">Geometry & Trig</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className={labelCls}>Subtopic</label>
                <input value={qSubtopic} onChange={(e) => setQSubtopic(e.target.value)} className={fieldCls} />
              </div>
              <div>
                <label className={labelCls}>Difficulty</label>
                <select
                  value={qDifficulty}
                  onChange={(e) => setQDifficulty(e.target.value as QuestionDifficulty)}
                  className={fieldCls}
                >
                  <option value="easy">Easy</option>
                  <option value="medium">Medium</option>
                  <option value="hard">Hard</option>
                </select>
              </div>
              <div>
                <label className={labelCls}>Type</label>
                <select
                  value={qType}
                  onChange={(e) => setQType(e.target.value as QuestionType)}
                  className={fieldCls}
                >
                  <option value="mcq">Multiple Choice (A–D)</option>
                  <option value="spr">Grid-in (SPR)</option>
                </select>
              </div>
            </div>

            <div>
              <label className={labelCls}>Question Prompt (English + LaTeX `$...$`)</label>
              <textarea
                rows={3}
                value={qPromptEn}
                onChange={(e) => setQPromptEn(e.target.value)}
                className={`${fieldCls} font-mono-num`}
              />
            </div>

            {qType === 'mcq' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {qChoices.map((ch, idx) => (
                  <div key={idx}>
                    <label className={labelCls}>Choice {String.fromCharCode(65 + idx)}</label>
                    <input
                      value={ch}
                      onChange={(e) =>
                        setQChoices((prev) => prev.map((v, i) => (i === idx ? e.target.value : v)))
                      }
                      className={`${fieldCls} font-mono-num`}
                    />
                  </div>
                ))}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className={labelCls}>Correct Answer (e.g. B or 7/2, 3.5)</label>
                <input
                  value={qCorrect}
                  onChange={(e) => setQCorrect(e.target.value)}
                  className={`${fieldCls} font-mono-num`}
                />
              </div>
              <div>
                <label className={labelCls}>Desmos Preset LaTeX (one per line)</label>
                <input
                  value={qDesmosLatex}
                  onChange={(e) => setQDesmosLatex(e.target.value)}
                  className={`${fieldCls} font-mono-num`}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className={labelCls}>Explanation (KAA)</label>
                <textarea rows={2} value={qExpKaa} onChange={(e) => setQExpKaa(e.target.value)} className={`${fieldCls} text-xs`} />
              </div>
              <div>
                <label className={labelCls}>Explanation (UZ)</label>
                <textarea rows={2} value={qExpUz} onChange={(e) => setQExpUz(e.target.value)} className={`${fieldCls} text-xs`} />
              </div>
              <div>
                <label className={labelCls}>Explanation (RU)</label>
                <textarea rows={2} value={qExpRu} onChange={(e) => setQExpRu(e.target.value)} className={`${fieldCls} text-xs`} />
              </div>
            </div>

            <div>
              <label className={labelCls}>Desmos Tip</label>
              <input value={qDesmosKaa} onChange={(e) => setQDesmosKaa(e.target.value)} className={fieldCls} />
            </div>

            <button
              type="submit"
              disabled={busy}
              className="px-5 py-2.5 text-sm font-bold rounded-[11px] mk-btn-primary disabled:opacity-50"
            >
              {t.admin.saveQuestion}
            </button>
          </div>

          {/* Live KaTeX Preview */}
          <div className="xl:col-span-5 mk-card rounded-[16px] p-6 space-y-4">
            <div className="text-xs font-bold text-[var(--mk-teal)] dark:text-teal-400">
              {t.admin.katexPreview}
            </div>
            <div className="text-base text-[var(--text-heading)] leading-relaxed">
              <MathText text={qPromptEn} />
            </div>
            {qType === 'mcq' && (
              <div className="space-y-2">
                {qChoices.map((c, idx) => (
                  <div
                    key={idx}
                    className="px-3.5 py-2 border border-[var(--border-color)] bg-[var(--bg-subtle)]/50 rounded-[10px] text-sm flex items-center gap-2.5 text-[var(--text-main)]"
                  >
                    <span className="font-bold text-[var(--mk-blue)] dark:text-blue-400">
                      {String.fromCharCode(65 + idx)})
                    </span>
                    <MathText text={c} />
                  </div>
                ))}
              </div>
            )}
            <div className="pt-3 border-t border-[var(--border-color)] text-xs text-[var(--text-secondary)]">
              <MathText text={qExpKaa} />
            </div>
          </div>
        </form>
      )}

      {/* TAB 2: Add Glossary Term */}
      {tab === 'glossary' && (
        <form onSubmit={handleSaveTerm} className="max-w-3xl mk-card rounded-[16px] p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>English SAT Term *</label>
              <input
                required
                value={termEn}
                onChange={(e) => setTermEn(e.target.value)}
                placeholder="e.g. Quadratic Formula"
                className={fieldCls}
              />
            </div>
            <div>
              <label className={labelCls}>Domain</label>
              <select
                value={termDomain}
                onChange={(e) => setTermDomain(e.target.value as SatDomain)}
                className={fieldCls}
              >
                <option value="algebra">Algebra</option>
                <option value="advanced_math">Advanced Math</option>
                <option value="problem_solving">Problem-Solving & Data</option>
                <option value="geometry_trig">Geometry & Trig</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className={labelCls}>Qaraqalpaqsha *</label>
              <input required value={termKaa} onChange={(e) => setTermKaa(e.target.value)} className={fieldCls} />
            </div>
            <div>
              <label className={labelCls}>Oʻzbekcha</label>
              <input value={termUz} onChange={(e) => setTermUz(e.target.value)} className={fieldCls} />
            </div>
            <div>
              <label className={labelCls}>Русский</label>
              <input value={termRu} onChange={(e) => setTermRu(e.target.value)} className={fieldCls} />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className={labelCls}>Definition (KAA)</label>
              <textarea rows={2} value={defKaa} onChange={(e) => setDefKaa(e.target.value)} className={`${fieldCls} text-xs`} />
            </div>
            <div>
              <label className={labelCls}>Definition (UZ)</label>
              <textarea rows={2} value={defUz} onChange={(e) => setDefUz(e.target.value)} className={`${fieldCls} text-xs`} />
            </div>
            <div>
              <label className={labelCls}>Definition (RU)</label>
              <textarea rows={2} value={defRu} onChange={(e) => setDefRu(e.target.value)} className={`${fieldCls} text-xs`} />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Formula LaTeX</label>
              <input
                value={formulaLatex}
                onChange={(e) => setFormulaLatex(e.target.value)}
                placeholder="x = \frac{-b \pm \sqrt{b^2-4ac}}{2a}"
                className={`${fieldCls} font-mono-num`}
              />
            </div>
            <div>
              <label className={labelCls}>SAT Example (EN)</label>
              <input value={exampleEn} onChange={(e) => setExampleEn(e.target.value)} className={fieldCls} />
            </div>
          </div>

          <button
            type="submit"
            disabled={busy}
            className="px-5 py-2.5 text-sm font-bold rounded-[11px] mk-btn-primary disabled:opacity-50"
          >
            {t.admin.saveTerm}
          </button>
        </form>
      )}

      {/* TAB 3: Practice Tests & Cloud Seed */}
      {tab === 'tests' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <form onSubmit={handleCreateTest} className="mk-card rounded-[16px] p-6 space-y-4">
            <h2 className="text-base font-extrabold text-[var(--text-heading)]">{t.admin.saveTest}</h2>
            <div>
              <label className={labelCls}>Test Title</label>
              <input
                required
                value={newTestTitle}
                onChange={(e) => setNewTestTitle(e.target.value)}
                placeholder="KAASat Official Practice Test 3"
                className={fieldCls}
              />
            </div>
            <div>
              <label className={labelCls}>Description</label>
              <textarea
                rows={2}
                value={newTestDescKaa}
                onChange={(e) => setNewTestDescKaa(e.target.value)}
                className={fieldCls}
              />
            </div>
            <div>
              <label className={labelCls}>Minutes per Module</label>
              <input
                type="number"
                min={5}
                max={90}
                value={newTestDuration}
                onChange={(e) => setNewTestDuration(Number(e.target.value))}
                className={`w-32 ${fieldCls} font-mono-num`}
              />
            </div>
            <button
              type="submit"
              disabled={busy}
              className="px-5 py-2.5 text-sm font-bold rounded-[11px] mk-btn-primary disabled:opacity-50"
            >
              {t.admin.saveTest}
            </button>
          </form>

          <div className="mk-card rounded-[16px] p-6 space-y-4">
            <h2 className="text-base font-extrabold text-[var(--text-heading)]">{t.admin.cloudStats}</h2>
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="p-3 bg-[var(--bg-subtle)] border border-[var(--border-color)] rounded-[12px]">
                <div className="font-mono-num text-2xl font-extrabold text-[var(--text-heading)]">
                  {tests.length}
                </div>
                <div className="text-xs text-[var(--text-muted)]">Tests</div>
              </div>
              <div className="p-3 bg-[var(--bg-subtle)] border border-[var(--border-color)] rounded-[12px]">
                <div className="font-mono-num text-2xl font-extrabold text-[var(--text-heading)]">
                  {totalQuestions}
                </div>
                <div className="text-xs text-[var(--text-muted)]">Questions</div>
              </div>
              <div className="p-3 bg-[var(--bg-subtle)] border border-[var(--border-color)] rounded-[12px]">
                <div className="font-mono-num text-2xl font-extrabold text-[var(--text-heading)]">
                  {totalTerms}
                </div>
                <div className="text-xs text-[var(--text-muted)]">Terms</div>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="button"
                disabled={busy}
                onClick={handleSeedCloud}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-bold text-[var(--mk-blue)] dark:text-blue-400 bg-[var(--mk-blue-soft)] border border-[var(--border-color)] rounded-[11px] hover:border-[var(--mk-blue)] disabled:opacity-50 transition-colors"
              >
                <CloudUpload className="w-4 h-4" />
                <span>{t.admin.seedCloudBtn}</span>
              </button>
            </div>

            {/* Cloud Bank Management List (Admin Delete Controls) */}
            {(cloudTests.length > 0 || cloudQuestions.length > 0 || cloudTerms.length > 0) && (
              <div className="pt-4 border-t border-[var(--border-color)] space-y-3">
                <div className="text-xs font-bold text-[var(--text-muted)]">
                  Cloud Items ({cloudTests.length} tests · {cloudQuestions.length} Qs · {cloudTerms.length} terms)
                </div>
                <div className="max-h-56 overflow-y-auto space-y-1.5 pr-1">
                  {cloudTests.map((ct) => (
                    <div
                      key={ct.id}
                      className="flex items-center justify-between gap-2 px-3 py-2 rounded-[10px] bg-[var(--bg-subtle)] text-xs"
                    >
                      <span className="truncate font-semibold text-[var(--text-heading)]">
                        [Test] {ct.title}
                      </span>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={async () => {
                          setBusy(true);
                          try {
                            await deletePracticeTestCloud(user, ct.id);
                            await onDataUpdated();
                          } finally {
                            setBusy(false);
                          }
                        }}
                        className="p-1 text-[var(--text-muted)] hover:text-red-600 shrink-0"
                        aria-label="Delete test"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                  {cloudQuestions.slice(0, 12).map((cq) => (
                    <div
                      key={cq.id}
                      className="flex items-center justify-between gap-2 px-3 py-2 rounded-[10px] bg-[var(--bg-subtle)] text-xs"
                    >
                      <span className="truncate text-[var(--text-secondary)]">
                        [Q] {cq.subtopic}: {cq.promptEn.replace(/\$/g, '').slice(0, 60)}
                      </span>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={async () => {
                          setBusy(true);
                          try {
                            await deleteQuestionCloud(user, cq.id);
                            await onDataUpdated();
                          } finally {
                            setBusy(false);
                          }
                        }}
                        className="p-1 text-[var(--text-muted)] hover:text-red-600 shrink-0"
                        aria-label="Delete question"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                  {cloudTerms.slice(0, 12).map((term) => (
                    <div
                      key={term.id}
                      className="flex items-center justify-between gap-2 px-3 py-2 rounded-[10px] bg-[var(--bg-subtle)] text-xs"
                    >
                      <span className="truncate text-[var(--text-secondary)]">
                        [Term] {term.termEn} — {term.translationKaa}
                      </span>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={async () => {
                          setBusy(true);
                          try {
                            await deleteGlossaryTermCloud(user, term.id);
                            await onDataUpdated();
                          } finally {
                            setBusy(false);
                          }
                        }}
                        className="p-1 text-[var(--text-muted)] hover:text-red-600 shrink-0"
                        aria-label="Delete term"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
