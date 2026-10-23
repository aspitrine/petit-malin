import { router, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import { goBack } from '@/core/navigation';
import { LevelScreen } from '@/features/catalog/ui/LevelScreen';

export default function LevelsRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return (
    <SafeAreaView style={{ flex: 1 }}>
      <LevelScreen
        gameId={id}
        onSelectLevel={(level) => router.push({ pathname: '/game/[id]/[level]', params: { id, level: String(level) } })}
        onBack={() => goBack('/')}
      />
    </SafeAreaView>
  );
}
