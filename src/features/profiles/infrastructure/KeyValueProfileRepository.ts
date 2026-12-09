import { parseGrade } from '@/features/catalog/domain/grades';
import type { KeyValueStorage } from '@/features/progress/infrastructure/KeyValueProgressRepository';

import type { ProfileRepository } from '../application/ProfileRepository';
import { DEFAULT_PROFILE_ID, type ChildProfile, type ProfilesState } from '../domain/profiles';

export const PROFILES_STORAGE_KEY = 'educative-game/profiles/v1';

function parseChild(value: unknown): ChildProfile | null {
  if (typeof value !== 'object' || value === null || !('id' in value && 'name' in value && 'grade' in value))
    return null;
  const { id, name, grade } = value;
  if (typeof id !== 'string' || !/^(default|child-[1-9]\d*)$/.test(id)) return null;
  if (typeof name !== 'string' || name.trim().length === 0 || name.trim().length > 32) return null;
  const parsedGrade = parseGrade(grade);
  if (grade !== null && parsedGrade === undefined) return null;
  return { id, name: name.trim(), grade: parsedGrade ?? null };
}

export function parseProfiles(raw: string | null): ProfilesState | null {
  if (raw === null) return null;
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    return null;
  }
  if (typeof value !== 'object' || value === null || !('children' in value && 'activeId' in value)) return null;
  if (!Array.isArray(value.children)) return null;
  const children: ChildProfile[] = [];
  const entries: readonly unknown[] = value.children;
  for (const entry of entries) {
    const child = parseChild(entry);
    if (child && !children.some((previous) => previous.id === child.id)) children.push(child);
  }
  if (!children.some((child) => child.id === DEFAULT_PROFILE_ID)) return null;
  const activeId = children.find((child) => child.id === value.activeId)?.id ?? DEFAULT_PROFILE_ID;
  return { children, activeId };
}

export class KeyValueProfileRepository implements ProfileRepository {
  constructor(private readonly storage: KeyValueStorage) {}
  async load(): Promise<ProfilesState | null> {
    return parseProfiles(await this.storage.getItem(PROFILES_STORAGE_KEY));
  }
  async save(state: ProfilesState): Promise<void> {
    await this.storage.setItem(PROFILES_STORAGE_KEY, JSON.stringify(state));
  }
}
