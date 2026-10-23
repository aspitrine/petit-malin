import { LockKey } from 'phosphor-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useDependencies } from '@/core/DependenciesContext';
import { DIFFICULTIES, type Difficulty } from '@/features/exercises/domain/types';
import {
  currentLevel,
  earnedStars,
  isUnlocked,
  MAX_STARS_PER_GAME,
  progressFor,
  UNLOCK_STARS,
} from '@/features/progress/domain/progress';
import { useProgressSnapshot } from '@/features/progress/ui/useProgressSnapshot';
import { Screen } from '@/shared/ui/Screen';
import { ScreenHeader } from '@/shared/ui/ScreenHeader';
import { StarRating } from '@/shared/ui/StarRating';
import { colors, fonts, fontSize, radius, shadows, spacing } from '@/shared/ui/theme';
import { VisualView } from '@/shared/visual/VisualView';

import { categoryPalette } from './categoryPalette';
import { StarCount } from './StarCount';

interface LevelScreenProps {
  readonly gameId: string;
  readonly onSelectLevel: (level: Difficulty) => void;
  readonly onBack: () => void;
}

/** Level map of a game: finished levels show their stars, the next ones open with enough stars. */
export function LevelScreen({ gameId, onSelectLevel, onBack }: LevelScreenProps) {
  const { catalog } = useDependencies();
  const { snapshot } = useProgressSnapshot();
  const game = catalog.findGame(gameId);

  if (!game) {
    return (
      <Screen>
        <ScreenHeader title="Oups" onBack={onBack} />
        <Text style={styles.message}>Ce jeu n’existe pas.</Text>
      </Screen>
    );
  }

  const palette = categoryPalette[game.category];
  const progress = progressFor(snapshot, game.id);
  const current = currentLevel(progress);

  return (
    <Screen background={palette.soft}>
      <ScreenHeader title={game.title} onBack={onBack} />
      <View style={styles.hero}>
        <VisualView visual={game.cover} size={110} />
        <Text style={styles.description}>{game.description}</Text>
        <StarCount earned={earnedStars(progress)} max={MAX_STARS_PER_GAME} size={26} />
      </View>
      <View style={styles.grid}>
        {DIFFICULTIES.map((level) => {
          const open = isUnlocked(progress, level);
          const isCurrent = level === current;
          return (
            <Pressable
              key={level}
              role="button"
              aria-label={open ? `Niveau ${level}` : `Niveau ${level}, verrouillé`}
              aria-disabled={!open}
              disabled={!open}
              onPress={() => onSelectLevel(level)}
              style={({ pressed }) => [
                styles.tile,
                open ? { borderColor: isCurrent ? palette.strong : colors.surface } : styles.locked,
                pressed && styles.pressed,
              ]}
            >
              <Text style={[styles.number, { color: open ? palette.dark : colors.inkSoft }]}>{level}</Text>
              {open ? (
                <StarRating stars={progress.stars[level]} size={22} />
              ) : (
                <LockKey size={28} weight="duotone" color={colors.inkSoft} />
              )}
            </Pressable>
          );
        })}
      </View>
      <Text style={styles.hint}>Gagne {UNLOCK_STARS} étoiles à un niveau pour ouvrir le suivant.</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  message: { fontFamily: fonts.body, fontSize: fontSize.body, color: colors.ink, textAlign: 'center' },
  hero: { alignItems: 'center', gap: spacing.sm },
  description: { fontFamily: fonts.body, fontSize: fontSize.body, color: colors.inkSoft, textAlign: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: spacing.md },
  tile: {
    width: 104,
    height: 116,
    borderRadius: radius.lg,
    borderWidth: 4,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    boxShadow: shadows.card,
  },
  locked: { borderColor: colors.surface, opacity: 0.55 },
  pressed: { transform: [{ scale: 0.96 }] },
  number: { fontFamily: fonts.display, fontSize: 44 },
  hint: { fontFamily: fonts.body, fontSize: fontSize.caption, color: colors.inkSoft, textAlign: 'center' },
});
