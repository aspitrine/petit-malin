import { StyleSheet, View } from 'react-native';

import { colors, radius, spacing } from '@/shared/ui/theme';

/** Segmented bar: one segment per round, filled once played. */
export function RoundProgress({
  played,
  total,
  color = colors.success,
}: {
  played: number;
  total: number;
  color?: string;
}) {
  return (
    <View role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={played} style={styles.row}>
      {Array.from({ length: total }, (_, index) => (
        <View
          key={index}
          testID={index < played ? 'round-dot-done' : 'round-dot-todo'}
          style={[styles.segment, index < played && { backgroundColor: color }]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: spacing.xs, flex: 1 },
  segment: { flex: 1, height: 12, borderRadius: radius.pill, backgroundColor: colors.line },
});
