import { LangCode, SatQuestion } from '../types/sat';

// Fixed at build time: a link must not be able to send questions to another server.
const PROXY = 'https://mathkaa-ai-proxy.bayniyazov0518.workers.dev';
const MAX_PROBLEM = 600;

interface TutorTexts {
  answer: string;
  errorFallback: string;
}

/** The checked answer goes along, so the AI explains it instead of guessing one. */
export function tutorProblem(question: SatQuestion): string {
  const letters = question.choices.map((choice, i) => `${String.fromCharCode(65 + i)}) ${choice}`);
  const answer = `Correct answer: ${question.correctAnswers[0]}`;
  const body = [question.promptEn, ...letters].join('\n');
  return `${body.slice(0, MAX_PROBLEM - answer.length - 1)}\n${answer}`;
}

const line = (v: unknown) => (typeof v === 'string' ? v.trim() : '');
const formula = (v: unknown) => {
  const tex = line(v).replace(/^\$+|\$+$/g, '').trim();
  return tex ? `$$${tex}$$` : '';
};

export function formatTutorReply(data: unknown, answerLabel: string): string {
  const reply = (typeof data === 'object' && data !== null ? data : {}) as Record<string, unknown>;
  const steps = (Array.isArray(reply.steps) ? reply.steps : []) as Record<string, unknown>[];
  const answer = formula(reply.finalAnswerLatex);
  return [
    line(reply.summary),
    ...steps.map((step, i) =>
      [`${i + 1}. ${line(step?.title)}`, line(step?.explanation), formula(step?.formulaLatex)].filter(Boolean).join('\n')
    ),
    answer && `${answerLabel}: ${answer}`,
  ]
    .filter(Boolean)
    .join('\n\n')
    // A formula on its own line already has space below it.
    .replace(/\$\$\n\n/g, '$$$$\n');
}

export async function askPlatformTutor(question: SatQuestion, lang: LangCode, t: TutorTexts): Promise<string> {
  let res: Response;
  try {
    res = await fetch(`${PROXY}/api/aqil/solve`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ problem: tutorProblem(question), mode: 'explain', gradeBand: '10-11', locale: lang }),
    });
  } catch {
    throw new Error(t.errorFallback);
  }
  const data = await res.json().catch(() => null);
  // The proxy words this message in the reader's language: per minute or per day.
  if (res.status === 429) throw new Error(line(data?.error) || t.errorFallback);
  const text = res.ok ? formatTutorReply(data, t.answer) : '';
  if (!text) throw new Error(t.errorFallback);
  return text;
}
