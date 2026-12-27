import React, { useMemo } from 'react';
import katex from 'katex';
import { SatQuestion } from '../types/sat';

interface MathTextProps {
  text: string;
  className?: string;
}

interface Token {
  type: 'text' | 'inline' | 'display';
  content: string;
}

function tokenizeMath(input: string): Token[] {
  const tokens: Token[] = [];
  const regex = /\$\$([\s\S]+?)\$\$|\$([^$\n]+?)\$/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(input)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({ type: 'text', content: input.slice(lastIndex, match.index) });
    }
    if (match[1] !== undefined) {
      tokens.push({ type: 'display', content: match[1] });
    } else if (match[2] !== undefined) {
      tokens.push({ type: 'inline', content: match[2] });
    }
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < input.length) {
    tokens.push({ type: 'text', content: input.slice(lastIndex) });
  }
  return tokens;
}

export const MathText: React.FC<MathTextProps> = ({ text, className = '' }) => {
  const rendered = useMemo(() => {
    const tokens = tokenizeMath(text || '');
    return tokens.map((token, idx) => {
      if (token.type === 'text') {
        const lines = token.content.split('\n');
        return (
          <React.Fragment key={idx}>
            {lines.map((line, li) => (
              <React.Fragment key={li}>
                {line}
                {li < lines.length - 1 && <br />}
              </React.Fragment>
            ))}
          </React.Fragment>
        );
      }

      try {
        const html = katex.renderToString(token.content.trim(), {
          displayMode: token.type === 'display',
          throwOnError: false,
          strict: false,
        });
        if (token.type === 'display') {
          return (
            <span
              key={idx}
              className="block my-2 overflow-x-auto"
              dangerouslySetInnerHTML={{ __html: html }}
            />
          );
        }
        return <span key={idx} dangerouslySetInnerHTML={{ __html: html }} />;
      } catch {
        return (
          <code key={idx} className="font-mono text-sm">
            {token.content}
          </code>
        );
      }
    });
  }, [text]);

  return <span className={className}>{rendered}</span>;
};

