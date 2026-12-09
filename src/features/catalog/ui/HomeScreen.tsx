import { Star, UserCircle, UserCircleGear } from 'phosphor-react-native';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useDependencies } from '@/core/DependenciesContext';
import type { ChildProfile } from '@/features/profiles/domain/profiles';
import { useProfiles } from '@/features/profiles/ui/useProfiles';
import { useProgressSnapshot } from '@/features/progress/ui/useProgressSnapshot';
import { Button } from '@/shared/ui/Button';
import { IconButton } from '@/shared/ui/IconButton';
import { ModalCard } from '@/shared/ui/ModalCard';
import { Screen } from '@/shared/ui/Screen';
import { colors, fonts, fontSize, radius, shadows, spacing } from '@/shared/ui/theme';
import { OwlMascot } from '@/shared/visual/drawings/OwlMascot';

import { GRADES, type Grade } from '../domain/grades';
import { catalogStars } from '../domain/levels';
import type { CategoryId } from '../domain/types';
import { CategoryCard } from './CategoryCard';

export function gamesLabel(count: number): string {
  return `${count} ${count > 1 ? 'jeux' : 'jeu'}`;
}

interface HomeScreenProps {
  /** `grade` is set when the child picked a school year. */
  readonly onSelectCategory: (categoryId: CategoryId, grade?: Grade) => void;
  readonly onOpenParents: () => void;
  readonly onOpenProfiles?: () => void;
}

export function HomeScreen({ onSelectCategory, onOpenParents, onOpenProfiles }: HomeScreenProps) {
  const { catalog } = useDependencies();
  const { snapshot } = useProgressSnapshot();
  const { profiles, child } = useProfiles();
  const [selection, setSelection] = useState<{
    readonly profile: ChildProfile;
    readonly grade: Grade | undefined;
  } | null>(null);
  const grade = selection?.profile === child ? selection.grade : (child.grade ?? undefined);
  const [profileError, setProfileError] = useState(false);
  const [profileMenu, setProfileMenu] = useState(false);
  const selectGrade = (value: Grade | undefined) => {
    setSelection({ profile: child, grade: value });
    setProfileError(false);
    void profiles.update(child.id, child.name, value ?? null).catch(() => {
      setSelection(null);
      setProfileError(true);
    });
  };
  const chip = (label: string, value: Grade | undefined) => {
    const selected = value === grade;
    return (
      <Pressable
        key={label}
        role="radio"
        aria-label={value === undefined ? 'Toutes les classes' : `Classe de ${label}`}
        aria-checked={selected}
        onPress={() => selectGrade(value)}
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
          <Text style={styles.starCount}>{catalogStars(catalog.allGames(), snapshot)}</Text>
        </View>
        {onOpenProfiles ? (
          <Pressable
            role="button"
            aria-label={`Profil : ${child.name}`}
            onPress={() => setProfileMenu(true)}
            style={styles.profileChip}
          >
            <UserCircle size={30} weight="duotone" color={colors.primary} />
            <Text numberOfLines={1} style={styles.profileName}>
              {child.name}
            </Text>
          </Pressable>
        ) : (
          <IconButton
            icon={UserCircleGear}
            label="Espace parents"
            onPress={onOpenParents}
            size={52}
            color={colors.inkSoft}
          />
        )}
      </View>

      {profileError ? (
        <Text role="alert" style={styles.subtitle}>
          La classe n’a pas pu être enregistrée. Réessaie.
        </Text>
      ) : null}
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
      <ModalCard label="Profil et espace parents" visible={profileMenu} onClose={() => setProfileMenu(false)}>
        <Text style={styles.subtitle}>
          {child.name} · {child.grade ?? 'Toutes les classes'}
        </Text>
        {onOpenProfiles ? (
          <Button
            label="Changer d’enfant"
            icon={UserCircle}
            onPress={() => {
              setProfileMenu(false);
              onOpenProfiles();
            }}
          />
        ) : null}
        <Button
          label="Espace parents"
          icon={UserCircleGear}
          variant="neutral"
          onPress={() => {
            setProfileMenu(false);
            onOpenParents();
          }}
        />
      </ModalCard>
    </Screen>
  );
}

const styles = StyleSheet.create({
  profileChip: {
    maxWidth: '65%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: 52,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
  },
  profileName: { flexShrink: 1, fontFamily: fonts.displayMedium, fontSize: fontSize.body, color: colors.ink },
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
