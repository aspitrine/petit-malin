import { Andika_400Regular, Andika_700Bold } from '@expo-google-fonts/andika';
import { Fredoka_500Medium, Fredoka_600SemiBold, Fredoka_700Bold } from '@expo-google-fonts/fredoka';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';

import { DependenciesProvider } from '@/core/DependenciesContext';
import { createNativeDependencies } from '@/core/nativeDependencies';
import { colors } from '@/shared/ui/theme';

export default function RootLayout() {
  // Lazy initial state: dependencies are created once for the app's lifetime.
  const [dependencies] = useState(createNativeDependencies);
  const [fontsLoaded] = useFonts({
    Fredoka_500Medium,
    Fredoka_600SemiBold,
    Fredoka_700Bold,
    Andika_400Regular,
    Andika_700Bold,
  });

  if (!fontsLoaded) return null;

  return (
    <DependenciesProvider value={dependencies}>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerShown: false,
          gestureEnabled: false,
          contentStyle: { backgroundColor: colors.background },
        }}
      />
    </DependenciesProvider>
  );
}
