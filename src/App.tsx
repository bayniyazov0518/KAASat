import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  AlertCircle,
  BookMarked,
  BookOpen,
  CalendarCheck,
  Calculator,
  ClipboardCheck,
  ExternalLink,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Shield,
  Sun,
  X,
} from 'lucide-react';
import { signInWithGoogle, signOutUser, watchUser } from './lib/firebase';
import { initialLang, initialTheme, IS_PLATFORM, listenToShell, savePreference, Theme } from './lib/platform';
import { loadProgress, saveProgress } from './lib/localProgress';
import { EMPTY_PLAN, finishDiagnostic, loadPlan, recordPlanAnswer, savePlan } from './lib/studyPlan';
import {
  checkIsAdmin,
  deleteErrorLogEntryCloud,
  ensureUserProfile,
  fetchCloudGlossary,
  fetchCloudPracticeTests,
  fetchCloudQuestions,
  fetchUserErrorLogs,
  fetchUserMockAttempts,
  saveMockAttemptCloud,
  updateErrorLogEntryCloud,
  updateUserPreferences,
  upsertErrorLogCloud,
} from './lib/firestoreRepo';
import {
  AppSection,
  ErrorLogEntry,
  GlossaryTerm,
  LangCode,
  MistakeReason,
  MockAttempt,
  PracticeTest,
  SatQuestion,
} from './types/sat';
import { getTermTranslation, TRANSLATIONS } from './lib/i18n';
import { SEED_PRACTICE_TESTS, SEED_QUESTIONS } from './data/seedQuestions';
import { DIAGNOSTIC_ID } from './data/diagnostic';
import { SEED_GLOSSARY_TERMS } from './data/seedGlossary';
import { DESMOS_HACKS } from './data/desmosHacks';
import { DashboardView } from './views/DashboardView';
import { PlanView } from './views/PlanView';
import { MockHubView } from './views/MockHubView';
import { PracticeView } from './views/PracticeView';
import { DesmosStudioView } from './views/DesmosStudioView';
import { GlossaryView } from './views/GlossaryView';
import { ErrorLogView } from './views/ErrorLogView';
import { AdminView } from './views/AdminView';
import { BluebookExamShell } from './components/BluebookExamShell';
import { MockScoreReport } from './components/MockScoreReport';
import { ReferenceSheetModal } from './components/ReferenceSheetModal';
import { AiTutorDrawer } from './components/AiTutorDrawer';
import {
  KaaPrefix,
  KaaSatWordmark,
  MathKaaLogoMark,
  MathKaaWordmark,
} from './components/MathKaaBrand';

const MATHKAA_HOME_URL = 'https://bayniyazov0518.github.io/mathKAA/';

const ECOSYSTEM_MODULES = [
  { id: 'oray', suffix: 'Oray', hash: '#home' },
  { id: 'sabaq', suffix: 'Sabaq', hash: '#lessons' },
  { id: 'lab', suffix: 'Lab', hash: '#lab' },
  { id: 'doska', suffix: 'Doska', hash: '#board' },
];

function mergeById<T extends { id: string }>(base: T[], overrides: T[]): T[] {
  const map = new Map<string, T>();
  for (const item of base) map.set(item.id, item);
  for (const item of overrides) map.set(item.id, item);
  return Array.from(map.values());
}

