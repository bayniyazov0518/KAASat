import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { QuestionFigure } from '../components/QuestionFigure';
import { SEED_QUESTIONS } from '../data/seedQuestions';
import { Figure } from '../types/sat';

/** A figure as a standalone picture: `width` and `height` let a page draw it outside this app. */
function figureSvg(figure: Figure) {
  const markup = renderToStaticMarkup(createElement(QuestionFigure, { figure }));
  const svg = /<svg[\s\S]*<\/svg>/.exec(markup)![0].replace(/ class="[^"]*"/, '');
  return {
    alt: /aria-label="([^"]*)"/.exec(svg)![1],
    svg: svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="260" height="170" font-family="Arial, sans-serif" '),
  };
}

/** The question bank as data. MathKAA reads it to give KAASat questions as tasks in KAAKlass. */
export const questionExport = () => ({
  version: 1,
  questions: SEED_QUESTIONS.map((q) => ({
    id: q.id,
    test: q.testId,
    module: q.module,
    domain: q.domain,
    difficulty: q.difficulty,
    subtopic: q.subtopic,
    prompt: q.promptEn,
    choices: q.choices,
    answers: q.correctAnswers,
    explanation: { kaa: q.explanationKaa, uz: q.explanationUz, ru: q.explanationRu },
    ...(q.figure ? { figure: figureSvg(q.figure) } : {}),
  })),
});
