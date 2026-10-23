import { router, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import { goBack } from '@/core/navigation';
import { CategoryScreen } from '@/features/catalog/ui/CategoryScreen';

export default function CategoryRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return (
    <SafeAreaView style={{ flex: 1 }}>
      <CategoryScreen
        categoryId={id}
        onSelectGame={(gameId) => router.push({ pathname: '/game/[id]', params: { id: gameId } })}
        onBack={() => goBack('/')}
      />
    </SafeAreaView>
  );
}
