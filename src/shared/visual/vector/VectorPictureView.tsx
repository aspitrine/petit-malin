import { useEffect, useState, type ReactNode } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import Svg from 'react-native-svg';

import { NATIVE_DRIVER, useReducedMotion } from '@/shared/ui/motion';

import { INK } from '../drawings/palette';

/** Turns a colour into what is painted: itself, or ink for a shadow. */
export type Paint = (color: string) => string;

/**
 * How a part moves, in a loop. Pivots are in the 100×100 canvas.
 * - swing: rocks around a pivot (tail, leaf, ears);
 * - blink: closes for an instant (eyes);
 * - spin: turns around a pivot (wheels, sun rays);
 * - pulse: breathes around a pivot;
 * - hop: jumps up and down by `height` canvas units (a negative height falls, like rain);
 * - flap: folds sideways around a pivot (wings, bellows).
 */
export type Motion =
  | { readonly kind: 'swing'; readonly pivot: Pivot; readonly degrees: number; readonly ms: number }
  | { readonly kind: 'blink'; readonly pivot: Pivot; readonly ms: number }
  | { readonly kind: 'spin'; readonly pivot: Pivot; readonly ms: number }
  | { readonly kind: 'pulse'; readonly pivot: Pivot; readonly amount: number; readonly ms: number }
  | { readonly kind: 'hop'; readonly height: number; readonly ms: number }
  | { readonly kind: 'flap'; readonly pivot: Pivot; readonly amount: number; readonly ms: number };

export interface Pivot {
  readonly x: number;
  readonly y: number;
}

export interface VectorPart {
  readonly draw: (paint: Paint) => ReactNode;
  readonly motion?: Motion;
}

/** A picture drawn in code on a 100×100 canvas: parts stacked bottom to top, each with its own motion. */
export interface VectorPicture {
  readonly parts: readonly VectorPart[];
  /** Moves the whole picture (on top of the parts' own motions). */
  readonly motion?: Motion;
}

/** Plays a 0 → 1 loop, or stays at 0 when motion is reduced (every motion is then at rest). */
function useLoop(ms: number | undefined): Animated.Value {
  const reduced = useReducedMotion();
  const [value] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (ms === undefined || reduced) return undefined;
    const loop = Animated.loop(
      Animated.timing(value, {
        toValue: 1,
        duration: ms,
        easing: (progress: number) => progress,
        useNativeDriver: NATIVE_DRIVER,
      }),
    );
    loop.start();
    return () => {
      loop.stop();
      value.setValue(0);
    };
  }, [ms, reduced, value]);
  return value;
}

const origin = (pivot: Pivot): string => `${pivot.x}% ${pivot.y}%`;

/** Transform and origin of a motion at loop position `t`; the identity at t = 0. */
export function motionStyle(motion: Motion, t: Animated.Value, size: number) {
  switch (motion.kind) {
    case 'swing':
      return {
        transformOrigin: origin(motion.pivot),
        transform: [
          {
            rotate: t.interpolate({
              inputRange: [0, 0.25, 0.5, 0.75, 1],
              outputRange: ['0deg', `${motion.degrees}deg`, '0deg', `${-motion.degrees}deg`, '0deg'],
            }),
          },
        ],
      };
    case 'blink':
      return {
        transformOrigin: origin(motion.pivot),
        transform: [{ scaleY: t.interpolate({ inputRange: [0, 0.92, 0.96, 1], outputRange: [1, 1, 0.1, 1] }) }],
      };
    case 'spin':
      return {
        transformOrigin: origin(motion.pivot),
        transform: [{ rotate: t.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] }) }],
      };
    case 'pulse':
      return {
        transformOrigin: origin(motion.pivot),
        transform: [{ scale: t.interpolate({ inputRange: [0, 0.5, 1], outputRange: [1, 1 + motion.amount, 1] }) }],
      };
    case 'flap':
      return {
        transformOrigin: origin(motion.pivot),
        transform: [{ scaleX: t.interpolate({ inputRange: [0, 0.5, 1], outputRange: [1, 1 - motion.amount, 1] }) }],
      };
    case 'hop':
      return {
        transform: [
          {
            translateY: t.interpolate({
              inputRange: [0, 0.3, 0.5, 0.7, 1],
              outputRange: [0, (-motion.height * size) / 100, (-motion.height * size) / 100, 0, 0],
            }),
          },
        ],
      };
  }
}

function Layer({ part, size, paint }: { readonly part: VectorPart; readonly size: number; readonly paint: Paint }) {
  const t = useLoop(part.motion?.ms);
  return (
    <Animated.View
      pointerEvents="none"
      style={[StyleSheet.absoluteFill, part.motion && motionStyle(part.motion, t, size)]}
    >
      <Svg width={size} height={size} viewBox="0 0 100 100">
        {part.draw(paint)}
      </Svg>
    </Animated.View>
  );
}

const asIs: Paint = (color) => color;
const inked: Paint = () => INK;

export function VectorPictureView({
  picture,
  size,
  silhouette = false,
  testID,
}: {
  readonly picture: VectorPicture;
  readonly size: number;
  readonly silhouette?: boolean;
  readonly testID: string;
}) {
  const t = useLoop(picture.motion?.ms);
  const paint = silhouette ? inked : asIs;
  return (
    <View testID={testID} style={{ width: size, height: size }}>
      <Animated.View style={[StyleSheet.absoluteFill, picture.motion && motionStyle(picture.motion, t, size)]}>
        {picture.parts.map((part, index) => (
          <Layer key={index} part={part} size={size} paint={paint} />
        ))}
      </Animated.View>
    </View>
  );
}