export const QuestionDiagram: React.FC<{ diagram?: SatQuestion['svgDiagram'] }> = ({ diagram }) => {
  if (!diagram) return null;

  switch (diagram) {
    case 'right_triangle':
      return (
        <div className="my-4 flex justify-center">
          <svg viewBox="0 0 260 165" className="w-60 h-40 text-slate-900" aria-label="Right triangle ABC">
            <polygon points="40,135 215,135 40,30" fill="#F8FAFC" stroke="#0F172A" strokeWidth="2" />
            <rect x="40" y="121" width="14" height="14" fill="none" stroke="#0F172A" strokeWidth="1.5" />
            <text x="26" y="142" fontSize="13" fontWeight="600" fill="#0F172A">B</text>
            <text x="26" y="28" fontSize="13" fontWeight="600" fill="#0F172A">A</text>
            <text x="220" y="142" fontSize="13" fontWeight="600" fill="#0F172A">C</text>
            <text x="115" y="154" fontSize="12" fill="#334155">adjacent</text>
            <text x="128" y="72" fontSize="12" fill="#334155">hypotenuse</text>
          </svg>
        </div>
      );
    case 'circle_arc':
      return (
        <div className="my-4 flex justify-center">
          <svg viewBox="0 0 220 170" className="w-52 h-40" aria-label="Circle with central angle">
            <circle cx="110" cy="85" r="64" fill="#F8FAFC" stroke="#0F172A" strokeWidth="2" />
            <line x1="110" y1="85" x2="174" y2="85" stroke="#0F172A" strokeWidth="1.8" />
            <line x1="110" y1="85" x2="142" y2="30" stroke="#0F172A" strokeWidth="1.8" />
            <path d="M 132 85 A 22 22 0 0 0 121 66" fill="none" stroke="#1D4ED8" strokeWidth="2" />
            <circle cx="110" cy="85" r="3" fill="#0F172A" />
            <text x="95" y="92" fontSize="12" fontWeight="600" fill="#0F172A">O</text>
            <text x="179" y="89" fontSize="12" fontWeight="600" fill="#0F172A">A</text>
            <text x="145" y="25" fontSize="12" fontWeight="600" fill="#0F172A">B</text>
            <text x="135" y="75" fontSize="11" fill="#1D4ED8">θ</text>
          </svg>
        </div>
      );
    case 'parallel_lines':
      return (
        <div className="my-4 flex justify-center">
          <svg viewBox="0 0 260 150" className="w-60 h-36" aria-label="Parallel lines cut by transversal">
            <line x1="25" y1="45" x2="235" y2="45" stroke="#0F172A" strokeWidth="2" />
            <line x1="25" y1="105" x2="235" y2="105" stroke="#0F172A" strokeWidth="2" />
            <line x1="75" y1="15" x2="185" y2="135" stroke="#1D4ED8" strokeWidth="2" />
            <text x="239" y="49" fontSize="12" fontStyle="italic" fill="#0F172A">m</text>
            <text x="239" y="109" fontSize="12" fontStyle="italic" fill="#0F172A">n</text>
            <text x="114" y="40" fontSize="11" fill="#1D4ED8">x°</text>
            <text x="169" y="100" fontSize="11" fill="#1D4ED8">y°</text>
          </svg>
        </div>
      );
    case 'parabola_vertex':
      return (
        <div className="my-4 flex justify-center">
          <svg viewBox="0 0 240 165" className="w-56 h-40" aria-label="Parabola in xy-plane">
            <line x1="20" y1="125" x2="220" y2="125" stroke="#94A3B8" strokeWidth="1.5" />
            <line x1="80" y1="15" x2="80" y2="155" stroke="#94A3B8" strokeWidth="1.5" />
            <path d="M 65 25 Q 130 175 195 25" fill="none" stroke="#1D4ED8" strokeWidth="2.2" />
            <circle cx="130" cy="100" r="3.5" fill="#DC2626" />
            <text x="136" y="105" fontSize="11" fill="#DC2626">vertex (h, k)</text>
            <text x="214" y="118" fontSize="11" fill="#475569">x</text>
            <text x="86" y="24" fontSize="11" fill="#475569">y</text>
          </svg>
        </div>
      );
    case 'scatter_linear':
      return (
        <div className="my-4 flex justify-center">
          <svg viewBox="0 0 240 160" className="w-56 h-36" aria-label="Scatterplot with line of best fit">
            <line x1="35" y1="130" x2="220" y2="130" stroke="#475569" strokeWidth="1.5" />
            <line x1="35" y1="20" x2="35" y2="130" stroke="#475569" strokeWidth="1.5" />
            <line x1="42" y1="118" x2="210" y2="34" stroke="#1D4ED8" strokeWidth="2" strokeDasharray="4 3" />
            {[
              [55, 114],
              [78, 96],
              [102, 92],
              [124, 72],
              [152, 65],
              [175, 48],
              [198, 41],
            ].map(([cx, cy], i) => (
              <circle key={i} cx={cx} cy={cy} r="3.5" fill="#0F172A" />
            ))}
            <text x="212" y="144" fontSize="11" fill="#475569">x</text>
            <text x="22" y="26" fontSize="11" fill="#475569">y</text>
          </svg>
        </div>
      );
    case 'cylinder_cone':
      return (
        <div className="my-4 flex justify-center">
          <svg viewBox="0 0 220 165" className="w-52 h-40" aria-label="Right circular cylinder">
            <ellipse cx="110" cy="36" rx="50" ry="15" fill="#F8FAFC" stroke="#0F172A" strokeWidth="2" />
            <line x1="60" y1="36" x2="60" y2="128" stroke="#0F172A" strokeWidth="2" />
            <line x1="160" y1="36" x2="160" y2="128" stroke="#0F172A" strokeWidth="2" />
            <path d="M 60 128 A 50 15 0 0 0 160 128" fill="none" stroke="#0F172A" strokeWidth="2" />
            <path d="M 60 128 A 50 15 0 0 1 160 128" fill="none" stroke="#94A3B8" strokeWidth="1.5" strokeDasharray="4 3" />
            <line x1="110" y1="36" x2="160" y2="36" stroke="#1D4ED8" strokeWidth="1.5" />
            <text x="130" y="31" fontSize="11" fill="#1D4ED8">r</text>
            <text x="168" y="85" fontSize="12" fill="#0F172A">h</text>
          </svg>
        </div>
      );
    default:
      return null;
  }
};
