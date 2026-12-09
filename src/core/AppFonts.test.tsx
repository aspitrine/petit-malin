import { render, screen } from '@testing-library/react';
import type { useFonts } from 'expo-font';
import type * as ReactNative from 'react-native';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { AppFonts } from './AppFonts';

const fontState = vi.hoisted<{ result: ReturnType<typeof useFonts> }>(() => ({
  result: [false, null],
}));
const platform = vi.hoisted(() => ({ OS: 'ios' }));
vi.mock('react-native', async (importOriginal) => ({
  ...(await importOriginal<typeof ReactNative>()),
  Platform: platform,
}));
vi.mock('expo-font', () => ({ useFonts: () => fontState.result }));
vi.mock('@expo-google-fonts/andika', () => ({ Andika_400Regular: 1, Andika_700Bold: 2 }));
vi.mock('@expo-google-fonts/fredoka', () => ({
  Fredoka_500Medium: 3,
  Fredoka_600SemiBold: 4,
  Fredoka_700Bold: 5,
}));

describe('AppFonts', () => {
  beforeEach(() => {
    platform.OS = 'ios';
  });

  it('renders the web app immediately while Safari loads the fonts', () => {
    platform.OS = 'web';
    fontState.result = [false, null];
    render(<AppFonts>Le jeu</AppFonts>);
    expect(screen.getByText('Le jeu')).toBeTruthy();
    expect(screen.queryByLabelText('Chargement du jeu')).toBeNull();
  });

  it('shows loading on the first visit and opens the app when fonts finish', () => {
    fontState.result = [false, null];
    const view = render(<AppFonts>Le jeu</AppFonts>);
    expect(screen.getByLabelText('Chargement du jeu')).toBeTruthy();
    expect(screen.queryByText('Le jeu')).toBeNull();
    fontState.result = [true, null];
    view.rerender(<AppFonts>Le jeu</AppFonts>);
    expect(screen.getByText('Le jeu')).toBeTruthy();
  });

  it('opens the app after a Safari font timeout without needing a refresh', () => {
    fontState.result = [false, null];
    const view = render(<AppFonts>Le jeu</AppFonts>);
    fontState.result = [false, new Error('Fetching the font family timed out after 12000ms')];
    view.rerender(<AppFonts>Le jeu</AppFonts>);
    expect(screen.getByText('Le jeu')).toBeTruthy();
  });
});
