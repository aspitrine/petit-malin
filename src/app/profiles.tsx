import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import { goBack } from '@/core/navigation';
import { ProfilesScreen } from '@/features/profiles/ui/ProfilesScreen';

export default function ProfilesRoute() {
  return (
    <SafeAreaView style={{ flex: 1 }}>
      <ProfilesScreen onDone={() => router.replace('/')} onBack={() => goBack('/')} />
    </SafeAreaView>
  );
}
