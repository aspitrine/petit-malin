import type { Visual } from '@/shared/visual/visual';

import type { Exercise } from './types';

/** What would give away the answer of the current question if a help example showed it. */
export interface Spoiler {
  readonly answer: string;
  /** The question's sentence with its blank filled in, when it has one. */
  readonly completed?: string;
  /** Words and numbers of the question: an example with them and the answer is the question solved. */
  readonly context: readonly string[];
}

const BLANK = /_{2,}|…/;

const textOf = (visual: Visual): string | null => (visual.kind === 'text' ? visual.text : null);

/** Lower case, accents and punctuation kept apart so that "à" and "a" stay different words. */
const words = (value: string): string[] =>
  value
    .toLocaleLowerCase('fr')
    .replace(/[’']/g, '’ ')
    .split(/[^\p{L}\p{N},’-]+/u)
    .map((word) => word.replace(/^,+|,+$/g, ''))
    .filter((word) => word.length > 0);

/** The answer of a question, in words or digits; null when it is a path, a drawing… */
export function spoilerOf(exercise: Exercise): Spoiler | null {
  switch (exercise.kind) {
    case 'choice': {
      const correct = exercise.options.find((option) => option.id === exercise.correctOptionId);
      const answer = correct ? textOf(correct.display) : null;
      if (answer === null) return null;
      const texts = [...exercise.prompt.flatMap((visual) => textOf(visual) ?? []), exercise.caption ?? ''];
      const caption = texts.find((value) => BLANK.test(value));
      return {
        answer,
        ...(caption === undefined ? {} : { completed: caption.replace(BLANK, answer) }),
        context: texts.flatMap((value) => words(value.replace(BLANK, ' '))),
      };
    }
    case 'spelling':
      return { answer: exercise.word, context: [] };
    case 'order':
      return { answer: exercise.solution.join(' '), context: [] };
    case 'path':
    case 'events':
    case 'grid':
    case 'parking':
    case 'dance':
    case 'factory':
    case 'bridge':
    case 'debug':
    case 'code':
    case 'train':
    case 'treasure':
    case 'sort':
    case 'memory':
      return null;
  }
}

const containsSequence = (haystack: readonly string[], needle: readonly string[]): boolean =>
  needle.length > 0 && haystack.some((_, start) => needle.every((word, offset) => haystack[start + offset] === word));

const isNumber = (word: string): boolean => /^\d/.test(word);

/** Words found in any sentence: sharing them with the question means nothing. */
const COMMON = new Set([
  'les',
  'des',
  'une',
  'est',
  'son',
  'ses',
  'ces',
  'sont',
  'ont',
  'pas',
  'qui',
  'que',
  'dans',
  'pour',
  'avec',
  'sur',
  'elle',
  'ils',
  'nous',
  'vous',
  'leur',
  'mon',
  'ton',
  'mes',
  'tes',
  'aux',
  'par',
  'car',
]);

/** Whether a help example shows the answer of the current question. */
export function spoils(example: string, spoiler: Spoiler): boolean {
  const line = words(example);
  if (spoiler.completed !== undefined && containsSequence(line, words(spoiler.completed))) return true;
  const answer = words(spoiler.answer);
  if (!containsSequence(line, answer)) return false;
  if (answer.every(isNumber)) {
    const numbers = spoiler.context.filter(isNumber);
    return numbers.length > 0 && numbers.every((number) => line.includes(number));
  }
  // Short answers ("a", "ont", "ses") appear in every lesson: they give the answer away only next to the question's words.
  return (
    spoiler.answer.length >= 5 ||
    spoiler.context.some(
      (word) =>
        word.length >= 3 && !COMMON.has(word) && !isNumber(word) && !answer.includes(word) && line.includes(word),
    )
  );
}
