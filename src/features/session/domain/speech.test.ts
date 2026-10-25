import { describe, expect, it } from 'vitest';

import { choiceExercise } from '@/test/testUtils';

import { newSpeech, sharedOpening, spokenInstruction } from './speech';

describe('spokenInstruction', () => {
  it('reads the instruction by default', () => {
    expect(spokenInstruction(choiceExercise({ instruction: 'Lis-moi' }))).toBe('Lis-moi');
  });

  it('prefers the dedicated speech text', () => {
    expect(spokenInstruction(choiceExercise({ instruction: 'Écoute', speech: 'Écris chat' }))).toBe('Écris chat');
  });
});

describe('sharedOpening', () => {
  it('keeps the sentences every text opens with', () => {
    expect(sharedOpening([])).toEqual([]);
    expect(sharedOpening(['Compte les pommes.'])).toEqual(['Compte les pommes.']);
    expect(sharedOpening(['Complète. 3 m en cm.', 'Complète. 2 km en m.', 'Complète. 3 m en cm.'])).toEqual([
      'Complète.',
    ]);
    expect(sharedOpening(['Mets le bonnet.', 'Mets le bonnet.', 'Mets les bottes.'])).toEqual([]);
  });
});

describe('newSpeech', () => {
  it('reads the whole text for the first question', () => {
    expect(newSpeech('Compte les pommes.', ['Compte les pommes.'], true)).toBe('Compte les pommes.');
  });

  it('stays silent when every question asks the same thing', () => {
    expect(newSpeech('Compte les pommes.', ['Compte les pommes.'], false)).toBe('');
  });

  it('leaves out only the opening shared by the whole game', () => {
    expect(newSpeech('Complète la conversion. 2 km en m.', ['Complète la conversion.'], false)).toBe('2 km en m.');
  });

  it('reads a question again when it only happens to repeat the previous one', () => {
    expect(newSpeech('Mets le bonnet.', [], false)).toBe('Mets le bonnet.');
  });
});
