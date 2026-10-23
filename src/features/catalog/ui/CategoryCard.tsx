import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, fonts, fontSize, radius, shadows, spacing } from '@/shared/ui/theme';

import type { Category } from '../domain/types';
import { CATEGORY_ICONS } from './categoryIcons';
import { categoryPalette } from './categoryPalette';

interface CategoryCardProps {
  readonly category: Category;
  readonly subtitle: string;
  readonly onPress: () => void;
}

export function CategoryCard({ category, subtitle, onPress }: CategoryCardProps) {
  const palette = categoryPalette[category.id];
  const Icon = CATEGORY_ICONS[category.id];
  return (
    <Pressable
      role="button"
      aria-label={category.title}
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        { backgroundColor: palette.strong, borderBottomColor: palette.dark },
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.iconBubble}>
        <Icon size={40} weight="duotone" color={palette.dark} />
      </View>
      <View style={styles.texts}>
        <Text style={styles.title}>{category.title}</Text>
        <Text style={styles.subtitle}>{subtitle}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '47%',
    flexGrow: 1,
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.sm,
    borderRadius: radius.lg,
    borderBottomWidth: 6,
    boxShadow: shadows.card,
  },
  pressed: { transform: [{ translateY: 3 }] },
  iconBubble: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  texts: { alignItems: 'center', gap: 2 },
  title: { fontFamily: fonts.display, fontSize: fontSize.lead, color: colors.surface, textAlign: 'center' },
  subtitle: { fontFamily: fonts.body, fontSize: fontSize.body - 2, color: colors.surface, opacity: 0.9 },
});
