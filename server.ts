import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

function getAiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured on the server.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

const LANG_NAMES: Record<string, string> = {
  kaa: 'Karakalpak (Qaraqalpaq tili, Latin script — clear, natural academic Karakalpak)',
  uz: 'Uzbek (Oʻzbek tili, Latin script — clear academic Uzbek)',
  ru: 'Russian (Русский язык — clear academic Russian)',
};

const app = express();
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.post('/api/tutor/explain', async (req, res) => {
  try {
    const {
      lang = 'kaa',
      promptEn,
      choices,
      correctAnswers,
      userAnswer,
      domain,
      subtopic,
      followUp,
      history,
    } = req.body ?? {};

    if (!promptEn || typeof promptEn !== 'string' || promptEn.length > 4500) {
      res.status(400).json({ error: 'Invalid or missing question prompt.' });
      return;
    }

    const langLabel = LANG_NAMES[lang] || LANG_NAMES.kaa;
    const ai = getAiClient();

    const systemInstruction = `You are KAASat AI Math Tutor, an expert Digital SAT Mathematics instructor for students from Karakalpakstan and Central Asia.
Respond ONLY in ${langLabel}. Keep English SAT math terms in parentheses when helpful so the student learns official SAT vocabulary.
Formatting rules:
- Use LaTeX math wrapped in $...$ for inline formulas and $$...$$ for display equations.
- Structure initial explanations clearly with short numbered steps:
  1. Problem goal & key SAT term(s)
  2. Step-by-step algebraic solution
  3. Desmos Graphing Calculator shortcut (exact expression to type in Desmos)
  4. Common trap to avoid
- Be concise, warm, encouraging, and mathematically 100% accurate. Never invent wrong answers.`;

    const choicesText =
      Array.isArray(choices) && choices.length > 0
        ? `Answer choices:\n${choices.map((c: string, i: number) => `${String.fromCharCode(65 + i)}) ${c}`).join('\n')}`
        : 'Type: Student-Produced Response (Grid-in)';

    const baseContext = [
      `SAT Math Domain: ${domain || 'Math'} (${subtopic || ''})`,
      `Question (English):\n${promptEn}`,
      choicesText,
      `Correct answer(s): ${Array.isArray(correctAnswers) ? correctAnswers.join(' or ') : String(correctAnswers || '')}`,
      userAnswer ? `Student's selected/typed answer: ${userAnswer}` : 'Student has not answered yet or asked for explanation.',
    ].join('\n\n');

    let userPrompt = baseContext;
    if (followUp && typeof followUp === 'string' && followUp.trim()) {
      const priorText = Array.isArray(history)
        ? history
            .slice(-6)
            .map((m: { role?: string; text?: string }) => `${m.role === 'user' ? 'Student' : 'Tutor'}: ${m.text || ''}`)
            .join('\n')
        : '';
      userPrompt = `${baseContext}\n\nPrevious conversation:\n${priorText}\n\nStudent's follow-up question: ${followUp.trim()}`;
    } else {
      userPrompt = `${baseContext}\n\nPlease explain this SAT Math question step by step, including a Desmos calculator method, in ${langLabel}.`;
    }

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: userPrompt,
      system_instruction: systemInstruction,
      generation_config: {
        thinking_level: 'medium',
      },
      store: false,
    });

    const text = interaction.output_text?.trim();
    if (!text) {
      res.status(502).json({ error: 'The AI tutor returned an empty response. Please try again.' });
      return;
    }

    res.json({ reply: text });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to reach AI Tutor service.';
    console.error('[KAASat /api/tutor/explain]', message);
    res.status(500).json({ error: message });
  }
});

async function startServer() {
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`KAASat server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
