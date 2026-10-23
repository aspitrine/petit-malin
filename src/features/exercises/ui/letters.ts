const VOWELS = new Set('AEIOUYÀÂÄÉÈÊËÎÏÔÖÙÛÜ'.split(''));

/** Montessori moveable alphabet colours vowels and consonants differently. */
export function isVowel(letter: string): boolean {
  return VOWELS.has(letter.toUpperCase());
}
