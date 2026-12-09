import { useSyncExternalStore } from 'react';

import { useDependencies } from '@/core/DependenciesContext';

import { activeProfile, DEFAULT_PROFILES } from '../domain/profiles';

export function useProfiles() {
  const { profiles } = useDependencies();
  const state =
    useSyncExternalStore(profiles.subscribe, profiles.getSnapshot, profiles.getSnapshot) ?? DEFAULT_PROFILES;
  return { profiles, state, child: activeProfile(state) };
}
