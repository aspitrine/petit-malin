import { router, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import { goBack } from '@/core/navigation';
import { GameScreen } from '@/features/session/ui/GameScreen';

export default function GameRoute() {
  const { id, level } = useLocalSearchParams<{ id: string; level: string }>();
  return (
    <SafeAreaView style={{ flex: 1 }}>
      <GameScreen
        gameId={id}
        level={Number(level)}
        onExit={() => goBack({ pathname: '/game/[id]', params: { id } })}
        onPlayLevel={(next) => router.replace({ pathname: '/game/[id]/[level]', params: { id, level: String(next) } })}
      />
    </SafeAreaView>
  );
}
