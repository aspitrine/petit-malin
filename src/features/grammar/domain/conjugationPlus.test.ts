import { describe, expect, it } from 'vitest';

import { conjugatePlus, imperative, type VerbPlus, VERBS_PLUS } from './conjugationPlus';

const verb = (infinitive: string): VerbPlus => {
  const found = VERBS_PLUS.find((candidate) => candidate.infinitive === infinitive);
  if (!found) throw new Error(infinitive);
  return found;
};

describe('conjugatePlus', () => {
  it('conjugates the 2nd group with "-iss-"', () => {
    expect(conjugatePlus(verb('finir'), 'present', 'nous')).toBe('finissons');
    expect(conjugatePlus(verb('choisir'), 'present', 'ils')).toBe('choisissent');
  });

  it('gives the simple past at the third persons', () => {
    expect(conjugatePlus(verb('chanter'), 'simplePast', 'il')).toBe('chanta');
    expect(conjugatePlus(verb('chanter'), 'simplePast', 'ils')).toBe('chantèrent');
    expect(conjugatePlus(verb('finir'), 'simplePast', 'ils')).toBe('finirent');
    expect(conjugatePlus(verb('prendre'), 'simplePast', 'il')).toBe('prit');
    expect(conjugatePlus(verb('être'), 'simplePast', 'ils')).toBe('furent');
  });

  it('builds the compound tenses with "avoir"', () => {
    expect(conjugatePlus(verb('voir'), 'pluperfect', 'je')).toBe('avais vu');
    expect(conjugatePlus(verb('écrire'), 'futurePerfect', 'vous')).toBe('aurez écrit');
  });

  it('builds the conditional on the future stem', () => {
    expect(conjugatePlus(verb('chanter'), 'conditional', 'je')).toBe('chanterais');
    expect(conjugatePlus(verb('voir'), 'conditional', 'nous')).toBe('verrions');
    expect(conjugatePlus(verb('pouvoir'), 'conditional', 'ils')).toBe('pourraient');
  });
});

describe('imperative', () => {
  it('drops the "s" of the 1st group only', () => {
    expect(imperative(verb('chanter'), 'tu')).toBe('chante');
    expect(imperative(verb('finir'), 'tu')).toBe('finis');
    expect(imperative(verb('faire'), 'vous')).toBe('faites');
    expect(imperative(verb('prendre'), 'nous')).toBe('prenons');
  });
});
