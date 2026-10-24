import { Star, UserCircleGear } from 'phosphor-react-native';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useDependencies } from '@/core/DependenciesContext';
import { totalStars } from '@/features/progress/domain/progress';
import { useProgressSnapshot } from '@/features/progress/ui/useProgressSnapshot';
import { IconButton } from '@/shared/ui/IconButton';
import { Screen } from '@/shared/ui/Screen';
import { colors, fonts, fontSize, radius, shadows, spacing } from '@/shared/ui/theme';
import { OwlMascot } from '@/shared/visual/drawings/OwlMascot';

import { GRADES, type Grade } from '../domain/grades';
import type { CategoryId } from '../domain/types';
import { CategoryCard } from './CategoryCard';

export function gamesLabel(count: number): string {
  return `${count} ${count > 1 ? 'jeux' : 'jeu'}`;
}

interface HomeScreenProps {
  /** `grade` is set when the child picked a school year. */
  readonly onSelectCategory: (categoryId: CategoryId, grade?: Grade) => void;
  readonly onOpenParents: () => void;
}

export function HomeScreen({ onSelectCategory, onOpenParents }: HomeScreenProps) {
  const { catalog } = useDependencies();
  const { snapshot } = useProgressSnapshot();
  const [grade, setGrade] = useState<Grade | undefined>(undefined);
  const chip = (label: string, value: Grade | undefined) => {
    const selected = value === grade;
    return (
      <Pressable
        key={label}
        role="radio"
        aria-label={value === undefined ? 'Toutes les classes' : `Classe de ${label}`}
        aria-checked={selected}
        onPress={() => setGrade(value)}
        style={[styles.gradeChip, selected && styles.gradeChipSelected]}
      >
        <Text style={[styles.gradeLabel, selected && styles.gradeLabelSelected]}>{label}</Text>
      </Pressable>
    );
  };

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
        <OwlMascot size={120} />
        <View style={styles.bubble}>
          <Text role="heading" style={styles.title}>
            Petit Malin
          </Text>
          <Text style={styles.subtitle}>À quoi veux-tu jouer aujourd'hui ?</Text>
        </View>
      </View>

      <View role="radiogroup" aria-label="Classe" style={styles.grades}>
        {chip('Tous', undefined)}
        {GRADES.map((value) => chip(value, value))}
      </View>

      <View style={styles.list}>
        {catalog.playableCategories(grade).map((category) => (
          <CategoryCard
            key={category.id}
            category={category}
            subtitle={gamesLabel(catalog.gamesIn(category.id, grade).length)}
            onPress={() => onSelectCategory(category.id, grade)}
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
  grades: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  gradeChip: {
    minWidth: 48,
    minHeight: 44,
    paddingHorizontal: spacing.md,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    boxShadow: shadows.soft,
  },
  gradeChipSelected: { backgroundColor: colors.ink },
  gradeLabel: { fontFamily: fonts.display, fontSize: fontSize.body, color: colors.ink },
  gradeLabelSelected: { color: colors.surface },
});
