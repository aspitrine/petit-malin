import { usePlayback } from './logic/usePlayback';

/** The example is remounted for every replay; timers make each correction step observable in tests. */
export function useCorrectionProgress(length: number, enabled: boolean, delay = 450): number {
  const playback = usePlayback(length, () => undefined, delay, enabled && length > 0);
  return enabled ? Math.min(length, Math.max(0, playback.index)) : length;
}
