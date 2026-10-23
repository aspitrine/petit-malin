import type { ExerciseGenerator } from '@/features/catalog/domain/types';
import { buildOptions, textOption } from '@/features/exercises/domain/choice';
import type { ChoiceExercise, Difficulty } from '@/features/exercises/domain/types';
import {
  buildSentence,
  sentenceText,
  WORD_CLASSES,
  type SentenceOptions,
  type Token,
  type WordClass,
} from '@/features/grammar/domain/sentence';
import { pick, shuffle, type RandomSource } from '@/shared/lib/random';
import { text } from '@/shared/visual/visual';

interface WordClassLevel extends SentenceOptions {
  /** Classes offered as answers (and asked about). */
  readonly classes: readonly WordClass[];
}

export const WORD_CLASS_LEVELS: Record<Difficulty, WordClassLevel> = {
  1: { classes: ['nom', 'verbe'], adjectives: false, pronounSubjects: false, plurals: false, tenses: ['present'] },
  2: {
    classes: ['nom', 'verbe', 'adjectif'],
    adjectives: true,
    pronounSubjects: false,
    plurals: false,
    tenses: ['present'],
  },
  3: {
    classes: ['nom', 'verbe', 'adjectif', 'déterminant'],
    adjectives: true,
    pronounSubjects: false,
    plurals: true,
    tenses: ['present'],
  },
  4: {
    classes: WORD_CLASSES,
    adjectives: true,
    pronounSubjects: true,
    plurals: true,
    tenses: ['present'],
  },
  5: {
    classes: WORD_CLASSES,
    adjectives: true,
    pronounSubjects: true,
    plurals: true,
    tenses: ['present', 'future', 'imperfect'],
  },
};

/** Words written the same way with two different classes in the sentence would be ambiguous. */
function unambiguous(tokens: readonly Token[]): Token[] {
  return tokens.filter((token) =>
    tokens.every((other) => other.text !== token.text || other.wordClass === token.wordClass),
  );
}

export const wordClassesGenerator: ExerciseGenerator<ChoiceExercise> = {
  generate(difficulty: Difficulty, random: RandomSource): ChoiceExercise {
    const level = WORD_CLASS_LEVELS[difficulty];
    const tokens = buildSentence(random, level);
    const candidates = unambiguous(tokens).filter((token) => level.classes.includes(token.wordClass));
    const askedClass = pick(random, [...new Set(candidates.map((token) => token.wordClass))]);
    const target = pick(
      random,
      candidates.filter((token) => token.wordClass === askedClass),
    );
    const sentence = sentenceText(tokens);

    return {
      kind: 'choice',
      instruction: `Quelle est la nature du mot « ${target.text} » ?`,
      prompt: [text(target.text)],
      caption: sentence,
      options: buildOptions(
        random,
        textOption(target.wordClass),
        shuffle(random, level.classes).map(textOption),
        level.classes.length,
      ),
      correctOptionId: target.wordClass,
      subject: `${sentence} ${target.text}`,
    };
  },
};
