import { act, fireEvent, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { createTestDependencies, renderWithDependencies } from '@/test/testUtils';

import { ProfilesScreen } from './ProfilesScreen';

async function setup() {
  const { dependencies } = createTestDependencies();
  await dependencies.profiles.initialize();
  const onDone = vi.fn();
  const onBack = vi.fn();
  renderWithDependencies(<ProfilesScreen onDone={onDone} onBack={onBack} />, dependencies);
  return { dependencies, onDone, onBack };
}
const press = (name: string) => fireEvent.click(screen.getByRole('button', { name }));

describe('ProfilesScreen', () => {
  it('adds an independent child, remembers a class, edits and switches profiles', async () => {
    const { dependencies, onDone, onBack } = await setup();
    press('Ajouter un enfant');
    fireEvent.change(screen.getByLabelText('Prénom de l’enfant'), { target: { value: 'Alice' } });
    fireEvent.click(screen.getByRole('radio', { name: 'CP' }));
    await act(async () => {
      press('Enregistrer le profil');
    });
    await waitFor(() => expect(onDone).toHaveBeenCalledOnce());
    expect(dependencies.profiles.getSnapshot()?.children[1]).toEqual({ id: 'child-1', name: 'Alice', grade: 'CP' });
    press('Modifier Alice');
    fireEvent.change(screen.getByLabelText('Prénom de l’enfant'), { target: { value: 'Alicia' } });
    fireEvent.click(screen.getByRole('radio', { name: 'Toutes les classes' }));
    await act(async () => {
      press('Enregistrer le profil');
    });
    await waitFor(() => expect(onDone).toHaveBeenCalledTimes(2));
    expect(dependencies.profiles.getSnapshot()?.children[1]?.grade).toBeNull();
    await act(async () => {
      press('Jouer avec Enfant 1');
    });
    await waitFor(() => expect(onDone).toHaveBeenCalledTimes(3));
    expect(dependencies.profiles.getSnapshot()?.activeId).toBe('default');
    press('Ajouter un enfant');
    press('Annuler');
    expect(screen.queryByLabelText('Prénom de l’enfant')).toBeNull();
    press('Retour');
    expect(onBack).toHaveBeenCalled();
  });

  it('keeps the form when saving fails or a name is empty', async () => {
    const { dependencies, onDone } = await setup();
    press('Ajouter un enfant');
    press('Enregistrer le profil');
    expect(await screen.findByRole('alert')).toBeTruthy();
    expect(onDone).not.toHaveBeenCalled();
    vi.spyOn(dependencies.profiles, 'create').mockRejectedValueOnce('unknown');
    await act(async () => {
      press('Enregistrer le profil');
    });
    expect(await screen.findByText('Impossible d’enregistrer le profil.')).toBeTruthy();
  });
});
