import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, fonts, fontSize, radius, shadows, spacing } from '@/shared/ui/theme';
import { VisualView } from '@/shared/visual/VisualView';

import type { GameDefinition } from '../domain/types';
import { categoryPalette } from './categoryPalette';
import { StarCount } from './StarCount';

interface GameCardProps {
  readonly game: GameDefinition;
  /** Stars collected over all levels, out of `maxStars`. */
  readonly stars: number;
  readonly maxStars: number;
  /** Furthest level open, out of `levels`. */
  readonly level: number;
  readonly levels: number;
  readonly onPress: () => void;
}

export function GameCard({ game, stars, maxStars, level, levels, onPress }: GameCardProps) {
  const palette = categoryPalette[game.category];
  return (
    <Pressable
      role="button"
      aria-label={game.title}
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={[styles.cover, { backgroundColor: palette.soft }]}>
        <VisualView visual={game.cover} size={64} />
      </View>
      <View style={styles.texts}>
        <Text style={styles.title}>{game.title}</Text>
        <Text style={styles.description}>{game.description}</Text>
        <View style={styles.footer}>
          <StarCount earned={stars} max={maxStars} />
          <Text style={[styles.level, { color: palette.dark, backgroundColor: palette.soft }]}>
            Niveau {level} / {levels}
          </Text>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    boxShadow: shadows.card,
  },
  pressed: { transform: [{ scale: 0.98 }] },
  cover: {
    width: 92,
    height: 92,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  texts: { flex: 1, gap: spacing.xs },
  title: { fontFamily: fonts.display, fontSize: fontSize.lead, color: colors.ink },
  description: { fontFamily: fonts.body, fontSize: fontSize.caption, color: colors.inkSoft },
  footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: spacing.xs },
  level: {
    fontFamily: fonts.displayMedium,
    fontSize: fontSize.caption - 1,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.pill,
    overflow: 'hidden',
  },
});
