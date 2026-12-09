import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import { HomeScreen } from '@/features/catalog/ui/HomeScreen';

export default function HomeRoute() {
  return (
    <SafeAreaView style={{ flex: 1 }}>
      <HomeScreen
        onSelectCategory={(id, grade) =>
          router.push({ pathname: '/category/[id]', params: grade === undefined ? { id } : { id, grade } })
        }
        onOpenParents={() => router.push('/parents')}
        onOpenProfiles={() => router.push('/profiles')}
      />
    </SafeAreaView>
  );
}
