import { SafeAreaView } from 'react-native-safe-area-context';

import { goBack } from '@/core/navigation';
import { ParentsScreen } from '@/features/progress/ui/ParentsScreen';

export default function ParentsRoute() {
  return (
    <SafeAreaView style={{ flex: 1 }}>
      <ParentsScreen onBack={() => goBack('/')} />
    </SafeAreaView>
  );
}
