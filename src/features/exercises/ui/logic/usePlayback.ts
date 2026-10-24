import { useEffect, useRef, useState } from 'react';

export const LOGIC_STEP_MS = 650;

/**
 * Plays `length` frames, one every `delay` ms, then calls `onComplete`.
 * Timers, rather than animation callbacks, drive the sequence and its verdict, so tests use fake timers.
 * `index` is -1 before the start and `length` once finished. `autoStart` plays as soon as the view appears.
 */
export function usePlayback(length: number, onComplete: () => void, delay = LOGIC_STEP_MS, autoStart = false) {
  const [state, setState] = useState(() => (autoStart ? { index: 0, busy: true } : { index: -1, busy: false }));
  const complete = useRef(onComplete);
  useEffect(() => {
    complete.current = onComplete;
  });
  useEffect(() => {
    if (!state.busy) return undefined;
    const timer = setTimeout(() => {
      const index = state.index + 1;
      const finished = index >= length;
      setState({ index, busy: !finished });
      if (finished) complete.current();
    }, delay);
    return () => clearTimeout(timer);
  }, [delay, length, state]);
  return {
    index: state.index,
    busy: state.busy,
    start: () => setState({ index: 0, busy: true }),
    reset: () => setState({ index: -1, busy: false }),
  };
}
