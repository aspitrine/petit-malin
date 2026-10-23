import type { IconProps } from 'phosphor-react-native';
import type { ComponentType } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, fonts, fontSize, MIN_TOUCH_SIZE, radius, spacing } from './theme';

export type ButtonVariant = 'primary' | 'success' | 'warning' | 'danger' | 'neutral';

const VARIANTS: Record<ButtonVariant, { face: string; edge: string; text: string }> = {
  primary: { face: colors.primary, edge: colors.primaryDark, text: colors.surface },
  success: { face: colors.success, edge: '#1F7D50', text: colors.surface },
  warning: { face: colors.warning, edge: '#B87510', text: colors.surface },
  danger: { face: colors.danger, edge: '#B53A31', text: colors.surface },
  neutral: { face: colors.surface, edge: colors.line, text: colors.ink },
};

const EDGE = 6;

interface ButtonProps {
  readonly label: string;
  readonly onPress: () => void;
  readonly icon?: ComponentType<IconProps>;
  readonly variant?: ButtonVariant;
  readonly disabled?: boolean;
  readonly accessibilityLabel?: string;
}

/** Chunky "candy" button: a coloured face on a darker edge that sinks when pressed. */
export function Button({
  label,
  onPress,
  icon: Icon,
  variant = 'primary',
  disabled = false,
  accessibilityLabel,
}: ButtonProps) {
  const palette = VARIANTS[variant];
  return (
    <Pressable
      role="button"
      aria-label={accessibilityLabel ?? label}
      aria-disabled={disabled}
      disabled={disabled}
      onPress={onPress}
      style={[styles.edge, { backgroundColor: palette.edge }, disabled && styles.disabled]}
    >
      {({ pressed }) => (
        <View style={[styles.face, { backgroundColor: palette.face }, pressed && styles.pressed]}>
          {Icon ? <Icon size={26} weight="bold" color={palette.text} /> : null}
          <Text style={[styles.label, { color: palette.text }]}>{label}</Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  edge: { borderRadius: radius.lg, paddingBottom: EDGE },
  face: {
    minHeight: MIN_TOUCH_SIZE,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  pressed: { transform: [{ translateY: EDGE - 2 }] },
  disabled: { opacity: 0.45 },
  label: { fontFamily: fonts.display, fontSize: fontSize.lead },
});
