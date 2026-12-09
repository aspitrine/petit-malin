import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';

import { AppFonts } from '@/core/AppFonts';
import { createNativeDependencies } from '@/core/nativeDependencies';
import { ProfileScope } from '@/core/ProfileScope';
import { colors } from '@/shared/ui/theme';

export default function RootLayout() {
  // Lazy initial state: dependencies are created once for the app's lifetime.
  const [dependencies] = useState(createNativeDependencies);
  return (
    <AppFonts>
      <ProfileScope dependencies={dependencies}>
        <StatusBar style="dark" />
        <Stack
          screenOptions={{
            headerShown: false,
            gestureEnabled: false,
            contentStyle: { backgroundColor: colors.background },
          }}
        />
      </ProfileScope>
    </AppFonts>
  );
}
