import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Speech from 'expo-speech';

import { KeyValueProfileRepository } from '@/features/profiles/infrastructure/KeyValueProfileRepository';
import { KeyValueProgressRepository } from '@/features/progress/infrastructure/KeyValueProgressRepository';
import { ExpoSpeechService } from '@/features/speech/infrastructure/ExpoSpeechService';

import type { AppDependencies } from './AppDependencies';
import { createAppDependencies } from './createAppDependencies';

export function createNativeDependencies(): AppDependencies {
  return createAppDependencies({
    repository: new KeyValueProgressRepository(AsyncStorage),
    speech: new ExpoSpeechService(Speech),
    profileRepository: new KeyValueProfileRepository(AsyncStorage),
    profileProgressRepository: (id) =>
      new KeyValueProgressRepository(
        AsyncStorage,
        `educative-game/progress/profile/${id}`,
        `educative-game/progress/profile/${id}/legacy`,
      ),
  });
}