export default function App() {
  const [lang, setLang] = useState<LangCode>(initialLang);
  const [theme, setTheme] = useState<Theme>(initialTheme);

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [section, setSection] = useState<AppSection>('dashboard');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  // Global Quick Search (Ctrl+K — MathKAA Header Pattern)
  const [globalSearch, setGlobalSearch] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const searchBoxRef = useRef<HTMLDivElement | null>(null);

  // Auth & Profile state
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [targetScore, setTargetScore] = useState(740);
  const [authError, setAuthError] = useState<string | null>(null);

  // Catalog Data (Seed + Cloud Merged)
  const [cloudTests, setCloudTests] = useState<PracticeTest[]>([]);
  const [cloudQuestions, setCloudQuestions] = useState<SatQuestion[]>([]);
  const [cloudTerms, setCloudTerms] = useState<GlossaryTerm[]>([]);

  // Student User Data
  const loadedProgress = useRef(useState(loadProgress)[0]);
  const [attempts, setAttempts] = useState<MockAttempt[]>(loadedProgress.current.attempts);
  const [errorLogs, setErrorLogs] = useState<ErrorLogEntry[]>(loadedProgress.current.errors);

  // Active Flows & Drawers
  const [activeExamTest, setActiveExamTest] = useState<PracticeTest | null>(null);
  const [viewingReport, setViewingReport] = useState<{
    attempt: MockAttempt;
    questions: SatQuestion[];
  } | null>(null);
  const [practiceDrillIds, setPracticeDrillIds] = useState<string[] | null>(null);
  const [planDay, setPlanDay] = useState<{ week: number; day: number } | null>(null);
  const [plan, setPlan] = useState(() => loadPlan(SEED_QUESTIONS));
  const loadedPlan = useRef(plan);
  const [glossaryInitialQuery, setGlossaryInitialQuery] = useState('');
  const [desmosInitialHackId, setDesmosInitialHackId] = useState<string | null>(null);
  const [adminTab, setAdminTab] = useState<'question' | 'glossary' | 'tests'>('question');
  const [referenceOpen, setReferenceOpen] = useState(false);
  const [tutorTarget, setTutorTarget] = useState<{
    question: SatQuestion;
    userAnswer?: string;
  } | null>(null);

  const t = TRANSLATIONS[lang];

  // Apply MathKAA dual theme class & data attribute to <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
      root.setAttribute('data-theme', 'dark');
    } else {
      root.classList.remove('dark');
      root.setAttribute('data-theme', 'light');
    }
    savePreference('vm_theme', theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => (IS_PLATFORM ? listenToShell(setLang, setTheme) : undefined), []);

  // Without an account the results stay in this browser
  useEffect(() => {
    const { attempts: savedAttempts, errors: savedErrors } = loadedProgress.current;
    if (user || (attempts === savedAttempts && errorLogs === savedErrors)) return;
    saveProgress({ attempts, errors: errorLogs });
  }, [user, attempts, errorLogs]);

  useEffect(() => {
    if (plan !== loadedPlan.current) savePlan(plan);
  }, [plan]);

  // Ctrl+K shortcut for global search + click outside handler
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
        setSearchFocused(true);
      } else if (e.key === 'Escape') {
        setSearchFocused(false);
        searchInputRef.current?.blur();
      }
    };
    const onMouseDown = (e: MouseEvent) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('mousedown', onMouseDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('mousedown', onMouseDown);
    };
  }, []);

  const allTests = useMemo(
    () => mergeById(SEED_PRACTICE_TESTS, cloudTests).sort((a, b) => a.order - b.order),
    [cloudTests]
  );

  const allQuestions = useMemo(
    () => mergeById(SEED_QUESTIONS, cloudQuestions),
    [cloudQuestions]
  );

  const allGlossaryTerms = useMemo(
    () => mergeById(SEED_GLOSSARY_TERMS, cloudTerms),
    [cloudTerms]
  );

  // The diagnostic questions stay out of free practice, or they would measure nothing.
  const practiceQuestions = useMemo(
    () => (practiceDrillIds ? allQuestions : allQuestions.filter((q) => q.testId !== DIAGNOSTIC_ID)),
    [allQuestions, practiceDrillIds]
  );

  const refreshCloudCatalog = useCallback(async () => {
    const [testsRes, questionsRes, termsRes] = await Promise.all([
      fetchCloudPracticeTests(),
      fetchCloudQuestions(),
      fetchCloudGlossary(),
    ]);
    setCloudTests(testsRes);
    setCloudQuestions(questionsRes);
    setCloudTerms(termsRes);
  }, []);

  useEffect(() => {
    refreshCloudCatalog();
  }, [refreshCloudCatalog]);

  useEffect(() => {
    const unsub = watchUser(async (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);

      if (!nextUser) {
        setIsAdmin(false);
        loadedProgress.current = loadProgress();
        setAttempts(loadedProgress.current.attempts);
        setErrorLogs(loadedProgress.current.errors);
        return;
      }

      try {
        const [profile, adminFlag] = await Promise.all([
          ensureUserProfile(nextUser, lang),
          checkIsAdmin(nextUser),
        ]);
        setIsAdmin(adminFlag);
        if (profile.targetScore) setTargetScore(profile.targetScore);
        if (profile.preferredLang) {
          setLang(profile.preferredLang);
          savePreference('vm_lang', profile.preferredLang);
          savePreference('kaasat_lang', profile.preferredLang);
        }

        const [userAttempts, userErrors] = await Promise.all([
          fetchUserMockAttempts(nextUser.uid),
          fetchUserErrorLogs(nextUser.uid),
        ]);
        setAttempts(userAttempts);
        setErrorLogs(userErrors);
      } catch (err) {
        console.error('[KAASat] Failed to load user workspace:', err);
      }
    });
    return () => unsub();
  }, []);

  // Strict route guard: non-admins can never stay on the Admin section
  useEffect(() => {
    if (section === 'admin' && !isAdmin) {
      setSection('dashboard');
    }
  }, [section, isAdmin]);

  const handleOpenAdminTab = (tabKey: 'question' | 'glossary' | 'tests') => {
    if (!isAdmin) return;
    setAdminTab(tabKey);
    setSection('admin');
    setViewingReport(null);
  };

  const handleChangeLang = (nextLang: LangCode) => {
    setLang(nextLang);
    savePreference('vm_lang', nextLang);
    savePreference('kaasat_lang', nextLang);
    if (user) {
      updateUserPreferences(user.uid, { preferredLang: nextLang }).catch(() => {});
    }
  };

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const handleSignIn = async () => {
    setAuthError(null);
    try {
      await signInWithGoogle();
    } catch (err: unknown) {
      setAuthError(err instanceof Error ? err.message : 'Sign-in cancelled.');
    }
  };

  const handleSignOut = async () => {
    await signOutUser();
    setIsAdmin(false);
    if (section === 'admin') setSection('dashboard');
  };

  const handleCompleteMock = async (
    result: Omit<MockAttempt, 'id' | 'userId' | 'createdAtMs'>,
    examQuestions: SatQuestion[]
  ) => {
    setActiveExamTest(null);
    let savedAttempt: MockAttempt;
    if (user) {
      savedAttempt = await saveMockAttemptCloud(user, result);
    } else {
      savedAttempt = {
        ...result,
        id: `local_${Date.now()}`,
        userId: 'guest',
        createdAtMs: Date.now(),
      };
    }
    setAttempts((prev) => [savedAttempt, ...prev]);
    setViewingReport({ attempt: savedAttempt, questions: examQuestions });
    setSection('mock');
  };

  const handleViewAttempt = (attempt: MockAttempt) => {
    const m1 = allQuestions.filter((q) => q.testId === attempt.testId && q.module === 'module1');
    const m2 = allQuestions.filter(
      (q) =>
        q.testId === attempt.testId &&
        q.module === (attempt.module2Track === 'hard' ? 'module2_hard' : 'module2_easy')
    );
    setViewingReport({ attempt, questions: [...m1, ...m2] });
    setSection('mock');
  };

  const handleSaveError = async (question: SatQuestion, userAnswer: string) => {
    if (user) {
      const saved = await upsertErrorLogCloud(user, {
        questionId: question.id,
        domain: question.domain,
        userAnswer,
      });
      setErrorLogs((prev) => [saved, ...prev.filter((e) => e.id !== saved.id)]);
    } else {
      const id = `err_${question.id}`;
      setErrorLogs((prev) => {
        const earlier = prev.find((e) => e.id === id);
        const entry: ErrorLogEntry = {
          id,
          userId: 'guest',
          questionId: question.id,
          domain: question.domain,
          userAnswer,
          mistakeReason: earlier?.mistakeReason ?? 'concept',
          note: earlier?.note ?? '',
          mastered: false,
          attemptsCount: (earlier?.attemptsCount ?? 0) + 1,
          updatedAtMs: Date.now(),
        };
        return [entry, ...prev.filter((e) => e.id !== id)];
      });
    }
  };

  const handleBulkSaveMistakes = async (
    items: Array<{ question: SatQuestion; userAnswer: string }>
  ) => {
    for (const item of items) {
      await handleSaveError(item.question, item.userAnswer);
    }
  };

  const handleUpdateErrorEntry = async (
    logId: string,
    updates: { mistakeReason?: MistakeReason; note?: string; mastered?: boolean }
  ) => {
    setErrorLogs((prev) =>
      prev.map((e) => (e.id === logId ? { ...e, ...updates, updatedAtMs: Date.now() } : e))
    );
    if (user) {
      await updateErrorLogEntryCloud(user.uid, logId, updates);
    }
  };

  const handleDeleteErrorEntry = async (logId: string) => {
    setErrorLogs((prev) => prev.filter((e) => e.id !== logId));
    if (user) {
      await deleteErrorLogEntryCloud(user.uid, logId);
    }
  };

  const handleOpenPlanDay = (week: number, day: number) => {
    const ids = plan.weeks[week][day];
    const left = ids.filter((id) => !Object.hasOwn(plan.done, id));
    setPracticeDrillIds(left.length ? left : ids);
    setPlanDay({ week, day });
    setSection('practice');
  };

  const handleBackToPlan = () => {
    setPracticeDrillIds(null);
    setPlanDay(null);
    setSection('plan');
  };

  // Global Quick Search Results
  const searchResults = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    if (!q) return null;
    const matchedQuestions = allQuestions
      .filter((item) => item.testId !== DIAGNOSTIC_ID)
      .filter((item) => `${item.subtopic} ${item.promptEn} ${item.domain}`.toLowerCase().includes(q))
      .slice(0, 4);
    const matchedTerms = allGlossaryTerms
      .filter((item) =>
        `${item.termEn} ${item.translationKaa} ${item.translationUz} ${item.translationRu}`
          .toLowerCase()
          .includes(q)
      )
      .slice(0, 4);
    const matchedHacks = DESMOS_HACKS.filter((h) =>
      `${h.title.kaa} ${h.title.uz} ${h.title.ru} ${h.domain}`.toLowerCase().includes(q)
    ).slice(0, 3);
    return { matchedQuestions, matchedTerms, matchedHacks };
  }, [globalSearch, allQuestions, allGlossaryTerms]);

  // ==================== FULL-SCREEN EXAM MODE (always light) ====================
  if (activeExamTest) {
    return (
      <BluebookExamShell
        test={activeExamTest}
        allQuestions={allQuestions}
        studentName={user?.displayName || 'KAASat Student'}
        lang={lang}
        onExit={() => setActiveExamTest(null)}
        onComplete={handleCompleteMock}
      />
    );
  }

  const activeErrorCount = errorLogs.filter((e) => !e.mastered).length;

  // A day of the plan opens in the practice view but belongs to the plan.
  const navSection = planDay ? 'plan' : section;

  type NavItem = {
    id: AppSection;
    label: string;
    sub: string;
    icon: React.ComponentType<{ className?: string }>;
    count?: number;
  };

  const coreNavItems: NavItem[] = [
    {
      id: 'dashboard',
      label: t.nav.dashboard,
      sub: t.shell.navSubs.dashboard,
      icon: LayoutDashboard,
    },
    {
      id: 'plan',
      label: t.nav.plan,
      sub: t.shell.navSubs.plan,
      icon: CalendarCheck,
    },
    {
      id: 'mock',
      label: t.nav.mock,
      sub: t.shell.navSubs.mock,
      icon: ClipboardCheck,
    },
    {
      id: 'practice',
      label: t.nav.practice,
      sub: t.shell.navSubs.practice,
      icon: BookOpen,
    },
  ];

  const toolNavItems: NavItem[] = [
    {
      id: 'desmos',
      label: t.nav.desmos,
      sub: t.shell.navSubs.desmos,
      icon: Calculator,
    },
    {
      id: 'glossary',
      label: t.nav.glossary,
      sub: t.shell.navSubs.glossary,
      icon: BookMarked,
    },
    {
      id: 'errors',
      label: t.nav.errors,
      sub: t.shell.navSubs.errors,
      icon: AlertCircle,
      count: activeErrorCount || undefined,
    },
    ...(isAdmin
      ? [
          {
            id: 'admin' as AppSection,
            label: t.nav.admin,
            sub: t.shell.navSubs.admin,
            icon: Shield,
          },
        ]
      : []),
  ];

  const handleSelectNav = (id: AppSection) => {
    setSection(id);
    setViewingReport(null);
    setPlanDay(null);
    if (id !== 'practice' || planDay) setPracticeDrillIds(null);
    if (id !== 'glossary') setGlossaryInitialQuery('');
    if (id !== 'desmos') setDesmosInitialHackId(null);
    setMobileNavOpen(false);
  };

  const renderSidebarNavButton = (item: NavItem, compact: boolean) => {
    const Icon = item.icon;
    const active = navSection === item.id;
    return (
      <button
        key={item.id}
        type="button"
        title={compact ? item.label : undefined}
        onClick={() => handleSelectNav(item.id)}
        className={`w-full flex items-center ${
          compact ? 'justify-center px-2 py-2.5' : 'justify-between px-3 py-2.5'
        } rounded-[12px] text-left transition-all ${
          active
            ? 'mk-nav-active'
            : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-heading)]'
        }`}
      >
        <span className={`flex items-center ${compact ? '' : 'gap-3 min-w-0'}`}>
          <Icon
            className={`w-[18px] h-[18px] shrink-0 ${
              active ? 'text-white' : 'text-[var(--text-muted)]'
            }`}
          />
          {!compact && (
            <span className="min-w-0">
              <span
                className={`block text-[13.5px] leading-tight truncate ${
                  active ? 'font-bold text-white' : 'font-semibold text-[var(--text-heading)]'
                }`}
              >
                {item.label}
              </span>
              <span
                className={`block text-[11px] leading-tight mt-0.5 truncate ${
                  active ? 'text-blue-100/90' : 'text-[var(--text-muted)]'
                }`}
              >
                {item.sub}
              </span>
            </span>
          )}
        </span>
        {!compact && item.count !== undefined && (
          <span
            className={`font-mono-num text-[11px] font-bold px-1.5 py-0.5 rounded-md ${
              active
                ? 'bg-white/20 text-white'
                : 'bg-[var(--mk-amber-soft)] text-[var(--mk-amber-ink)] dark:text-amber-300'
            }`}
          >
            {item.count}
          </span>
        )}
      </button>
    );
  };

  const renderSidebarInner = (compact: boolean, isMobile = false) => (
    <div className="flex flex-col h-full">
      {/* MathKAA Brand Header */}
      <div
        className={`h-[66px] border-b border-[var(--border-color)] flex items-center ${
          compact ? 'justify-center px-2' : 'justify-between px-4'
        } shrink-0`}
      >
        <button
          type="button"
          onClick={() => handleSelectNav('dashboard')}
          className="flex items-center gap-2.5 min-w-0 text-left"
        >
          <MathKaaLogoMark size={38} />
          {!compact && (
            <div className="min-w-0">
              <div className="text-[17px] leading-none">
                <MathKaaWordmark />
              </div>
              <div className="text-[10.5px] font-medium text-[var(--text-muted)] mt-1 truncate">
                {t.shell.slogan}
              </div>
            </div>
          )}
        </button>

        {isMobile && (
          <button
            type="button"
            onClick={() => setMobileNavOpen(false)}
            className="p-2 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-heading)] hover:bg-[var(--bg-subtle)]"
            aria-label="Close navigation"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Grouped Navigation */}
      <nav className="flex-1 p-3 space-y-5 overflow-y-auto">
        <div>
          {!compact && (
            <div className="px-3 mb-2 text-[10.5px] font-bold uppercase tracking-[0.07em] text-[var(--text-muted)]">
              {t.shell.groupCore}
            </div>
          )}
          <div className="space-y-1">
            {coreNavItems.map((item) => renderSidebarNavButton(item, compact))}
          </div>
        </div>

        <div>
          {!compact && (
            <div className="px-3 mb-2 text-[10.5px] font-bold uppercase tracking-[0.07em] text-[var(--text-muted)]">
              {t.shell.groupTools}
            </div>
          )}
          <div className="space-y-1">
            {toolNavItems.map((item) => renderSidebarNavButton(item, compact))}
          </div>
        </div>

        {/* MathKAA Main Platform Ecosystem Links */}
        {!compact && (
          <div className="pt-2 border-t border-[var(--border-color)]">
            <div className="px-3 mb-2 text-[10.5px] font-bold uppercase tracking-[0.07em] text-[var(--text-muted)]">
              {t.shell.groupEcosystem}
            </div>
            <div className="grid grid-cols-2 gap-1.5 px-1">
              {ECOSYSTEM_MODULES.map((mod) => (
                <a
                  key={mod.id}
                  href={`${MATHKAA_HOME_URL}${mod.hash}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between px-2.5 py-1.5 rounded-[10px] text-xs font-semibold text-[var(--text-secondary)] bg-[var(--bg-subtle)]/70 hover:bg-[var(--bg-subtle)] hover:text-[var(--text-heading)] border border-transparent hover:border-[var(--border-color)] transition-colors"
                >
                  <span className="font-display font-bold truncate">
                    <KaaPrefix />
                    <span>{mod.suffix}</span>
                  </span>
                  <ExternalLink className="w-3 h-3 text-[var(--text-muted)] shrink-0 ml-1" />
                </a>
              ))}
            </div>
          </div>
        )}
      </nav>

      {/* Account Footer */}
      <div className="p-3 border-t border-[var(--border-color)] shrink-0">
        {user ? (
          compact ? (
            <button
              type="button"
              onClick={handleSignOut}
              title={t.auth.signOut}
              className="w-full p-2.5 flex items-center justify-center rounded-[11px] bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-heading)] transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>
          ) : (
            <div className="space-y-2.5 bg-[var(--bg-subtle)]/65 rounded-[12px] p-3 border border-[var(--border-color)]">
              <div className="min-w-0">
                <div className="text-xs font-bold text-[var(--text-heading)] truncate">
                  {user.displayName || user.email}
                </div>
                <div className="text-[11px] text-[var(--text-muted)] truncate mt-0.5">
                  {isAdmin ? t.auth.adminRole : t.auth.studentRole} · {t.auth.cloudSynced}
                </div>
              </div>
              <button
                type="button"
                onClick={handleSignOut}
                className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[var(--text-secondary)] bg-[var(--bg-surface)] border border-[var(--border-color)] rounded-[9px] hover:border-[var(--border-strong)] hover:text-[var(--text-heading)] transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>{t.auth.signOut}</span>
              </button>
            </div>
          )
        ) : compact ? (
          <button
            type="button"
            disabled={!authReady}
            onClick={handleSignIn}
            title={t.auth.signIn}
            className="w-full p-2.5 flex items-center justify-center rounded-[11px] mk-btn-primary transition-all"
          >
            <LogIn className="w-4 h-4" />
          </button>
        ) : (
          <div className="space-y-2 bg-[var(--bg-subtle)]/65 rounded-[12px] p-3 border border-[var(--border-color)]">
            <div className="text-[11px] text-[var(--text-muted)] leading-relaxed">
              {t.auth.signInToSave}
            </div>
            <button
              type="button"
              disabled={!authReady}
              onClick={handleSignIn}
              className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-[10px] mk-btn-primary transition-all"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>{t.auth.signIn}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[var(--bg-page)] text-[var(--text-main)] flex transition-colors">
      {/* ==================== MATHKAA COLLAPSIBLE DESKTOP SIDEBAR ==================== */}
      {!IS_PLATFORM && (
      <aside
        className={`hidden lg:flex lg:flex-col bg-[var(--bg-surface)] border-r border-[var(--border-color)] shrink-0 sticky top-0 h-screen transition-[width] duration-200 ${
          sidebarCollapsed ? 'w-[74px]' : 'w-[252px]'
        }`}
      >
        {renderSidebarInner(sidebarCollapsed)}
      </aside>
      )}

      {/* Mobile Navigation Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 lg:hidden bg-slate-950/55 backdrop-blur-[2px] flex">
          <div className="w-[272px] bg-[var(--bg-surface)] h-full border-r border-[var(--border-color)] shadow-2xl">
            {renderSidebarInner(false, true)}
          </div>
          <div className="flex-1" onClick={() => setMobileNavOpen(false)} />
        </div>
      )}

      {/* ==================== MAIN WORKSPACE COLUMN ==================== */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* MathKAA Sticky Global Header (66px) */}
        <header className="h-[66px] bg-[var(--bg-surface)]/95 backdrop-blur-md border-b border-[var(--border-color)] px-4 md:px-6 flex items-center justify-between gap-3 sticky top-0 z-30">
          {IS_PLATFORM ? (
            <nav className="flex-1 min-w-0 flex gap-1 overflow-x-auto py-2" aria-label="KAASat">
              {[...coreNavItems, ...toolNavItems].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  aria-current={navSection === item.id ? 'page' : undefined}
                  onClick={() => handleSelectNav(item.id)}
                  className={`inline-flex items-center gap-1.5 shrink-0 px-3 min-h-11 rounded-[11px] text-[13px] font-semibold whitespace-nowrap transition-colors ${
                    navSection === item.id
                      ? 'mk-nav-active'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-heading)]'
                  }`}
                >
                  <item.icon className="w-4 h-4" />
                  <span>{item.label}</span>
                  {item.count !== undefined && <span className="font-mono-num text-[11px]">({item.count})</span>}
                </button>
              ))}
            </nav>
          ) : (
          <div className="flex items-center gap-2.5 min-w-0 shrink-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              className="lg:hidden p-2 -ml-1 rounded-[10px] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-heading)]"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={() => setSidebarCollapsed((c) => !c)}
              className="hidden lg:inline-flex p-2 rounded-[10px] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-heading)] transition-colors"
              aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {sidebarCollapsed ? (
                <PanelLeftOpen className="w-[18px] h-[18px]" />
              ) : (
                <PanelLeftClose className="w-[18px] h-[18px]" />
              )}
            </button>

            <div className="flex items-center gap-2 text-sm min-w-0">
              <button
                type="button"
                onClick={() => handleSelectNav('dashboard')}
                className="text-[15px] hover:opacity-85 transition-opacity"
              >
                <KaaSatWordmark />
              </button>
              <span className="text-[var(--border-strong)]">/</span>
              <span className="font-semibold text-[var(--text-secondary)] truncate max-w-[140px] sm:max-w-none">
                {t.nav[navSection]}
              </span>
            </div>
          </div>
          )}

          {/* Center: MathKAA Global Search (Ctrl+K) */}
          <div ref={searchBoxRef} className={`relative hidden ${IS_PLATFORM ? 'xl:block w-64 shrink-0' : 'md:block flex-1 max-w-md mx-2'}`}>
            <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              ref={searchInputRef}
              type="text"
              value={globalSearch}
              onFocus={() => setSearchFocused(true)}
              onChange={(e) => {
                setGlobalSearch(e.target.value);
                setSearchFocused(true);
              }}
              placeholder={t.shell.searchPlaceholder}
              className="w-full pl-9 pr-14 py-2 text-[13px] rounded-[11px] bg-[var(--bg-subtle)] border border-[var(--border-color)] text-[var(--text-main)] placeholder:text-[var(--text-muted)] focus:outline-none focus:bg-[var(--bg-surface)] focus:border-[var(--mk-blue)] focus:ring-2 focus:ring-[#2563EB]/20 transition-all"
            />
            {globalSearch ? (
              <button
                type="button"
                onClick={() => setGlobalSearch('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 text-[var(--text-muted)] hover:text-[var(--text-heading)]"
                aria-label="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            ) : (
              <kbd className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] font-mono-num font-semibold text-[var(--text-muted)] bg-[var(--bg-surface)] border border-[var(--border-color)] rounded px-1.5 py-0.5">
                Ctrl K
              </kbd>
            )}

            {/* Instant Dropdown Results */}
            {searchFocused && searchResults && (
              <div className="absolute left-0 right-0 top-[calc(100%+6px)] bg-[var(--bg-surface)] border border-[var(--border-color)] rounded-[14px] shadow-xl overflow-hidden z-50 max-h-[400px] overflow-y-auto">
                {searchResults.matchedQuestions.length === 0 &&
                searchResults.matchedTerms.length === 0 &&
                searchResults.matchedHacks.length === 0 ? (
                  <div className="px-4 py-6 text-center text-xs text-[var(--text-muted)]">
                    {t.shell.searchEmpty}
                  </div>
                ) : (
                  <div className="divide-y divide-[var(--border-color)]">
                    {searchResults.matchedTerms.length > 0 && (
                      <div className="p-2">
                        <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[var(--mk-teal)]">
                          {t.shell.searchTerms}
                        </div>
                        {searchResults.matchedTerms.map((term) => (
                          <button
                            key={term.id}
                            type="button"
                            onClick={() => {
                              setGlossaryInitialQuery(term.termEn);
                              setSection('glossary');
                              setGlobalSearch('');
                              setSearchFocused(false);
                            }}
                            className="w-full text-left px-2.5 py-2 rounded-[9px] hover:bg-[var(--bg-subtle)] flex items-center justify-between gap-2"
                          >
                            <span className="text-xs font-semibold text-[var(--text-heading)]">
                              {term.termEn}
                            </span>
                            <span className="text-xs text-[var(--mk-blue)] dark:text-blue-400 truncate">
                              {getTermTranslation(term, lang)}
                            </span>
                          </button>
                        ))}
                      </div>
                    )}

                    {searchResults.matchedQuestions.length > 0 && (
                      <div className="p-2">
                        <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[var(--mk-blue)] dark:text-blue-400">
                          {t.shell.searchQuestions}
                        </div>
                        {searchResults.matchedQuestions.map((q) => (
                          <button
                            key={q.id}
                            type="button"
                            onClick={() => {
                              setPlanDay(null);
                              setPracticeDrillIds([q.id]);
                              setSection('practice');
                              setGlobalSearch('');
                              setSearchFocused(false);
                            }}
                            className="w-full text-left px-2.5 py-2 rounded-[9px] hover:bg-[var(--bg-subtle)] space-y-0.5"
                          >
                            <div className="text-[11px] font-semibold text-[var(--text-muted)]">
                              {t.domains[q.domain]} · {q.subtopic}
                            </div>
                            <div className="text-xs text-[var(--text-main)] truncate">
                              {q.promptEn.replace(/\$/g, '')}
                            </div>
                          </button>
                        ))}
                      </div>
                    )}

                    {searchResults.matchedHacks.length > 0 && (
                      <div className="p-2">
                        <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[var(--mk-amber-ink)] dark:text-amber-400">
                          {t.shell.searchDesmos}
                        </div>
                        {searchResults.matchedHacks.map((h) => (
                          <button
                            key={h.id}
                            type="button"
                            onClick={() => {
                              setDesmosInitialHackId(h.id);
                              setSection('desmos');
                              setGlobalSearch('');
                              setSearchFocused(false);
                            }}
                            className="w-full text-left px-2.5 py-2 rounded-[9px] hover:bg-[var(--bg-subtle)]"
                          >
                            <div className="text-xs font-semibold text-[var(--text-heading)]">
                              {h.title[lang]}
                            </div>
                            <div className="text-[11px] text-[var(--text-muted)] truncate">
                              {h.summary[lang]}
                            </div>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right: KAA/UZ/RU Switcher + Light/Dark Toggle + Sign In */}
          {!IS_PLATFORM && (
          <div className="flex items-center gap-2 shrink-0">
            <div
              className="flex items-center gap-0.5 p-1 bg-[var(--bg-subtle)] border border-[var(--border-color)] rounded-[10px]"
              role="group"
              aria-label="Language"
            >
              {(['kaa', 'uz', 'ru'] as LangCode[]).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => handleChangeLang(code)}
                  className={`px-2.5 py-1 text-[11px] font-bold rounded-[7px] uppercase transition-all ${
                    lang === code
                      ? 'bg-[var(--bg-surface)] text-[var(--mk-blue)] dark:text-blue-400 shadow-sm'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-heading)]'
                  }`}
                >
                  {code}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleToggleTheme}
              title={theme === 'dark' ? t.shell.themeLight : t.shell.themeDark}
              aria-label={theme === 'dark' ? t.shell.themeLight : t.shell.themeDark}
              className="p-2 rounded-[10px] bg-[var(--bg-subtle)] border border-[var(--border-color)] text-[var(--text-secondary)] hover:text-[var(--text-heading)] hover:border-[var(--border-strong)] transition-colors"
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4 text-[var(--mk-blue)]" />
              )}
            </button>

            {!user && (
              <button
                type="button"
                disabled={!authReady}
                onClick={handleSignIn}
                className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-[10px] mk-btn-primary transition-all whitespace-nowrap"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>{t.auth.signIn}</span>
              </button>
            )}
          </div>
          )}
        </header>

        {authError && (
          <div className="mx-4 md:mx-6 mt-4 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-xs px-4 py-2.5 rounded-[12px] flex items-center justify-between">
            <span>{authError}</span>
            <button type="button" onClick={() => setAuthError(null)} className="font-semibold">
              ×
            </button>
          </div>
        )}

        {/* Active View Content */}
        <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 md:px-7 py-6 md:py-7">
          {section === 'dashboard' && (
            <DashboardView
              lang={lang}
              theme={theme}
              targetScore={targetScore}
              plan={plan}
              attempts={attempts}
              errors={errorLogs}
              glossaryTerms={allGlossaryTerms}
              onNavigate={handleSelectNav}
              onViewAttempt={handleViewAttempt}
            />
          )}

          {section === 'plan' && (
            <PlanView
              plan={plan}
              questions={allQuestions}
              lang={lang}
              onAnswerDiagnostic={(id, answer) =>
                setPlan((prev) => ({ ...prev, answers: { ...prev.answers, [id]: answer } }))
              }
              onFinishDiagnostic={(answers) => setPlan(finishDiagnostic(answers, SEED_QUESTIONS))}
              onRestart={() => setPlan(EMPTY_PLAN)}
              onOpenDay={handleOpenPlanDay}
              onReviewDiagnostic={(ids) => {
                setPracticeDrillIds(ids);
                setSection('practice');
              }}
              onStartTest={(testId) => setActiveExamTest(allTests.find((test) => test.id === testId) ?? null)}
            />
          )}

          {section === 'mock' &&
            (viewingReport ? (
              <MockScoreReport
                attempt={viewingReport.attempt}
                questions={viewingReport.questions}
                lang={lang}
                onBack={() => setViewingReport(null)}
                onSaveMistakes={handleBulkSaveMistakes}
                onAskTutor={(q, userAns) => setTutorTarget({ question: q, userAnswer: userAns })}
              />
            ) : (
              <MockHubView
                tests={allTests}
                questions={allQuestions}
                attempts={attempts}
                lang={lang}
                isAdmin={isAdmin}
                onAddTestAdmin={() => handleOpenAdminTab('tests')}
                onStartTest={(test) => setActiveExamTest(test)}
                onViewAttempt={handleViewAttempt}
              />
            ))}

          {section === 'practice' && (
            <PracticeView
              key={practiceDrillIds?.join() ?? 'all'}
              questions={practiceQuestions}
              lang={lang}
              isAdmin={isAdmin}
              onAddQuestionAdmin={() => handleOpenAdminTab('question')}
              initialQuestionIds={practiceDrillIds}
              onClearDrillFilter={() => setPracticeDrillIds(null)}
              planDrill={
                planDay && {
                  title: `${t.plan.week(planDay.week + 1)}, ${t.plan.day(planDay.day + 1)}`,
                  onBack: handleBackToPlan,
                }
              }
              onChecked={(question, correct) => {
                if (planDay) setPlan((prev) => recordPlanAnswer(prev, question.id, correct, SEED_QUESTIONS));
              }}
              onSaveError={handleSaveError}
              onAskTutor={(q, userAns) => setTutorTarget({ question: q, userAnswer: userAns })}
              onOpenReference={() => setReferenceOpen(true)}
            />
          )}

          {section === 'desmos' && (
            <DesmosStudioView
              lang={lang}
              initialHackId={desmosInitialHackId}
              onOpenReference={() => setReferenceOpen(true)}
            />
          )}

          {section === 'glossary' && (
            <GlossaryView
              terms={allGlossaryTerms}
              lang={lang}
              isAdmin={isAdmin}
              onAddTermAdmin={() => handleOpenAdminTab('glossary')}
              initialSearch={glossaryInitialQuery}
            />
          )}

          {section === 'errors' && (
            <ErrorLogView
              entries={errorLogs}
              questions={allQuestions}
              lang={lang}
              onUpdateEntry={handleUpdateErrorEntry}
              onDeleteEntry={handleDeleteErrorEntry}
              onLaunchDrill={(ids) => {
                setPracticeDrillIds(ids);
                setSection('practice');
              }}
              onAskTutor={(q, userAns) => setTutorTarget({ question: q, userAnswer: userAns })}
            />
          )}

          {section === 'admin' && isAdmin && (
            <AdminView
              user={user}
              isAdmin={isAdmin}
              lang={lang}
              initialTab={adminTab}
              tests={allTests}
              cloudTests={cloudTests}
              cloudQuestions={cloudQuestions}
              cloudTerms={cloudTerms}
              totalQuestions={allQuestions.length}
              totalTerms={allGlossaryTerms.length}
              onDataUpdated={refreshCloudCatalog}
            />
          )}
        </main>
      </div>

      {/* Global Modals & Drawers */}
      <ReferenceSheetModal
        open={referenceOpen}
        onClose={() => setReferenceOpen(false)}
        lang={lang}
      />

      <AiTutorDrawer
        question={tutorTarget?.question || null}
        userAnswer={tutorTarget?.userAnswer}
        lang={lang}
        onClose={() => setTutorTarget(null)}
      />
    </div>
  );
}
