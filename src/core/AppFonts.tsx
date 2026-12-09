import { Andika_400Regular, Andika_700Bold } from '@expo-google-fonts/andika';
import { Fredoka_500Medium, Fredoka_600SemiBold, Fredoka_700Bold } from '@expo-google-fonts/fredoka';
import { useFonts } from 'expo-font';
import type { ReactNode } from 'react';
import { ActivityIndicator, Platform } from 'react-native';

import { Screen } from '@/shared/ui/Screen';

export function AppFonts({ children }: { readonly children: ReactNode }) {
  const [fontsLoaded, fontError] = useFonts({
    Fredoka_500Medium,
    Fredoka_600SemiBold,
    Fredoka_700Bold,
    Andika_400Regular,
    Andika_700Bold,
  });

  // Safari can leave document.fonts.load pending while the app renders nothing.
  // Render immediately on web; fonts replace the system fallback when available.
  // Native still waits, but a font error must never prevent the app from opening.
  if (Platform.OS !== 'web' && !fontsLoaded && !fontError)
    return (
      <Screen>
        <ActivityIndicator accessibilityLabel="Chargement du jeu" />
      </Screen>
    );

  return children;
}
