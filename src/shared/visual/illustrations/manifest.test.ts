import { describe, expect, it } from 'vitest';

import { PICTURES } from '../visual';
import { ILLUSTRATIONS } from './manifest';

describe('ILLUSTRATIONS', () => {
  it.each(PICTURES)('has a rendered sprite for %s', (picture) => {
    expect(ILLUSTRATIONS[picture]).toBeDefined();
  });
});
