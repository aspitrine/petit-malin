import { describe, expect, it } from 'vitest';

import type { Word } from '@/features/words/domain/wordBank';
import { createSeededRandom } from '@/shared/lib/random';
import { defined } from '@/shared/test/assert';

import { createReadingGenerator, readingGenerator } from './readingGame';

const word = (text: string, initialSound: string): Word => ({ text, picture: 'cat', syllables: [text], initialSound });

describe('readingGenerator', () => {
  it('shows the picture and asks for the matching written word', () => {
    const exercise = readingGenerator.generate(2, createSeededRandom(1));
    const correct = defined(exercise.options.find((option) => option.id === exercise.correctOptionId));
    expect(correct.display).toEqual({ kind: 'text', text: correct.id });
    expect(exercise.prompt[0]?.kind).toBe('picture');
    expect(exercise.options).toHaveLength(3);
  });

  it('prefers words with the same first sound from level 4', () => {
    // Eight-letter words only fit levels 4 and 5.
    const words = [
      word('lampions', 'l'),
      word('lanterne', 'l'),
      word('lavandes', 'l'),
      word('lucioles', 'l'),
      word('vacances', 'v'),
      word('vautours', 'v'),
      word('baleines', 'b'),
    ];
    const generator = createReadingGenerator(words);
    const exercises = Array.from({ length: 20 }, (_, seed) => generator.generate(4, createSeededRandom(seed + 1)));
    const aboutL = exercises.filter((exercise) => exercise.correctOptionId.startsWith('l'));
    expect(aboutL.length).toBeGreaterThan(0);
    expect(aboutL.every((exercise) => exercise.options.every((option) => option.id.startsWith('l')))).toBe(true);
  });

  it('does not filter distractors by sound at easier levels', () => {
    const words = [word('lapin', 'l'), word('lune', 'l'), word('vache', 'v'), word('bus', 'b'), word('robot', 'r')];
    const generator = createReadingGenerator(words);
    const sounds = new Set<string>();
    for (let seed = 1; seed <= 20; seed++) {
      generator.generate(2, createSeededRandom(seed)).options.forEach((option) => sounds.add(option.id.charAt(0)));
    }
    expect(sounds.size).toBeGreaterThan(2);
  });
});
