import Svg, { Circle, Path } from 'react-native-svg';

import { INK } from './palette';

/** A grey boulder: the robot cannot roll over it. */
export function RockDrawing({ size }: { readonly size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 40 40" testID="rock">
      <Path
        d="M5 30 Q4 18 13 12 Q20 6 28 11 Q37 16 35 29 Q34 35 20 35 Q6 35 5 30 Z"
        fill="#9C97AE"
        stroke={INK}
        strokeWidth={2.5}
      />
      <Path d="M14 18 Q18 15 22 17" stroke="#C9C5D6" strokeWidth={2.5} fill="none" strokeLinecap="round" />
    </Svg>
  );
}

const PETALS = [0, 72, 144, 216, 288];

/** A daisy-like flower to water: five round petals around a yellow heart, on a stem with a leaf. */
export function FlowerDrawing({ size }: { readonly size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 40 40" testID="flower">
      <Path d="M20 22 L20 37" stroke="#3E9B4F" strokeWidth={3} strokeLinecap="round" />
      <Path d="M20 31 Q27 25 31 29 Q26 34 20 31 Z" fill="#5CC46A" stroke={INK} strokeWidth={1.8} />
      {PETALS.map((angle) => {
        const radians = ((angle - 90) * Math.PI) / 180;
        return (
          <Circle
            key={angle}
            cx={20 + Math.cos(radians) * 7.5}
            cy={15 + Math.sin(radians) * 7.5}
            r={5.6}
            fill="#FF7EB3"
            stroke={INK}
            strokeWidth={1.8}
          />
        );
      })}
      <Circle cx={20} cy={15} r={4.6} fill="#FFC93C" stroke={INK} strokeWidth={1.8} />
    </Svg>
  );
}

/** A trimmed hedge: a long green block with leafy bumps on top, that fills its cell like a wall. */
export function HedgeDrawing({ size }: { readonly size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 40 40" testID="hedge">
      <Path
        d="M3 35 L3 17 Q3 11 8 12 Q10 7 15 9 Q18 5 22 8 Q26 5 29 9 Q34 7 34 12 Q38 12 37 17 L37 35 Z"
        fill="#3E9B4F"
        stroke={INK}
        strokeWidth={2.2}
        strokeLinejoin="round"
      />
      <Path
        d="M8 20 Q11 17 14 19 M20 15 Q23 12 26 14 M26 25 Q29 22 32 24 M9 29 Q12 26 15 28"
        stroke="#7BD089"
        strokeWidth={2}
        fill="none"
        strokeLinecap="round"
      />
    </Svg>
  );
}
