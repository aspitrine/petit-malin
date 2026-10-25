import { useEffect, useState, type ReactNode } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';

import { NATIVE_DRIVER, useReducedMotion } from '@/shared/ui/motion';
import { colors, fonts, fontSize, MIN_TOUCH_SIZE, radius, spacing } from '@/shared/ui/theme';

export const logicStyles = StyleSheet.create({
  root: { alignSelf: 'stretch', alignItems: 'center', gap: spacing.md },
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: spacing.sm },
  active: { backgroundColor: colors.warningSoft, borderColor: colors.warning },
});

/** The coloured stage every logic game is played on. */
export function Scene({
  color,
  height,
  children,
}: {
  readonly color: string;
  readonly height: number;
  readonly children: ReactNode;
}) {
  return <View style={[styles.scene, { backgroundColor: color, height }]}>{children}</View>;
}

/** One short line under the scene, read by screen readers when it changes. */
export function Hint({ children }: { readonly children: string }) {
  return (
    <Text accessibilityLiveRegion="polite" style={styles.hint} numberOfLines={2}>
      {children}
    </Text>
  );
}

export function Tile({
  label,
  children,
  onPress,
  selected = false,
  disabled = false,
  size = MIN_TOUCH_SIZE,
}: {
  readonly label: string;
  readonly children: ReactNode;
  readonly onPress: () => void;
  readonly selected?: boolean;
  readonly disabled?: boolean;
  readonly size?: number;
}) {
  return (
    <Pressable
      role="button"
      aria-label={label}
      aria-pressed={selected}
      aria-disabled={disabled}
      disabled={disabled}
      onPress={onPress}
      style={[
        styles.tile,
        { minWidth: size, minHeight: size },
        selected && logicStyles.active,
        disabled && !selected && styles.disabled,
      ]}
    >
      {children}
    </Pressable>
  );
}

/** Glides a drawing to its new place; with reduced motion it jumps there. */
export function MovingSprite({
  x = 0,
  y = 0,
  scale = 1,
  duration = 280,
  from,
  children,
}: {
  readonly x?: number;
  readonly y?: number;
  readonly scale?: number;
  readonly duration?: number;
  /** Where the sprite appears before travelling to (x, y); by default it appears in place. */
  readonly from?: { readonly x: number; readonly y: number };
  readonly children: ReactNode;
}) {
  const reduced = useReducedMotion();
  const position = useState(() => new Animated.ValueXY(from ?? { x, y }))[0];
  const size = useState(() => new Animated.Value(scale))[0];
  useEffect(() => {
    if (reduced) {
      position.setValue({ x, y });
      size.setValue(scale);
      return undefined;
    }
    const config = { duration, useNativeDriver: NATIVE_DRIVER };
    const animation = Animated.parallel([
      Animated.timing(position, { ...config, toValue: { x, y } }),
      Animated.timing(size, { ...config, toValue: scale }),
    ]);
    animation.start();
    return () => animation.stop();
  }, [x, y, scale, duration, reduced, position, size]);
  return (
    <Animated.View style={{ transform: [{ translateX: position.x }, { translateY: position.y }, { scale: size }] }}>
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  scene: { alignSelf: 'stretch', borderRadius: radius.lg, overflow: 'hidden', alignItems: 'center' },
  hint: {
    alignSelf: 'stretch',
    minHeight: 48,
    fontFamily: fonts.displayMedium,
    fontSize: fontSize.body,
    color: colors.ink,
    textAlign: 'center',
  },
  tile: {
    borderWidth: 2,
    borderColor: colors.line,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    padding: spacing.xs,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabled: { opacity: 0.45 },
});
