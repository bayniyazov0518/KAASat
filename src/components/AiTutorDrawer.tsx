import React, { useEffect, useState } from 'react';
import { Bot, Send, X, Loader2 } from 'lucide-react';
import { LangCode, SatQuestion } from '../types/sat';
import { TRANSLATIONS } from '../lib/i18n';
import { MathText } from './MathText';
import { IS_PLATFORM } from '../lib/platform';
import { askPlatformTutor } from '../lib/platformTutor';

interface Message {
  role: 'user' | 'assistant';
  text: string;
}

interface AiTutorDrawerProps {
  question: SatQuestion | null;
  userAnswer?: string;
  lang: LangCode;
  onClose: () => void;
}

export const AiTutorDrawer: React.FC<AiTutorDrawerProps> = ({
  question,
  userAnswer,
  lang,
  onClose,
}) => {
  const t = TRANSLATIONS[lang].tutor;
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [input, setInput] = useState('');

  useEffect(() => {
    if (!question) {
      setMessages([]);
      setErrorMsg(null);
      return;
    }

    let cancelled = false;
    async function fetchInitial() {
      setMessages([]);
      setErrorMsg(null);
      setLoading(true);
      try {
        if (IS_PLATFORM) {
          const text = await askPlatformTutor(question!, lang, t);
          if (!cancelled) setMessages([{ role: 'assistant', text }]);
          return;
        }
        const res = await fetch('/api/tutor/explain', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            lang,
            promptEn: question!.promptEn,
            choices: question!.choices,
            correctAnswers: question!.correctAnswers,
            userAnswer: userAnswer || '',
            domain: question!.domain,
            subtopic: question!.subtopic,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || t.errorFallback);
        }
        if (!cancelled) {
          setMessages([{ role: 'assistant', text: data.reply }]);
        }
      } catch (err: unknown) {
        if (!cancelled) {
          setErrorMsg(err instanceof Error ? err.message : t.errorFallback);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetchInitial();
    return () => {
      cancelled = true;
    };
  }, [question?.id, lang]);

  if (!question) return null;

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || loading) return;

    const nextHistory: Message[] = [...messages, { role: 'user', text: trimmed }];
    setMessages(nextHistory);
    setInput('');
    setLoading(true);
    setErrorMsg(null);

    try {
      const res = await fetch('/api/tutor/explain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lang,
          promptEn: question.promptEn,
          choices: question.choices,
          correctAnswers: question.correctAnswers,
          userAnswer: userAnswer || '',
          domain: question.domain,
          subtopic: question.subtopic,
          followUp: trimmed,
          history: nextHistory,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || t.errorFallback);
      }
      setMessages((prev) => [...prev, { role: 'assistant', text: data.reply }]);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : t.errorFallback);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-[2px] flex justify-end">
      <div className="w-full max-w-xl bg-[var(--bg-surface)] text-[var(--text-main)] h-full border-l border-[var(--border-color)] flex flex-col shadow-2xl">
        <div className="px-5 py-4 border-b border-[var(--border-color)] flex items-center justify-between bg-[var(--bg-subtle)]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-[11px] mk-btn-primary flex items-center justify-center shrink-0">
              <Bot className="w-4 h-4 text-white" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-[var(--text-heading)]">{t.title}</h3>
              <p className="text-xs text-[var(--text-muted)]">{t.subtitle}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-[10px] text-[var(--text-muted)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-heading)]"
            aria-label={t.close}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Question Summary Strip */}
        <div className="px-5 py-3 bg-[var(--bg-subtle)]/55 border-b border-[var(--border-color)] text-xs text-[var(--text-secondary)] max-h-32 overflow-y-auto">
          <div className="text-[var(--text-muted)] mb-1">
            {question.subtopic} · Answer:{' '}
            <span className="font-mono-num font-bold text-[var(--text-heading)]">
              {question.correctAnswers[0]}
            </span>
          </div>
          <MathText text={question.promptEn} className="leading-relaxed" />
        </div>

        {/* Conversation */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`rounded-[14px] px-4 py-3 text-sm leading-relaxed ${
                msg.role === 'user'
                  ? 'mk-btn-primary ml-10'
                  : 'bg-[var(--bg-subtle)] border border-[var(--border-color)] text-[var(--text-main)] mr-4'
              }`}
            >
              <MathText text={msg.text} />
            </div>
          ))}

          {loading && (
            <div className="flex items-center gap-2 text-sm text-[var(--text-muted)] bg-[var(--bg-subtle)] border border-[var(--border-color)] rounded-[14px] px-4 py-3">
              <Loader2 className="w-4 h-4 animate-spin text-[var(--mk-blue)] dark:text-blue-400" />
              <span>{t.thinking}</span>
            </div>
          )}

          {errorMsg && (
            <div className="rounded-[12px] px-4 py-3 text-sm bg-red-50 dark:bg-red-950/45 border border-red-200 dark:border-red-700 text-red-700 dark:text-red-300">
              {errorMsg}
            </div>
          )}
        </div>

        {IS_PLATFORM ? (
          <p className="px-5 py-3 border-t border-[var(--border-color)] text-xs text-[var(--text-muted)]">{t.check}</p>
        ) : (
        <form
          onSubmit={handleSend}
          className="p-4 border-t border-[var(--border-color)] bg-[var(--bg-surface)] flex items-center gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t.followUpPlaceholder}
            disabled={loading}
            className="flex-1 px-3.5 py-2.5 text-sm bg-[var(--bg-subtle)] border border-[var(--border-color)] text-[var(--text-main)] placeholder:text-[var(--text-muted)] rounded-[11px] focus:outline-none focus:bg-[var(--bg-surface)] focus:border-[var(--mk-blue)]"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-bold rounded-[11px] mk-btn-primary disabled:opacity-50 transition-all shrink-0"
          >
            <Send className="w-4 h-4" />
            <span>{t.send}</span>
          </button>
        </form>
        )}
      </div>
    </div>
  );
};
