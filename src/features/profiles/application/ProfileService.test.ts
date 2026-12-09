import { describe, expect, it, vi } from 'vitest';

import { activeProfile, DEFAULT_PROFILES, profileName } from '../domain/profiles';
import { InMemoryProfileRepository } from '../infrastructure/InMemoryProfileRepository';
import { ProfileService } from './ProfileService';

describe('ProfileService', () => {
  it('initializes once, preserves the first child, creates unique children and restores selection and grades', async () => {
    const repository = new InMemoryProfileRepository();
    const load = vi.spyOn(repository, 'load');
    const service = new ProfileService(repository);
    const listener = vi.fn();
    const unsubscribe = service.subscribe(listener);
    expect(service.getSnapshot()).toBeNull();
    await Promise.all([service.initialize(), service.initialize()]);
    expect(load).toHaveBeenCalledTimes(1);
    expect(service.getSnapshot()).toEqual(DEFAULT_PROFILES);
    await service.update('default', '  Alice  ', 'CP');
    await Promise.all([service.create('Bob', 'CE2'), service.create('Chloé', null)]);
    expect(service.getSnapshot()?.children.map((child) => child.id)).toEqual(['default', 'child-1', 'child-2']);
    await service.select('default');
    const restored = new ProfileService(repository);
    await restored.initialize();
    expect(activeProfile(restored.getSnapshot() ?? DEFAULT_PROFILES)).toEqual({
      id: 'default',
      name: 'Alice',
      grade: 'CP',
    });
    unsubscribe();
    const count = listener.mock.calls.length;
    await service.select('child-1');
    expect(listener).toHaveBeenCalledTimes(count);
  });

  it('rejects invalid changes without changing saved profiles', async () => {
    const repository = new InMemoryProfileRepository();
    const service = new ProfileService(repository);
    await service.initialize();
    await expect(service.create('   ', null)).rejects.toThrow('prénom');
    await expect(service.select('missing')).rejects.toThrow('n’existe pas');
    await expect(service.update('missing', 'Alice', 'CP')).rejects.toThrow('n’existe pas');
    expect(await repository.load()).toEqual(DEFAULT_PROFILES);
    expect(() => profileName('x'.repeat(33))).toThrow('prénom');
    expect(() => activeProfile({ children: [], activeId: 'missing' })).toThrow('introuvable');
  });

  it('retries initialization and changes after storage failures', async () => {
    const repository = new InMemoryProfileRepository();
    const service = new ProfileService(repository);
    vi.spyOn(repository, 'load').mockRejectedValueOnce(new Error('read failed'));
    await expect(service.initialize()).rejects.toThrow('read failed');
    await service.initialize();
    vi.spyOn(repository, 'save').mockRejectedValueOnce(new Error('save failed'));
    await expect(service.create('Bob', null)).rejects.toThrow('save failed');
    expect(service.getSnapshot()).toEqual(DEFAULT_PROFILES);
    await service.create('Bob', null);
    expect(service.getSnapshot()?.activeId).toBe('child-1');
  });
});
