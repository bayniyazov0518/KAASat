import React, { useMemo } from 'react';
import {
  ArrowRight,
  CalendarCheck,
  BookOpen,
  Calculator,
  ClipboardCheck,
  Target,
  AlertCircle,
  BookMarked,
  Award,
  TrendingUp,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import {
  AppSection,
  ErrorLogEntry,
  GlossaryTerm,
  LangCode,
  MockAttempt,
  SatDomain,
} from '../types/sat';
import { TRANSLATIONS } from '../lib/i18n';
import { nextDay, StudyPlan } from '../lib/studyPlan';
import { KaaSatWordmark } from '../components/MathKaaBrand';

interface DashboardViewProps {
  lang: LangCode;
  theme: 'light' | 'dark';
  targetScore: number;
  plan: StudyPlan;
  attempts: MockAttempt[];
  errors: ErrorLogEntry[];
  glossaryTerms: GlossaryTerm[];
  onNavigate: (section: AppSection) => void;
  onViewAttempt: (attempt: MockAttempt) => void;
}

const DOMAINS: SatDomain[] = ['algebra', 'advanced_math', 'problem_solving', 'geometry_trig'];

export const DashboardView: React.FC<DashboardViewProps> = ({
  lang,
  theme,
  targetScore,
  plan,
  attempts,
  errors,
  glossaryTerms,
  onNavigate,
  onViewAttempt,
}) => {
  const t = TRANSLATIONS[lang];
  const latestScore = attempts[0]?.scaledScore ?? null;
  const activeErrorsCount = errors.filter((e) => !e.mastered).length;
  const planNext = nextDay(plan);
  const isDark = theme === 'dark';

  const domainStats = useMemo(() => {
    const totals: Record<SatDomain, { correct: number; total: number }> = {
      algebra: { correct: 0, total: 0 },
      advanced_math: { correct: 0, total: 0 },
      problem_solving: { correct: 0, total: 0 },
      geometry_trig: { correct: 0, total: 0 },
    };
    for (const att of attempts) {
      for (const dom of DOMAINS) {
        const d = att.domainBreakdown?.[dom];
        if (d) {
          totals[dom].correct += d.correct;
          totals[dom].total += d.total;
        }
      }
    }
    return totals;
  }, [attempts]);

  const chartData = useMemo(() => {
    return [...attempts]
      .reverse()
      .map((a, idx) => ({
        name: `Mock ${idx + 1}`,
        score: a.scaledScore,
      }));
  }, [attempts]);

  const domainBarColors: Record<SatDomain, string> = {
    algebra: 'bg-[#2563EB]',
    advanced_math: 'bg-[#4F46E5]',
    problem_solving: 'bg-[#0D9488]',
    geometry_trig: 'bg-[#D97706]',
  };

  return (
    <div className="space-y-7">
      {/* MathKAA Hero Banner (`mk-hero-surface`) */}
      <section className="mk-hero-surface border border-[var(--border-color)] rounded-[20px] p-6 md:p-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div className="space-y-2.5 max-w-2xl">
          <div className="text-xs font-bold uppercase tracking-[0.08em] text-[var(--mk-blue)] dark:text-blue-400">
            MathKAA · Digital SAT Math
          </div>
          <h1 className="text-2xl md:text-[32px] font-extrabold text-[var(--text-heading)] tracking-[-0.03em] leading-tight [text-wrap:balance]">
            <KaaSatWordmark /> — Digital SAT Math
          </h1>
          <p className="text-sm md:text-[15px] text-[var(--text-secondary)] leading-relaxed">
            {t.dashboard.subheading}
          </p>
        </div>

        {/* MathKAA Signature 3-Color Action Row (Blue / Teal / Amber) */}
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('mock')}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold rounded-[12px] mk-btn-primary transition-all whitespace-nowrap"
          >
            <span>{t.dashboard.startMockCta}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate('desmos')}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-bold rounded-[12px] mk-btn-teal transition-all whitespace-nowrap"
          >
            <Calculator className="w-4 h-4" />
            <span>{t.nav.desmos}</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('practice')}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-bold rounded-[12px] mk-btn-amber transition-all whitespace-nowrap"
          >
            <span>{t.dashboard.practiceCta}</span>
          </button>
        </div>
      </section>

      <button
        type="button"
        onClick={() => onNavigate('plan')}
        className="w-full mk-card rounded-[16px] p-5 flex items-center gap-4 text-left hover:border-[var(--mk-blue)] transition-colors"
      >
        <span className="w-11 h-11 rounded-[12px] bg-[var(--mk-blue-soft)] text-[var(--mk-blue)] dark:text-blue-400 flex items-center justify-center shrink-0">
          <CalendarCheck className="w-5 h-5" />
        </span>
        <span className="flex-1 min-w-0">
          <span className="block text-[15px] font-bold text-[var(--text-heading)]">{t.plan.title}</span>
          <span className="block text-sm text-[var(--text-secondary)] mt-0.5">
            {plan.weeks.length === 0
              ? t.plan.cardNew
              : planNext
                ? `${t.plan.cardNext} ${t.plan.week(planNext.week + 1)}, ${t.plan.day(planNext.day + 1)}`
                : t.plan.cardDone}
          </span>
        </span>
        <ArrowRight className="w-4 h-4 shrink-0 text-[var(--text-muted)]" />
      </button>

      {/* MathKAA 4-Column Stats Grid (`mk-stats-grid`) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="mk-card rounded-[16px] p-5 flex items-start justify-between gap-3">
          <div>
            <div className="text-xs font-semibold text-[var(--text-muted)]">
              {t.dashboard.latestScore}
            </div>
            <div className="font-mono-num text-3xl font-extrabold text-[var(--mk-blue)] dark:text-blue-400 mt-2">
              {latestScore !== null ? latestScore : '—'}
            </div>
            <div className="text-xs text-[var(--text-muted)] mt-1 font-mono-num">
              {t.dashboard.targetScore}: {targetScore} / 800
            </div>
          </div>
          <div className="w-11 h-11 rounded-[12px] bg-[var(--mk-blue-soft)] text-[var(--mk-blue)] dark:text-blue-400 flex items-center justify-center shrink-0">
            <Award className="w-5 h-5" />
          </div>
        </div>

        <div className="mk-card rounded-[16px] p-5 flex items-start justify-between gap-3">
          <div>
            <div className="text-xs font-semibold text-[var(--text-muted)]">
              {t.dashboard.mockTaken}
            </div>
            <div className="font-mono-num text-3xl font-extrabold text-[var(--text-heading)] mt-2">
              {attempts.length}
            </div>
            <div className="text-xs text-[var(--text-muted)] mt-1">Digital SAT</div>
          </div>
          <div className="w-11 h-11 rounded-[12px] bg-[var(--mk-indigo-soft)] text-[var(--mk-indigo)] dark:text-indigo-400 flex items-center justify-center shrink-0">
            <TrendingUp className="w-5 h-5" />
          </div>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('errors')}
          className="mk-card rounded-[16px] p-5 flex items-start justify-between gap-3 text-left hover:border-[var(--mk-amber)] transition-colors"
        >
          <div>
            <div className="text-xs font-semibold text-[var(--text-muted)]">
              {t.dashboard.activeErrors}
            </div>
            <div className="font-mono-num text-3xl font-extrabold text-[var(--mk-amber-ink)] dark:text-amber-400 mt-2">
              {activeErrorsCount}
            </div>
            <div className="text-xs text-[var(--mk-blue)] dark:text-blue-400 mt-1 font-semibold">
              {t.nav.errors} →
            </div>
          </div>
          <div className="w-11 h-11 rounded-[12px] bg-[var(--mk-amber-soft)] text-[var(--mk-amber-ink)] dark:text-amber-400 flex items-center justify-center shrink-0">
            <AlertCircle className="w-5 h-5" />
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('glossary')}
          className="mk-card rounded-[16px] p-5 flex items-start justify-between gap-3 text-left hover:border-[var(--mk-teal)] transition-colors"
        >
          <div>
            <div className="text-xs font-semibold text-[var(--text-muted)]">
              {t.dashboard.glossaryCount}
            </div>
            <div className="font-mono-num text-3xl font-extrabold text-[var(--text-heading)] mt-2">
              {glossaryTerms.length}
            </div>
            <div className="text-xs text-[var(--mk-teal)] dark:text-teal-400 mt-1 font-semibold">
              EN · KAA · UZ · RU →
            </div>
          </div>
          <div className="w-11 h-11 rounded-[12px] bg-[var(--mk-teal-soft)] text-[var(--mk-teal)] dark:text-teal-400 flex items-center justify-center shrink-0">
            <BookMarked className="w-5 h-5" />
          </div>
        </button>
      </div>

      {/* Analytics Split Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Score Progression Chart */}
        <div className="lg:col-span-7 mk-card rounded-[16px] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[var(--text-heading)]">
              {t.dashboard.scoreHistory}
            </h2>
            <span className="text-xs text-[var(--text-muted)] font-mono-num">200 – 800</span>
          </div>

          {chartData.length === 0 ? (
            <div className="h-56 flex flex-col items-center justify-center text-center px-4 space-y-2 bg-[var(--bg-subtle)]/70 rounded-[14px] border border-dashed border-[var(--border-strong)]">
              <div className="text-sm font-bold text-[var(--text-heading)]">
                {t.dashboard.noMocksYet}
              </div>
              <p className="text-xs text-[var(--text-muted)] max-w-sm">
                {t.dashboard.noMocksHint}
              </p>
            </div>
          ) : (
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke={isDark ? '#263653' : '#dce6f3'}
                  />
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 12, fill: isDark ? '#94a3b8' : '#64748b' }}
                  />
                  <YAxis
                    domain={[200, 800]}
                    tick={{ fontSize: 12, fill: isDark ? '#94a3b8' : '#64748b' }}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: isDark ? '#131e33' : '#ffffff',
                      borderColor: isDark ? '#374b70' : '#dce6f3',
                      borderRadius: '10px',
                      color: isDark ? '#f8fafc' : '#0f172a',
                      fontSize: '12px',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="score"
                    stroke={isDark ? '#60a5fa' : '#2563eb'}
                    strokeWidth={2.5}
                    fill={isDark ? 'rgba(96, 165, 250, 0.22)' : 'rgba(37, 99, 235, 0.14)'}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* 4 SAT Math Domains Mastery */}
        <div className="lg:col-span-5 mk-card rounded-[16px] p-6 flex flex-col justify-between space-y-5">
          <div className="space-y-4">
            <h2 className="text-base font-bold text-[var(--text-heading)]">
              {t.dashboard.domainMastery}
            </h2>
            <div className="space-y-4">
              {DOMAINS.map((dom) => {
                const st = domainStats[dom];
                const pct = st.total > 0 ? Math.round((st.correct / st.total) * 100) : 0;
                return (
                  <div key={dom} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[var(--text-secondary)]">
                        {t.domains[dom]}
                      </span>
                      <span className="font-mono-num text-[var(--text-muted)]">
                        {st.total > 0 ? `${st.correct}/${st.total} (${pct}%)` : '—'}
                      </span>
                    </div>
                    <div className="h-2 bg-[var(--bg-subtle)] rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${domainBarColors[dom]}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-[var(--bg-ice)]/65 dark:bg-[var(--bg-ice)] border border-[var(--border-color)] rounded-[14px] p-4 space-y-1">
            <div className="text-xs font-bold text-[var(--text-heading)] flex items-center gap-1.5">
              <Target className="w-3.5 h-3.5 text-[var(--mk-blue)] dark:text-blue-400" />
              <span>{t.dashboard.studyTipTitle}</span>
            </div>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              {t.dashboard.studyTipBody}
            </p>
          </div>
        </div>
      </div>

      {/* MathKAA Module Tile Cards (`mk-tile-card`) */}
      <div className="space-y-3">
        <h2 className="text-base font-bold text-[var(--text-heading)]">
          {t.dashboard.quickLaunch}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              id: 'mock' as AppSection,
              title: t.nav.mock,
              desc: t.shell.navSubs.mock,
              icon: ClipboardCheck,
              tileBg: 'bg-[var(--mk-blue-soft)] text-[var(--mk-blue)] dark:text-blue-400',
              hoverBorder: 'hover:border-[var(--mk-blue)]',
            },
            {
              id: 'desmos' as AppSection,
              title: t.nav.desmos,
              desc: t.shell.navSubs.desmos,
              icon: Calculator,
              tileBg: 'bg-[var(--mk-teal-soft)] text-[var(--mk-teal)] dark:text-teal-400',
              hoverBorder: 'hover:border-[var(--mk-teal)]',
            },
            {
              id: 'glossary' as AppSection,
              title: t.nav.glossary,
              desc: t.shell.navSubs.glossary,
              icon: BookMarked,
              tileBg: 'bg-[var(--mk-indigo-soft)] text-[var(--mk-indigo)] dark:text-indigo-400',
              hoverBorder: 'hover:border-[var(--mk-indigo)]',
            },
            {
              id: 'errors' as AppSection,
              title: t.nav.errors,
              desc: t.shell.navSubs.errors,
              icon: AlertCircle,
              tileBg: 'bg-[var(--mk-amber-soft)] text-[var(--mk-amber-ink)] dark:text-amber-400',
              hoverBorder: 'hover:border-[var(--mk-amber)]',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`mk-card rounded-[16px] p-5 text-left ${item.hoverBorder} hover:-translate-y-0.5 transition-all space-y-3`}
              >
                <div
                  className={`w-[48px] h-[48px] rounded-[13px] flex items-center justify-center ${item.tileBg}`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-[15px] font-bold text-[var(--text-heading)]">
                    {item.title}
                  </div>
                  <div className="text-xs text-[var(--text-muted)] mt-0.5">{item.desc}</div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Recent Mock Attempts Table */}
      {attempts.length > 0 && (
        <div className="mk-card rounded-[16px] overflow-hidden">
          <div className="px-6 py-4 border-b border-[var(--border-color)] flex items-center justify-between">
            <h2 className="text-base font-bold text-[var(--text-heading)]">
              {t.dashboard.recentAttempts}
            </h2>
            <BookOpen className="w-4 h-4 text-[var(--text-muted)]" />
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-[var(--bg-subtle)] text-xs text-[var(--text-muted)] border-b border-[var(--border-color)]">
                <tr>
                  <th className="text-left px-6 py-3 font-semibold">Exam</th>
                  <th className="text-left px-4 py-3 font-semibold">Module 1</th>
                  <th className="text-left px-4 py-3 font-semibold">Module 2</th>
                  <th className="text-right px-4 py-3 font-semibold">Score</th>
                  <th className="text-right px-6 py-3 font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-color)]">
                {attempts.slice(0, 8).map((att) => (
                  <tr
                    key={att.id}
                    className="hover:bg-[var(--bg-subtle)]/50 transition-colors"
                  >
                    <td className="px-6 py-3 font-semibold text-[var(--text-heading)]">
                      {att.testTitle}
                    </td>
                    <td className="px-4 py-3 font-mono-num text-[var(--text-secondary)]">
                      {att.module1Score}/{att.module1Total}
                    </td>
                    <td className="px-4 py-3 font-mono-num text-[var(--text-secondary)]">
                      {att.module2Score}/{att.module2Total} · {att.module2Track}
                    </td>
                    <td className="px-4 py-3 text-right font-mono-num font-bold text-[var(--mk-blue)] dark:text-blue-400">
                      {att.scaledScore}
                    </td>
                    <td className="px-6 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => onViewAttempt(att)}
                        className="text-xs font-bold text-[var(--mk-blue)] dark:text-blue-400 hover:underline"
                      >
                        {t.mock.viewReport}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
