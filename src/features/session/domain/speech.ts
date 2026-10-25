import type { Exercise } from '@/features/exercises/domain/types';

export function spokenInstruction(exercise: Exercise): string {
  return exercise.speech ?? exercise.instruction;
}

export const sentences = (text: string): string[] => text.split(/(?<=[.!?])\s+/);

/** The sentences every text opens with, in order. */
export function sharedOpening(texts: readonly string[]): readonly string[] {
  const [first, ...others] = texts.map(sentences);
  if (first === undefined) return [];
  let count = 0;
  while (count < first.length && others.every((other) => other[count] === first[count])) count++;
  return first.slice(0, count);
}

/**
 * What to read for a question. The first question is read in full; later ones leave out `fixed`, the opening
 * that every question of the game shares ("Range les objets."). Empty when there is nothing else to say.
 */
export function newSpeech(text: string, fixed: readonly string[], first: boolean): string {
  if (first) return text;
  const parts = sentences(text);
  let skipped = 0;
  while (skipped < fixed.length && parts[skipped] === fixed[skipped]) skipped++;
  return parts.slice(skipped).join(' ');
}
