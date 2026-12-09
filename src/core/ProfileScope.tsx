import { useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from 'react';
import { ActivityIndicator, Text } from 'react-native';

import { Button } from '@/shared/ui/Button';
import { Screen } from '@/shared/ui/Screen';

import type { AppDependencies } from './AppDependencies';
import { DependenciesProvider } from './DependenciesContext';

/** Each child's ProgressService holds its own repository, including saves finishing after a switch. */
export function ProfileScope({
  dependencies,
  children,
}: {
  readonly dependencies: AppDependencies;
  readonly children: ReactNode;
}) {
  const { profiles } = dependencies;
  const state = useSyncExternalStore(profiles.subscribe, profiles.getSnapshot, profiles.getSnapshot);
  const [failed, setFailed] = useState(false);
  const initialize = () => {
    setFailed(false);
    void profiles.initialize().catch(() => setFailed(true));
  };
  useEffect(() => {
    void profiles.initialize().catch(() => setFailed(true));
  }, [profiles]);
  const scoped = useMemo(
    () => ({
      ...dependencies,
      progress: state ? dependencies.progressForProfile(state.activeId) : dependencies.progress,
    }),
    [dependencies, state],
  );
  if (failed)
    return (
      <Screen>
        <Text>Impossible de charger les profils.</Text>
        <Button label="Réessayer" onPress={initialize} />
      </Screen>
    );
  if (!state)
    return (
      <Screen>
        <ActivityIndicator accessibilityLabel="Chargement des profils" />
      </Screen>
    );
  return (
    <DependenciesProvider key={state.activeId} value={scoped}>
      {children}
    </DependenciesProvider>
  );
}
