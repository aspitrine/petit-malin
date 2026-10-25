import { useEffect, useState, type ReactNode } from 'react';
import { Animated, Easing, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { NATIVE_DRIVER, quad, useReducedMotion } from './motion';
import { tintPalette } from './theme';

/**
 * Grows from nothing with a little overshoot, `delay` ms after mounting.
 * Remount it (change its `key`) to play it again.
 */
export function PopIn({
  children,
  delay = 0,
  style,
}: {
  readonly children: ReactNode;
  readonly delay?: number;
  readonly style?: StyleProp<ViewStyle>;
}) {
  const reduced = useReducedMotion();
  const [progress] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (reduced) {
      progress.setValue(1);
      return undefined;
    }
    const animation = Animated.sequence([
      Animated.delay(delay),
      Animated.spring(progress, { toValue: 1, friction: 4, tension: 140, useNativeDriver: NATIVE_DRIVER }),
    ]);
    animation.start();
    return () => animation.stop();
  }, [progress, delay, reduced]);
  const scale = progress.interpolate({ inputRange: [0, 1], outputRange: [0.2, 1] });
  const opacity = progress.interpolate({ inputRange: [0, 0.3, 1], outputRange: [0, 1, 1], extrapolate: 'clamp' });
  return <Animated.View style={[style, { opacity, transform: [{ scale }] }]}>{children}</Animated.View>;
}

const CONFETTI_COLORS = Object.values(tintPalette).map((tint) => tint.fill);
const CONFETTI_MS = 1300;
const GRAVITY = 220;
/** Sample times of the flight, enough for a smooth parabola. */
const FLIGHT = [0, 0.25, 0.5, 0.75, 1];

export interface ConfettiPiece {
  readonly dx: number;
  readonly dy: number;
  readonly color: string;
  readonly spin: number;
  readonly round: boolean;
}

/** Pieces thrown in a fan upwards; deterministic so every burst looks the same (and tests can rely on it). */
export function confettiPieces(count: number, spread: number): ConfettiPiece[] {
  return Array.from({ length: count }, (_, index) => {
    const angle = -Math.PI / 2 + ((index / Math.max(1, count - 1)) * 2 - 1) * (Math.PI / 2.4);
    const reach = spread * (0.6 + ((index * 7) % 5) / 10);
    return {
      dx: Math.cos(angle) * reach,
      dy: Math.sin(angle) * reach,
      color: CONFETTI_COLORS[index % CONFETTI_COLORS.length] ?? '#FFC93C',
      spin: (index % 2 === 0 ? 1 : -1) * (240 + (index % 3) * 120),
      round: index % 3 === 0,
    };
  });
}

/** A burst of confetti from the middle of its parent; it ignores touches. Hidden when motion is reduced. */
export function Confetti({ count = 22, spread = 150 }: { readonly count?: number; readonly spread?: number }) {
  const reduced = useReducedMotion();
  const [progress] = useState(() => new Animated.Value(0));
  const [pieces] = useState(() => confettiPieces(count, spread));
  useEffect(() => {
    if (reduced) return undefined;
    const animation = Animated.timing(progress, {
      toValue: 1,
      duration: CONFETTI_MS,
      easing: Easing.out(quad),
      useNativeDriver: NATIVE_DRIVER,
    });
    animation.start();
    return () => animation.stop();
  }, [progress, reduced]);
  if (reduced) return null;
  const opacity = progress.interpolate({ inputRange: [0, 0.75, 1], outputRange: [1, 1, 0] });
  return (
    <View testID="confetti" pointerEvents="none" style={styles.layer}>
      {pieces.map((piece, index) => {
        const translateX = progress.interpolate({ inputRange: [0, 1], outputRange: [0, piece.dx] });
        // Thrown up, then gravity pulls the piece down: y(t) = dy·t + g·t².
        const translateY = progress.interpolate({
          inputRange: FLIGHT,
          outputRange: FLIGHT.map((t) => piece.dy * t + GRAVITY * t * t),
        });
        const rotate = progress.interpolate({ inputRange: [0, 1], outputRange: ['0deg', `${piece.spin}deg`] });
        return (
          <Animated.View
            key={index}
            style={[
              styles.piece,
              piece.round && styles.round,
              { backgroundColor: piece.color, opacity, transform: [{ translateX }, { translateY }, { rotate }] },
            ]}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  layer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 20,
  },
  piece: { position: 'absolute', width: 10, height: 14, borderRadius: 2 },
  round: { width: 11, height: 11, borderRadius: 6 },
});
