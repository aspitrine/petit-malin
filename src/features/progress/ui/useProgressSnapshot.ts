import { useCallback, useEffect, useRef, useState } from 'react';

import { useDependencies } from '@/core/DependenciesContext';

import type { ProgressSnapshot } from '../domain/progress';

export interface ProgressSnapshotState {
  readonly snapshot: ProgressSnapshot;
  readonly loading: boolean;
  readonly reload: () => Promise<void>;
  readonly reset: () => Promise<void>;
}

export function useProgressSnapshot(): ProgressSnapshotState {
  const { progress } = useDependencies();
  const [snapshot, setSnapshot] = useState<ProgressSnapshot>({});
  const [loading, setLoading] = useState(true);
  const mounted = useRef(true);

  /** A failed read shows an empty progress rather than an error: nothing is lost, the child can keep playing. */
  const fetchSnapshot = useCallback(async () => {
    const loaded = await progress.getSnapshot().catch((): ProgressSnapshot => ({}));
    if (!mounted.current) return;
    setSnapshot(loaded);
    setLoading(false);
  }, [progress]);

  // Reload whenever progress changes, e.g. after a game played on top of this screen.
  useEffect(() => {
    mounted.current = true;
    void fetchSnapshot();
    const unsubscribe = progress.subscribe(() => void fetchSnapshot());
    return () => {
      mounted.current = false;
      unsubscribe();
    };
  }, [fetchSnapshot, progress]);

  const reload = useCallback(() => {
    setLoading(true);
    return fetchSnapshot();
  }, [fetchSnapshot]);

  const reset = useCallback(() => progress.reset(), [progress]);

  return { snapshot, loading, reload, reset };
}
