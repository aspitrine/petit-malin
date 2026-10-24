import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { LOGIC_STEP_MS, usePlayback } from './usePlayback';

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

const tick = () => act(() => vi.advanceTimersByTime(LOGIC_STEP_MS));

describe('logic playback', () => {
  it('plays every frame, then calls the latest completion callback once', () => {
    const first = vi.fn();
    const second = vi.fn();
    const { result, rerender } = renderHook(({ callback }) => usePlayback(2, callback), {
      initialProps: { callback: first },
    });
    expect(result.current.index).toBe(-1);
    act(() => result.current.start());
    expect(result.current).toMatchObject({ index: 0, busy: true });
    tick();
    expect(result.current.index).toBe(1);
    rerender({ callback: second });
    tick();
    expect(result.current).toMatchObject({ index: 2, busy: false });
    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledTimes(1);
    act(() => vi.advanceTimersByTime(LOGIC_STEP_MS * 10));
    expect(second).toHaveBeenCalledTimes(1);
  });
  it('cancels the timers on reset and unmount', () => {
    const callback = vi.fn();
    const { result, unmount } = renderHook(() => usePlayback(3, callback));
    act(() => result.current.start());
    tick();
    act(() => result.current.reset());
    expect(result.current).toMatchObject({ index: -1, busy: false });
    act(() => vi.advanceTimersByTime(LOGIC_STEP_MS * 10));
    act(() => result.current.start());
    unmount();
    act(() => vi.advanceTimersByTime(LOGIC_STEP_MS * 10));
    expect(callback).not.toHaveBeenCalled();
  });
  it('can start as soon as it is mounted', () => {
    const callback = vi.fn();
    const { result } = renderHook(() => usePlayback(1, callback, LOGIC_STEP_MS, true));
    expect(result.current).toMatchObject({ index: 0, busy: true });
    tick();
    expect(callback).toHaveBeenCalledTimes(1);
  });
});
