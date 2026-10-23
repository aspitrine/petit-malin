import { createContext, useContext, type ReactNode } from 'react';

import type { AppDependencies } from './AppDependencies';

const DependenciesContext = createContext<AppDependencies | null>(null);

export function DependenciesProvider({ value, children }: { value: AppDependencies; children: ReactNode }) {
  return <DependenciesContext.Provider value={value}>{children}</DependenciesContext.Provider>;
}

export function useDependencies(): AppDependencies {
  const dependencies = useContext(DependenciesContext);
  if (!dependencies) {
    throw new Error('useDependencies must be used inside a DependenciesProvider');
  }
  return dependencies;
}
