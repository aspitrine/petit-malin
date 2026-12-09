import type { Grade } from '@/features/catalog/domain/grades';

export interface ChildProfile {
  readonly id: string;
  readonly name: string;
  readonly grade: Grade | null;
}

export interface ProfilesState {
  readonly children: readonly ChildProfile[];
  readonly activeId: string;
}

/** The existing, unscoped progress belongs to this first child. */
export const DEFAULT_PROFILE_ID = 'default';
export const DEFAULT_PROFILES: ProfilesState = {
  children: [{ id: DEFAULT_PROFILE_ID, name: 'Enfant 1', grade: null }],
  activeId: DEFAULT_PROFILE_ID,
};

export function activeProfile(state: ProfilesState): ChildProfile {
  const child = state.children.find((profile) => profile.id === state.activeId);
  if (!child) throw new Error('Le profil actif est introuvable.');
  return child;
}

export function profileName(value: string): string {
  const name = value.trim();
  if (name.length === 0 || name.length > 32) throw new Error('Choisis un prénom de 1 à 32 caractères.');
  return name;
}
