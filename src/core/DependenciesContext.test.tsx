import { render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { useDependencies } from './DependenciesContext';

function Consumer() {
  useDependencies();
  return null;
}

describe('useDependencies', () => {
  it('throws outside of a provider', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    expect(() => render(<Consumer />)).toThrow('DependenciesProvider');
  });
});
