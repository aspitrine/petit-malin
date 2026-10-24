import type { ExerciseGenerator } from '@/features/catalog/domain/types';
import { buildOptions, textOption } from '@/features/exercises/domain/choice';
import type { ChoiceExercise, ChoiceOption, Difficulty } from '@/features/exercises/domain/types';
import { pick, shuffle, type RandomSource } from '@/shared/lib/random';
import { picture, type PictureId } from '@/shared/visual/visual';

export type EnglishWord = readonly [picture: PictureId, english: string];

const same = (...ids: readonly PictureId[]): EnglishWord[] => ids.map((id) => [id, id]);

/** English names of the pictures, one theme per level: animals, food, transport and weather, things. */
export const ENGLISH_THEMES: readonly (readonly EnglishWord[])[] = [
  same('cat', 'dog', 'horse', 'rabbit', 'cow', 'mouse', 'sheep', 'pig', 'frog', 'fish', 'owl', 'bear', 'elephant'),
  same('apple', 'banana', 'strawberry', 'orange', 'pear', 'grapes', 'cherries', 'carrot', 'tomato', 'cake', 'pizza'),
  same('car', 'bike', 'bus', 'plane', 'boat', 'train', 'sun', 'moon', 'cloud', 'rainbow', 'rain', 'flower'),
  same('house', 'balloon', 'key', 'bed', 'umbrella', 'computer', 'television', 'backpack', 'bowl', 'basket'),
];

const ALL_WORDS = ENGLISH_THEMES.flat();
const OPTIONS = 4;

const pictureOption = ([id, english]: EnglishWord): ChoiceOption => ({
  id: english,
  display: picture(id),
  accessibilityLabel: english,
});

/** Picture → English word, theme by theme; at the last level, the English word → its picture. */
export const englishGenerator: ExerciseGenerator<ChoiceExercise> = {
  generate(difficulty: Difficulty, random: RandomSource): ChoiceExercise {
    const words = difficulty === 5 ? ALL_WORDS : (ENGLISH_THEMES[difficulty - 1] ?? ALL_WORDS);
    const word = pick(random, words);
    const [id, english] = word;
    const others = shuffle(
      random,
      words.filter((other) => other[1] !== english),
    );
    if (difficulty === 5) {
      return {
        kind: 'choice',
        instruction: 'Quelle image correspond à ce mot anglais ?',
        prompt: [],
        caption: english,
        options: buildOptions(random, pictureOption(word), others.map(pictureOption), OPTIONS),
        correctOptionId: english,
        subject: english,
      };
    }
    return {
      kind: 'choice',
      instruction: 'Comment dit-on en anglais ?',
      prompt: [picture(id)],
      options: buildOptions(
        random,
        textOption(english),
        others.map((other) => textOption(other[1])),
        OPTIONS,
      ),
      correctOptionId: english,
      subject: english,
    };
  },
};
