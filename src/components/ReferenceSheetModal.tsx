import React from 'react';
import { X } from 'lucide-react';
import { LangCode } from '../types/sat';
import { TRANSLATIONS } from '../lib/i18n';
import { MathText } from './MathText';

interface ReferenceSheetModalProps {
  open: boolean;
  onClose: () => void;
  lang: LangCode;
}

export const ReferenceSheetModal: React.FC<ReferenceSheetModalProps> = ({
  open,
  onClose,
  lang,
}) => {
  if (!open) return null;
  const t = TRANSLATIONS[lang].reference;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-[2px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={t.title}
    >
      <div className="bg-[var(--bg-surface)] text-[var(--text-main)] border border-[var(--border-color)] rounded-[18px] max-w-4xl w-full max-h-[88vh] flex flex-col overflow-hidden shadow-2xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--border-color)] bg-[var(--bg-subtle)]">
          <div>
            <h2 className="text-base font-extrabold text-[var(--text-heading)]">{t.title}</h2>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">{t.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-[10px] text-[var(--text-muted)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-heading)] transition-colors"
            aria-label={t.close}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-6">
          {/* Row 1: 2D Shapes & Triangles (white diagram pills for crisp ink contrast in both Light & Dark) */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <div className="border border-[var(--border-color)] bg-[var(--bg-subtle)]/40 rounded-[14px] p-4 flex flex-col items-center text-center">
              <div className="bg-white rounded-[10px] p-1.5 mb-2 border border-slate-200/70">
                <svg viewBox="0 0 110 75" className="w-24 h-16">
                  <circle cx="55" cy="37" r="28" fill="#F8FAFC" stroke="#0F172A" strokeWidth="1.6" />
                  <line x1="55" y1="37" x2="83" y2="37" stroke="#2563EB" strokeWidth="1.6" />
                  <text x="66" y="33" fontSize="11" fill="#2563EB" fontStyle="italic">r</text>
                </svg>
              </div>
              <div className="text-sm text-[var(--text-heading)] space-y-0.5">
                <div><MathText text="$A = \pi r^2$" /></div>
                <div><MathText text="$C = 2\pi r$" /></div>
              </div>
            </div>

            <div className="border border-[var(--border-color)] bg-[var(--bg-subtle)]/40 rounded-[14px] p-4 flex flex-col items-center text-center">
              <div className="bg-white rounded-[10px] p-1.5 mb-2 border border-slate-200/70">
                <svg viewBox="0 0 120 75" className="w-24 h-16">
                  <rect x="20" y="15" width="76" height="44" fill="#F8FAFC" stroke="#0F172A" strokeWidth="1.6" />
                  <text x="55" y="71" fontSize="11" fill="#0F172A" fontStyle="italic">l</text>
                  <text x="102" y="40" fontSize="11" fill="#0F172A" fontStyle="italic">w</text>
                </svg>
              </div>
              <div className="text-sm text-[var(--text-heading)]">
                <MathText text="$A = \ell w$" />
              </div>
            </div>

            <div className="border border-[var(--border-color)] bg-[var(--bg-subtle)]/40 rounded-[14px] p-4 flex flex-col items-center text-center">
              <div className="bg-white rounded-[10px] p-1.5 mb-2 border border-slate-200/70">
                <svg viewBox="0 0 120 75" className="w-24 h-16">
                  <polygon points="20,60 100,60 52,14" fill="#F8FAFC" stroke="#0F172A" strokeWidth="1.6" />
                  <line x1="52" y1="14" x2="52" y2="60" stroke="#2563EB" strokeWidth="1.2" strokeDasharray="3 2" />
                  <text x="56" y="42" fontSize="11" fill="#2563EB" fontStyle="italic">h</text>
                  <text x="56" y="72" fontSize="11" fill="#0F172A" fontStyle="italic">b</text>
                </svg>
              </div>
              <div className="text-sm text-[var(--text-heading)]">
                <MathText text="$A = \frac{1}{2}bh$" />
              </div>
            </div>

            <div className="border border-[var(--border-color)] bg-[var(--bg-subtle)]/40 rounded-[14px] p-4 flex flex-col items-center text-center">
              <div className="bg-white rounded-[10px] p-1.5 mb-2 border border-slate-200/70">
                <svg viewBox="0 0 120 75" className="w-24 h-16">
                  <polygon points="22,60 96,60 22,14" fill="#F8FAFC" stroke="#0F172A" strokeWidth="1.6" />
                  <rect x="22" y="51" width="9" height="9" fill="none" stroke="#0F172A" strokeWidth="1.2" />
                  <text x="11" y="42" fontSize="11" fill="#0F172A" fontStyle="italic">a</text>
                  <text x="56" y="72" fontSize="11" fill="#0F172A" fontStyle="italic">b</text>
                  <text x="64" y="34" fontSize="11" fill="#2563EB" fontStyle="italic">c</text>
                </svg>
              </div>
              <div className="text-sm text-[var(--text-heading)]">
                <MathText text="$c^2 = a^2 + b^2$" />
              </div>
            </div>

            <div className="border border-[var(--border-color)] bg-[var(--bg-subtle)]/40 rounded-[14px] p-4 flex flex-col items-center text-center">
              <div className="bg-white rounded-[10px] p-1.5 mb-2 border border-slate-200/70">
                <svg viewBox="0 0 130 80" className="w-28 h-16">
                  <polygon points="22,64 108,64 22,14" fill="#F8FAFC" stroke="#0F172A" strokeWidth="1.6" />
                  <rect x="22" y="56" width="8" height="8" fill="none" stroke="#0F172A" strokeWidth="1.2" />
                  <text x="26" y="32" fontSize="9" fill="#475569">60°</text>
                  <text x="78" y="60" fontSize="9" fill="#475569">30°</text>
                  <text x="8" y="44" fontSize="10" fill="#2563EB">x</text>
                  <text x="54" y="76" fontSize="10" fill="#2563EB">x√3</text>
                  <text x="68" y="35" fontSize="10" fill="#2563EB">2x</text>
                </svg>
              </div>
              <div className="text-xs text-[var(--text-secondary)]">Special Right Triangle (30°-60°-90°)</div>
            </div>

            <div className="border border-[var(--border-color)] bg-[var(--bg-subtle)]/40 rounded-[14px] p-4 flex flex-col items-center text-center">
              <div className="bg-white rounded-[10px] p-1.5 mb-2 border border-slate-200/70">
                <svg viewBox="0 0 120 80" className="w-24 h-16">
                  <polygon points="28,64 90,64 28,14" fill="#F8FAFC" stroke="#0F172A" strokeWidth="1.6" />
                  <rect x="28" y="56" width="8" height="8" fill="none" stroke="#0F172A" strokeWidth="1.2" />
                  <text x="32" y="32" fontSize="9" fill="#475569">45°</text>
                  <text x="65" y="60" fontSize="9" fill="#475569">45°</text>
                  <text x="16" y="44" fontSize="10" fill="#2563EB">s</text>
                  <text x="56" y="76" fontSize="10" fill="#2563EB">s</text>
                  <text x="64" y="35" fontSize="10" fill="#2563EB">s√2</text>
                </svg>
              </div>
              <div className="text-xs text-[var(--text-secondary)]">Special Right Triangle (45°-45°-90°)</div>
            </div>
          </div>

          {/* Row 2: 3D Solids Volumes */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            {[
              { label: 'Rectangular Prism', formula: '$V = \\ell wh$' },
              { label: 'Cylinder', formula: '$V = \\pi r^2 h$' },
              { label: 'Sphere', formula: '$V = \\frac{4}{3}\\pi r^3$' },
              { label: 'Cone', formula: '$V = \\frac{1}{3}\\pi r^2 h$' },
              { label: 'Pyramid', formula: '$V = \\frac{1}{3}\\ell wh$' },
            ].map((solid) => (
              <div
                key={solid.label}
                className="border border-[var(--border-color)] bg-[var(--bg-subtle)]/40 rounded-[12px] p-3 text-center"
              >
                <div className="text-xs font-semibold text-[var(--text-muted)] mb-1">
                  {solid.label}
                </div>
                <div className="text-sm text-[var(--text-heading)]">
                  <MathText text={solid.formula} />
                </div>
              </div>
            ))}
          </div>

          {/* Row 3: Official Circle & Triangle Facts */}
          <div className="bg-[var(--bg-subtle)] border border-[var(--border-color)] rounded-[12px] p-4 space-y-1.5">
            <div className="text-xs font-bold text-[var(--text-heading)]">{t.notesTitle}</div>
            <ul className="list-disc list-inside text-sm text-[var(--text-secondary)] space-y-1">
              {t.notes.map((note, idx) => (
                <li key={idx}>{note}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
