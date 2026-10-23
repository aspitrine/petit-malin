import { Star } from 'phosphor-react-native';
import { StyleSheet, Text, View } from 'react-native';

import { colors, fonts, fontSize, spacing } from '@/shared/ui/theme';

/** Stars collected over all the levels of a game, e.g. "7 / 15". */
export function StarCount({ earned, max, size = 22 }: { earned: number; max: number; size?: number }) {
  return (
    <View style={styles.row} aria-label={`${earned} étoiles sur ${max}`} role="img">
      <Star size={size} weight="fill" color={colors.star} />
      <Text style={[styles.text, { fontSize: Math.max(fontSize.caption, size * 0.75) }]}>
        {earned} / {max}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  text: { fontFamily: fonts.displayMedium, color: colors.ink },
});
