import type { Grade } from '@/features/catalog/domain/grades';

import { DEFAULT_PROFILES, profileName, type ProfilesState } from '../domain/profiles';
import type { ProfileRepository } from './ProfileRepository';

export class ProfileService {
  private state: ProfilesState | null = null;
  private initialization: Promise<void> | null = null;
  private pending: Promise<unknown> = Promise.resolve();
  private readonly listeners = new Set<() => void>();

  constructor(private readonly repository: ProfileRepository) {}

  readonly getSnapshot = (): ProfilesState | null => this.state;
  readonly subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  private publish(state: ProfilesState): void {
    this.state = state;
    for (const listener of this.listeners) listener();
  }

  initialize(): Promise<void> {
    this.initialization ??= this.repository
      .load()
      .then(async (saved) => {
        const state = saved ?? DEFAULT_PROFILES;
        if (!saved) await this.repository.save(state);
        this.publish(state);
      })
      .catch((error: unknown) => {
        this.initialization = null;
        throw error;
      });
    return this.initialization;
  }

  private change(update: (state: ProfilesState) => ProfilesState): Promise<void> {
    const task = this.pending.then(async () => {
      await this.initialize();
      const state = update(this.state ?? DEFAULT_PROFILES);
      await this.repository.save(state);
      this.publish(state);
    });
    this.pending = task.catch(() => undefined);
    return task;
  }

  create(name: string, grade: Grade | null): Promise<void> {
    return this.change((state) => {
      let index = 1;
      while (state.children.some((child) => child.id === `child-${index}`)) index++;
      const child = { id: `child-${index}`, name: profileName(name), grade };
      return { children: [...state.children, child], activeId: child.id };
    });
  }

  select(id: string): Promise<void> {
    return this.change((state) => {
      if (!state.children.some((child) => child.id === id)) throw new Error('Ce profil n’existe pas.');
      return { ...state, activeId: id };
    });
  }

  update(id: string, name: string, grade: Grade | null): Promise<void> {
    return this.change((state) => {
      if (!state.children.some((child) => child.id === id)) throw new Error('Ce profil n’existe pas.');
      return {
        ...state,
        children: state.children.map((child) =>
          child.id === id ? { ...child, name: profileName(name), grade } : child,
        ),
      };
    });
  }
}
