import Svg, { Circle, G, Path, Rect } from 'react-native-svg';

import { tintPalette } from '@/shared/ui/theme';

import type { Tint } from '../visual';
import { INK, OUTLINE } from './palette';

export type VehicleMood = 'idle' | 'happy';

/** Eyes on the windscreen, looking ahead; closed and smiling ("^ ^") when happy. */
function Eyes({ x, mood }: { readonly x: number; readonly mood: VehicleMood }) {
  return (
    <G>
      {[34, 66].map((y) =>
        mood === 'happy' ? (
          <Path
            key={y}
            d={`M ${x - 6} ${y + 3} Q ${x} ${y - 6} ${x + 6} ${y + 3}`}
            stroke={INK}
            strokeWidth={3}
            strokeLinecap="round"
            fill="none"
          />
        ) : (
          <G key={y}>
            <Circle cx={x} cy={y} r={8} fill="#FFFFFF" stroke={INK} strokeWidth={2} />
            <Circle cx={x + 3} cy={y} r={4} fill={INK} />
          </G>
        ),
      )}
    </G>
  );
}

/**
 * A car (2 cells) or a truck (3 cells) seen from above, front to the right.
 * Drawn on a `length × 100` by 100 canvas; vertical vehicles are the same drawing turned a quarter, front down.
 */
export function VehicleDrawing({
  length,
  tint,
  width,
  height,
  vertical = false,
  mood = 'idle',
}: {
  readonly length: number;
  readonly tint: Tint;
  readonly width: number;
  readonly height: number;
  readonly vertical?: boolean;
  readonly mood?: VehicleMood;
}) {
  const { fill, shade } = tintPalette[tint];
  const long = length * 100;
  const front = long - 10;
  const truck = length >= 3;
  return (
    <Svg
      width={width}
      height={height}
      viewBox={vertical ? `0 0 100 ${long}` : `0 0 ${long} 100`}
      preserveAspectRatio="none"
      testID={`${truck ? 'truck' : 'car'}-${tint}`}
    >
      <G {...(vertical ? { transform: 'rotate(90) translate(0 -100)' } : {})}>
        {[22, long - 40].map((x) => (
          <G key={x}>
            <Rect x={x} y={4} width={22} height={12} rx={4} fill={INK} />
            <Rect x={x} y={84} width={22} height={12} rx={4} fill={INK} />
          </G>
        ))}
        {truck ? (
          <G>
            <Rect x={8} y={10} width={long - 112} height={80} rx={10} fill={shade} stroke={INK} strokeWidth={OUTLINE} />
            {[40, 80, 120, 160].map((x) => (
              <Rect key={x} x={x} y={18} width={6} height={64} rx={3} fill={fill} opacity={0.7} />
            ))}
            <Rect x={long - 98} y={12} width={90} height={76} rx={20} fill={fill} stroke={INK} strokeWidth={OUTLINE} />
          </G>
        ) : (
          <Rect x={8} y={12} width={long - 16} height={76} rx={24} fill={fill} stroke={INK} strokeWidth={OUTLINE} />
        )}
        {truck ? null : <Rect x={46} y={24} width={66} height={52} rx={14} fill={shade} stroke={INK} strokeWidth={2} />}
        <Rect x={front - 52} y={20} width={26} height={60} rx={10} fill="#CDE8FF" stroke={INK} strokeWidth={2} />
        <Eyes x={front - 39} mood={mood} />
        <Rect x={front - 6} y={18} width={8} height={14} rx={4} fill="#FFE27A" stroke={INK} strokeWidth={1.5} />
        <Rect x={front - 6} y={68} width={8} height={14} rx={4} fill="#FFE27A" stroke={INK} strokeWidth={1.5} />
        <Rect x={10} y={20} width={6} height={12} rx={3} fill="#E2554B" />
        <Rect x={10} y={68} width={6} height={12} rx={3} fill="#E2554B" />
      </G>
    </Svg>
  );
}
