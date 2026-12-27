import React, { useMemo } from 'react';
import katex from 'katex';

interface MathTextProps {
  text: string;
  className?: string;
}

interface Token {
  type: 'text' | 'inline' | 'display';
  content: string;
}

export function tokenizeMath(input: string): Token[] {
  const tokens: Token[] = [];
  // `\$` inside a formula is a dollar sign, not its end.
  const regex = /\$\$([\s\S]+?)\$\$|\$((?:\\.|[^$\\\n])+?)\$/g;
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
