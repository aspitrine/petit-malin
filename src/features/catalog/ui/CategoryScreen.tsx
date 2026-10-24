import { StyleSheet, Text, View } from 'react-native';

import { useDependencies } from '@/core/DependenciesContext';
import { DIFFICULTIES } from '@/features/exercises/domain/types';
import { currentLevel, earnedStars, MAX_STARS_PER_GAME, progressFor } from '@/features/progress/domain/progress';
import { useProgressSnapshot } from '@/features/progress/ui/useProgressSnapshot';
import { Screen } from '@/shared/ui/Screen';
import { ScreenHeader } from '@/shared/ui/ScreenHeader';
import { colors, fonts, fontSize, spacing } from '@/shared/ui/theme';

import type { Grade } from '../domain/grades';
import { CATEGORY_ICONS } from './categoryIcons';
import { categoryPalette } from './categoryPalette';
import { GameCard } from './GameCard';

interface CategoryScreenProps {
  readonly categoryId: string;
  /** Only the games of this school year; every game when undefined. */
  readonly grade?: Grade | undefined;
  readonly onSelectGame: (gameId: string) => void;
  readonly onBack: () => void;
}

export function CategoryScreen({ categoryId, grade, onSelectGame, onBack }: CategoryScreenProps) {
  const { catalog } = useDependencies();
  const { snapshot } = useProgressSnapshot();
  const category = catalog.findCategory(categoryId);

  if (!category) {
    return (
      <Screen>
        <ScreenHeader title="Oups" onBack={onBack} />
        <Text style={styles.message}>Cette catégorie n’existe pas.</Text>
      </Screen>
    );
  }

  const palette = categoryPalette[category.id];
  const Icon = CATEGORY_ICONS[category.id];

  return (
    <Screen scrollable background={palette.soft}>
      <ScreenHeader title={category.title} onBack={onBack} />
      <View style={styles.banner}>
        <Icon size={88} weight="duotone" color={palette.strong} />
      </View>
      <View style={styles.list}>
        {catalog.gamesIn(category.id, grade).map((game) => {
          const progress = progressFor(snapshot, game.id);
          return (
            <GameCard
              key={game.id}
              game={game}
              stars={earnedStars(progress)}
              maxStars={MAX_STARS_PER_GAME}
              level={currentLevel(progress)}
              levels={DIFFICULTIES.length}
              onPress={() => onSelectGame(game.id)}
            />
          );
        })}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  banner: { alignItems: 'center' },
  list: { gap: spacing.md },
  message: { fontFamily: fonts.body, fontSize: fontSize.body, color: colors.ink, textAlign: 'center' },
});
