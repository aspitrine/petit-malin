import type { IconProps } from 'phosphor-react-native';
import type { ComponentType } from 'react';
import { Pressable, StyleSheet } from 'react-native';

import { colors, MIN_TOUCH_SIZE, shadows } from './theme';

interface IconButtonProps {
  readonly icon: ComponentType<IconProps>;
  readonly label: string;
  readonly onPress: () => void;
  readonly color?: string;
  readonly background?: string;
  readonly size?: number;
  readonly disabled?: boolean;
}

export function IconButton({
  icon: Icon,
  label,
  onPress,
  color = colors.ink,
  background = colors.surface,
  size = MIN_TOUCH_SIZE,
  disabled = false,
}: IconButtonProps) {
  return (
    <Pressable
      role="button"
      aria-label={label}
      aria-disabled={disabled}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { width: size, height: size, borderRadius: size / 2, backgroundColor: background },
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}
    >
      <Icon size={size * 0.48} weight="bold" color={color} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { alignItems: 'center', justifyContent: 'center', boxShadow: shadows.soft },
  pressed: { transform: [{ scale: 0.92 }] },
  disabled: { opacity: 0.4 },
});
