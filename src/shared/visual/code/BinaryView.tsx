import { useEffect, useState } from 'react';
import { Animated, Text, View } from 'react-native';
import Svg, { Circle, Rect } from 'react-native-svg';

import { NATIVE_DRIVER, useReducedMotion } from '@/shared/ui/motion';
import { colors, fonts, tintPalette } from '@/shared/ui/theme';

const CARD_W = 30;
const CARD_H = 40;
const GAP = 5;

/** Dots of a card worth `value`, laid out in a near-square grid inside the card. */
export function dotPositions(value: number): { x: number; y: number }[] {
  const cols = Math.ceil(Math.sqrt(value));
  const rows = Math.ceil(value / cols);
  const step = Math.min((CARD_W - 6) / cols, (CARD_H - 8) / rows);
  const left = (CARD_W - step * (cols - 1)) / 2;
  const top = (CARD_H - step * (rows - 1)) / 2;
  return Array.from({ length: value }, (_, index) => ({
    x: left + (index % cols) * step,
    y: top + Math.floor(index / cols) * step,
  }));
}

function Card({ on, value, scale }: { readonly on: boolean; readonly value: number; readonly scale: number }) {
  const [angle] = useState(() => new Animated.Value(on ? 0 : 180));
  const reduced = useReducedMotion();
  useEffect(() => {
    if (reduced) {
      angle.setValue(on ? 0 : 180);
      return undefined;
    }
    const animation = Animated.timing(angle, { toValue: on ? 0 : 180, duration: 400, useNativeDriver: NATIVE_DRIVER });
    animation.start();
    return () => animation.stop();
  }, [angle, on, reduced]);
  const rotateY = angle.interpolate({ inputRange: [0, 180], outputRange: ['0deg', '180deg'] });
  return (
    <View testID={on ? 'binary-card-up' : 'binary-card-down'} style={{ width: CARD_W * scale }}>
      <Animated.View
        testID={`binary-card-motion-${value}`}
        style={{ width: CARD_W * scale, height: CARD_H * scale, transform: [{ perspective: 500 }, { rotateY }] }}
      >
        <View style={{ position: 'absolute', backfaceVisibility: 'hidden' }}>
          <Svg width={CARD_W * scale} height={CARD_H * scale} viewBox={`0 0 ${CARD_W} ${CARD_H}`}>
            <Rect
              x={1}
              y={1}
              width={CARD_W - 2}
              height={CARD_H - 2}
              rx={4}
              fill={colors.surface}
              stroke={colors.ink}
              strokeWidth={1.4}
            />
            {dotPositions(value).map((dot, index) => (
              <Circle key={index} cx={dot.x} cy={dot.y} r={value > 8 ? 1.9 : 2.6} fill={colors.ink} />
            ))}
          </Svg>
        </View>
        <View style={{ position: 'absolute', backfaceVisibility: 'hidden', transform: [{ rotateY: '180deg' }] }}>
          <Svg width={CARD_W * scale} height={CARD_H * scale} viewBox={`0 0 ${CARD_W} ${CARD_H}`}>
            <Rect
              x={1}
              y={1}
              width={CARD_W - 2}
              height={CARD_H - 2}
              rx={4}
              fill={tintPalette.blue.fill}
              stroke={tintPalette.blue.shade}
              strokeWidth={1.4}
            />
          </Svg>
        </View>
      </Animated.View>
      <Text
        style={{
          fontFamily: fonts.display,
          color: colors.inkSoft,
          fontSize: 11 * scale,
          textAlign: 'center',
          paddingTop: 3 * scale,
        }}
      >
        {value}
      </Text>
    </View>
  );
}

/** Cards physically turn over as bits change; their values stay fixed underneath. */
export function BinaryView({ bits, size }: { readonly bits: readonly boolean[]; readonly size: number }) {
  const width = Math.max(1, bits.length * CARD_W + (bits.length - 1) * GAP + 4);
  const scale = (size * 2.4) / width;
  return (
    <View
      testID="binary"
      style={{ flexDirection: 'row', gap: GAP * scale, padding: 2 * scale, height: (CARD_H + 18) * scale }}
    >
      {bits.map((on, index) => (
        <Card key={index} on={on} value={2 ** (bits.length - 1 - index)} scale={scale} />
      ))}
    </View>
  );
}
