import { Star, UserCircleGear } from 'phosphor-react-native';
import { StyleSheet, Text, View } from 'react-native';

import { useDependencies } from '@/core/DependenciesContext';
import { totalStars } from '@/features/progress/domain/progress';
import { useProgressSnapshot } from '@/features/progress/ui/useProgressSnapshot';
import { IconButton } from '@/shared/ui/IconButton';
import { Screen } from '@/shared/ui/Screen';
import { colors, fonts, fontSize, radius, shadows, spacing } from '@/shared/ui/theme';
import { PictureView } from '@/shared/visual/PictureView';

import type { CategoryId } from '../domain/types';
import { CategoryCard } from './CategoryCard';

export function gamesLabel(count: number): string {
  return `${count} ${count > 1 ? 'jeux' : 'jeu'}`;
}

interface HomeScreenProps {
  readonly onSelectCategory: (categoryId: CategoryId) => void;
  readonly onOpenParents: () => void;
}

export function HomeScreen({ onSelectCategory, onOpenParents }: HomeScreenProps) {
  const { catalog } = useDependencies();
  const { snapshot } = useProgressSnapshot();

  return (
    <Screen scrollable>
      <View style={styles.topBar}>
        <View style={styles.starChip}>
          <Star size={24} weight="fill" color={colors.star} />
          <Text style={styles.starCount}>{totalStars(snapshot)}</Text>
        </View>
        <IconButton
          icon={UserCircleGear}
          label="Espace parents"
          onPress={onOpenParents}
          size={52}
          color={colors.inkSoft}
        />
      </View>

      <View style={styles.hero}>
        <PictureView picture="owl" size={120} />
        <View style={styles.bubble}>
          <Text role="heading" style={styles.title}>
            Petit Malin
          </Text>
          <Text style={styles.subtitle}>À quoi veux-tu jouer aujourd'hui ?</Text>
        </View>
      </View>

      <View style={styles.list}>
        {catalog.playableCategories().map((category) => (
          <CategoryCard
            key={category.id}
            category={category}
            subtitle={gamesLabel(catalog.gamesIn(category.id).length)}
            onPress={() => onSelectCategory(category.id)}
          />
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  starChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    boxShadow: shadows.soft,
  },
  starCount: { fontFamily: fonts.display, fontSize: fontSize.lead, color: colors.ink },
  hero: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  bubble: {
    flex: 1,
    padding: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    boxShadow: shadows.soft,
  },
  title: { fontFamily: fonts.display, fontSize: fontSize.hero, color: colors.ink },
  subtitle: { fontFamily: fonts.body, fontSize: fontSize.body, color: colors.inkSoft },
  list: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
});
