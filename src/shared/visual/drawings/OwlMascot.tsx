import { useEffect, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, View, type ViewStyle } from 'react-native';
import Svg, { Circle, Ellipse, Path, Rect } from 'react-native-svg';

import { NATIVE_DRIVER, sine, useReducedMotion } from '@/shared/ui/motion';

import { INK, OUTLINE } from './palette';

const FEATHERS = '#7A5CC7';
const DARK = '#5A3FA8';
const CREAM = '#F6E7C8';
const BEAK = '#FF9840';

const BLINK_EVERY_MS = 3200;
const FLOAT_MS = 1600;
const TILT_MS = 2600;

const timing = (value: Animated.Value, toValue: number, duration: number) =>
  Animated.timing(value, { toValue, duration, easing: Easing.inOut(sine), useNativeDriver: NATIVE_DRIVER });

/** A wing, drawn in its own box so it can flap around its shoulder. */
function Wing({ mirrored }: { readonly mirrored: boolean }) {
  return (
    <Svg width="100%" height="100%" viewBox="0 0 20 34">
      <Path
        d={mirrored ? 'M2 2 Q20 8 16 32 Q4 26 2 2 Z' : 'M18 2 Q0 8 4 32 Q16 26 18 2 Z'}
        fill={DARK}
        stroke={INK}
        strokeWidth={2.4}
        strokeLinejoin="round"
      />
    </Svg>
  );
}

/**
 * Petit Malin's owl: it floats, blinks, tilts its head and waves a wing when touched.
 * Every loop stops when the system asks to reduce motion.
 */
export function OwlMascot({ size }: { readonly size: number }) {
  const reduced = useReducedMotion();
  const [float] = useState(() => new Animated.Value(0));
  const [blink] = useState(() => new Animated.Value(1));
  const [tilt] = useState(() => new Animated.Value(0));
  const [wave] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (reduced) return undefined;
    const loops = [
      Animated.loop(Animated.sequence([timing(float, 1, FLOAT_MS / 2), timing(float, 0, FLOAT_MS / 2)])),
      Animated.loop(Animated.sequence([Animated.delay(BLINK_EVERY_MS), timing(blink, 0.1, 90), timing(blink, 1, 110)])),
      Animated.loop(
        Animated.sequence([
          Animated.delay(TILT_MS),
          timing(tilt, 1, 400),
          Animated.delay(700),
          timing(tilt, 0, 400),
          Animated.delay(TILT_MS),
          timing(tilt, -1, 400),
          Animated.delay(700),
          timing(tilt, 0, 400),
        ]),
      ),
    ];
    for (const loop of loops) loop.start();
    return () => {
      for (const loop of loops) loop.stop();
    };
  }, [reduced, float, blink, tilt]);
  const hello = () => {
    if (reduced) return;
    Animated.sequence([
      timing(wave, 1, 140),
      timing(wave, 0.3, 120),
      timing(wave, 1, 120),
      timing(wave, 0, 160),
    ]).start();
  };
  const unit = size / 100;
  const box = (left: number, top: number, width: number, height: number): ViewStyle => ({
    position: 'absolute',
    left: left * unit,
    top: top * unit,
    width: width * unit,
    height: height * unit,
  });
  const translateY = float.interpolate({ inputRange: [0, 1], outputRange: [0, -4 * unit] });
  const rotate = tilt.interpolate({ inputRange: [-1, 1], outputRange: ['-8deg', '8deg'] });
  const flap = wave.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '-70deg'] });
  return (
    <Pressable role="img" aria-label="Le hibou Petit Malin" onPress={hello} style={{ width: size, height: size }}>
      <Svg width={size} height={size} viewBox="0 0 100 100" style={StyleSheet.absoluteFill}>
        <Rect x={4} y={88} width={92} height={7} rx={3.5} fill="#A9643A" stroke={INK} strokeWidth={2.4} />
      </Svg>
      <Animated.View testID="owl" style={[StyleSheet.absoluteFill, { transform: [{ translateY }] }]}>
        <Svg width={size} height={size} viewBox="0 0 100 100" style={StyleSheet.absoluteFill}>
          <Ellipse cx={50} cy={64} rx={27} ry={25} fill={FEATHERS} stroke={INK} strokeWidth={OUTLINE} />
          <Ellipse cx={50} cy={70} rx={16} ry={15} fill={CREAM} />
          <Path
            d="M43 66 Q46 69 49 66 M51 66 Q54 69 57 66 M46 73 Q49 76 52 73 M48 79 Q50 81 52 79"
            stroke={DARK}
            strokeWidth={1.6}
            fill="none"
            strokeLinecap="round"
          />
          <Path d="M40 87 l-3 4 M43 87 v4 M46 87 l3 4" stroke={BEAK} strokeWidth={2.6} strokeLinecap="round" />
          <Path d="M54 87 l-3 4 M57 87 v4 M60 87 l3 4" stroke={BEAK} strokeWidth={2.6} strokeLinecap="round" />
        </Svg>
        <View style={box(74, 50, 14, 26)}>
          <Wing mirrored />
        </View>
        <Animated.View
          testID="owl-wing"
          style={[box(12, 50, 14, 26), { transformOrigin: 'top right', transform: [{ rotate: flap }] }]}
        >
          <Wing mirrored={false} />
        </Animated.View>
        <Animated.View style={[box(14, 4, 72, 52), { transformOrigin: 'bottom', transform: [{ rotate }] }]}>
          <Svg width="100%" height="100%" viewBox="0 0 72 52">
            <Path
              d="M10 18 L8 2 L22 10 Z M62 18 L64 2 L50 10 Z"
              fill={DARK}
              stroke={INK}
              strokeWidth={2.4}
              strokeLinejoin="round"
            />
            <Ellipse cx={36} cy={28} rx={33} ry={23} fill={FEATHERS} stroke={INK} strokeWidth={OUTLINE} />
            <Circle cx={23} cy={27} r={14} fill={CREAM} />
            <Circle cx={49} cy={27} r={14} fill={CREAM} />
            <Circle cx={23} cy={27} r={9.5} fill="#FFFFFF" stroke={INK} strokeWidth={2} />
            <Circle cx={49} cy={27} r={9.5} fill="#FFFFFF" stroke={INK} strokeWidth={2} />
            <Circle cx={25} cy={28} r={5} fill={INK} />
            <Circle cx={47} cy={28} r={5} fill={INK} />
            <Circle cx={26.6} cy={26} r={1.7} fill="#FFFFFF" />
            <Circle cx={48.6} cy={26} r={1.7} fill="#FFFFFF" />
            <Path d="M31 36 L41 36 L36 44 Z" fill={BEAK} stroke={INK} strokeWidth={2} strokeLinejoin="round" />
          </Svg>
          {[23, 49].map((x) => (
            <Animated.View
              key={x}
              testID="owl-eyelid"
              style={[
                box(x - 10.5, 16.5, 21, 21),
                { borderRadius: 10.5 * unit, backgroundColor: FEATHERS, transformOrigin: 'top' },
                { transform: [{ scaleY: blink.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }) }] },
              ]}
            />
          ))}
        </Animated.View>
      </Animated.View>
    </Pressable>
  );
}
