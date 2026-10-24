import { useEffect, useState } from 'react';
import { Animated, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { AnimatedPosition } from '@/shared/ui/AnimatedPosition';
import { NATIVE_DRIVER, useReducedMotion } from '@/shared/ui/motion';
import { colors, fonts, tintPalette } from '@/shared/ui/theme';

import type { VariableBox, VariableMarble } from '../visual';

function Marble({ marble, scale }: { readonly marble: VariableMarble; readonly scale: number }) {
  const [opacity] = useState(() => new Animated.Value(marble.status === 'inside' ? 1 : 0));
  const reduced = useReducedMotion();
  const inside = marble.status === 'inside';
  useEffect(() => {
    if (reduced) {
      opacity.setValue(inside ? 1 : 0);
      return undefined;
    }
    const animation = Animated.timing(opacity, {
      toValue: inside ? 1 : 0,
      duration: inside ? 120 : 400,
      useNativeDriver: NATIVE_DRIVER,
    });
    animation.start();
    return () => animation.stop();
  }, [opacity, inside, reduced]);
  const x = marble.box * 124 + 12 + (marble.index % 7) * 12;
  const y = inside ? 36 + Math.floor(marble.index / 7) * 12 : marble.status === 'reserve' ? -14 : 112;
  return (
    <AnimatedPosition x={x * scale} y={y * scale}>
      <Animated.View testID={`marble-${marble.id}-${marble.status}`} style={{ opacity }}>
        <Svg width={10 * scale} height={10 * scale} viewBox="0 0 10 10">
          <Circle cx={5} cy={5} r={4.5} fill={tintPalette.blue.fill} />
          <Circle cx={3.5} cy={3.5} r={1.4} fill="white" />
        </Svg>
      </Animated.View>
    </AnimatedPosition>
  );
}

export function VariablesView({
  boxes,
  marbles,
  size,
}: {
  readonly boxes: readonly VariableBox[];
  readonly marbles: readonly VariableMarble[];
  readonly size: number;
}) {
  const scale = (size * 2.6) / Math.max(124, boxes.length * 124);
  return (
    <View
      testID="variables-stage"
      style={{ width: boxes.length * 124 * scale, height: 115 * scale, overflow: 'hidden' }}
    >
      {boxes.map((box, index) => (
        <View key={box.name} style={{ position: 'absolute', left: index * 124 * scale, top: 0, width: 112 * scale }}>
          <Text
            style={{ fontFamily: fonts.displayMedium, fontSize: 14 * scale, textAlign: 'center', color: colors.ink }}
          >
            {box.name} = {box.value}
          </Text>
          <View
            style={{
              top: 10 * scale,
              height: 68 * scale,
              borderWidth: 2,
              borderTopWidth: 0,
              borderColor: '#BE9761',
              backgroundColor: '#FFF7E8',
              borderRadius: 8,
            }}
          />
        </View>
      ))}
      {marbles.map((marble) => (
        <Marble key={marble.id} marble={marble} scale={scale} />
      ))}
    </View>
  );
}
