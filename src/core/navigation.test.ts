import { router } from 'expo-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { goBack } from './navigation';

vi.mock('expo-router', () => ({ router: { canGoBack: vi.fn(), back: vi.fn(), replace: vi.fn() } }));

describe('goBack', () => {
  beforeEach(() => vi.clearAllMocks());

  it('goes back when there is a previous screen', () => {
    vi.mocked(router.canGoBack).mockReturnValue(true);
    goBack('/');
    expect(router.back).toHaveBeenCalled();
    expect(router.replace).not.toHaveBeenCalled();
  });

  it('opens the fallback when the screen was opened directly', () => {
    vi.mocked(router.canGoBack).mockReturnValue(false);
    goBack('/parents');
    expect(router.back).not.toHaveBeenCalled();
    expect(router.replace).toHaveBeenCalledWith('/parents');
  });
});
