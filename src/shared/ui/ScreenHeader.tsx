import { ArrowLeft } from 'phosphor-react-native';
import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { IconButton } from './IconButton';
import { colors, fonts, fontSize, MIN_TOUCH_SIZE, spacing } from './theme';

export function ScreenHeader({ title, onBack, right }: { title: string; onBack?: () => void; right?: ReactNode }) {
  return (
    <View style={styles.header}>
      <View style={styles.side}>
        {onBack ? <IconButton icon={ArrowLeft} label="Retour" onPress={onBack} size={52} /> : null}
      </View>
      <Text role="heading" style={styles.title}>
        {title}
      </Text>
      <View style={styles.side}>{right}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  side: { width: MIN_TOUCH_SIZE, alignItems: 'center' },
  title: { flex: 1, textAlign: 'center', fontFamily: fonts.display, fontSize: fontSize.title, color: colors.ink },
});
