import { useEffect, useState, type ReactNode } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform } from 'react-native';

/** Transforms run on the native thread on devices; the web has no native driver. */
export const NATIVE_DRIVER = Platform.OS !== 'web';

/** Easing curves as plain functions (the `Easing.*` members are unbound methods). */
export const quad = (t: number): number => t * t;
export const sine = (t: number): number => 1 - Math.cos((t * Math.PI) / 2);

// react-native-web returns nothing when the browser has no matchMedia.
function onReduceMotionChange(listener: (reduced: boolean) => void): { remove: () => void } | undefined {
  return AccessibilityInfo.addEventListener('reduceMotionChanged', listener);
}

/** Follows the system "reduce motion" setting: decorative movement is skipped when it is on. */
export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    let active = true;
    void AccessibilityInfo.isReduceMotionEnabled().then((value) => {
      if (active) setReduced(value);
    });
    const subscription = onReduceMotionChange(setReduced);
    return () => {
      active = false;
      subscription?.remove();
    };
  }, []);
  return reduced;
}

const BOB_MS = 1400;

/**
 * Keeps a character gently alive: it rises, leans and settles in a loop.
 * `phase` (0..1) offsets the loop so neighbours do not move in lockstep.
 */
export function Bobbing({
  children,
  phase = 0,
  amplitude = 4,
}: {
  children: ReactNode;
  phase?: number;
  amplitude?: number;
}) {
  const reduced = useReducedMotion();
  const progress = useState(() => new Animated.Value(0))[0];

  useEffect(() => {
    if (reduced) return undefined;
    const half = { duration: BOB_MS / 2, easing: Easing.inOut(sine), useNativeDriver: NATIVE_DRIVER };
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(progress, { ...half, toValue: 1 }),
        Animated.timing(progress, { ...half, toValue: 0 }),
      ]),
    );
    const start = setTimeout(() => loop.start(), (phase % 1) * BOB_MS);
    return () => {
      clearTimeout(start);
      loop.stop();
    };
  }, [progress, phase, reduced]);

  const translateY = progress.interpolate({ inputRange: [0, 1], outputRange: [0, -amplitude] });
  const rotate = progress.interpolate({ inputRange: [0, 1], outputRange: ['-2deg', '2deg'] });
  return <Animated.View style={{ transform: [{ translateY }, { rotate }] }}>{children}</Animated.View>;
}

export type Mood = 'idle' | 'happy' | 'sad';

/** Plays a little jump of joy (happy) or a head shake (sad) each time the mood is set. */
export function Reaction({ mood, children }: { mood: Mood; children: ReactNode }) {
  const jump = useState(() => new Animated.Value(0))[0];
  const shake = useState(() => new Animated.Value(0))[0];

  useEffect(() => {
    const animation = moodAnimation(mood, jump, shake);
    animation?.start();
    return () => animation?.stop();
  }, [mood, jump, shake]);

  const translateY = jump.interpolate({ inputRange: [0, 1], outputRange: [0, -18] });
  const scale = jump.interpolate({ inputRange: [0, 1], outputRange: [1, 1.08] });
  const translateX = shake.interpolate({ inputRange: [-1, 1], outputRange: [-8, 8] });
  return <Animated.View style={{ transform: [{ translateX }, { translateY }, { scale }] }}>{children}</Animated.View>;
}

const to = (value: Animated.Value, toValue: number, duration: number) =>
  Animated.timing(value, { toValue, duration, easing: Easing.out(quad), useNativeDriver: NATIVE_DRIVER });

function moodAnimation(mood: Mood, jump: Animated.Value, shake: Animated.Value): Animated.CompositeAnimation | null {
  switch (mood) {
    case 'idle':
      return null;
    case 'happy':
      return Animated.sequence([
        to(jump, 1, 160),
        Animated.spring(jump, { toValue: 0, friction: 3, tension: 120, useNativeDriver: NATIVE_DRIVER }),
        to(jump, 0.6, 140),
        Animated.spring(jump, { toValue: 0, friction: 4, tension: 120, useNativeDriver: NATIVE_DRIVER }),
      ]);
    case 'sad':
      return Animated.sequence([
        to(shake, -1, 70),
        to(shake, 1, 90),
        to(shake, -0.6, 90),
        to(shake, 0.4, 80),
        to(shake, 0, 70),
      ]);
  }
}
