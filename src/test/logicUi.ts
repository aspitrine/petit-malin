import { act, fireEvent, screen } from '@testing-library/react';
import { vi } from 'vitest';

import { LOGIC_STEP_MS } from '@/features/exercises/ui/logic/usePlayback';

export const press = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
export const disabled = (name: string) => screen.getByRole('button', { name }).getAttribute('aria-disabled') === 'true';
export function tick(steps = 1) {
  for (let step = 0; step < steps; step++)
    act(() => {
      vi.advanceTimersByTime(LOGIC_STEP_MS);
    });
}
