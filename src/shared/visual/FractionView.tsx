import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { colors, tintPalette } from '@/shared/ui/theme';

import type { FractionShape } from './visual';

const SHADED = tintPalette.orange;
const EMPTY = colors.surface;

const round = (value: number): number => Math.round(value * 100) / 100;

/** Point on the rim of a disc of radius 44 centred on (50, 50), `turn` (0 to 1) clockwise from 12 o'clock. */
function rimPoint(turn: number): string {
  const angle = 2 * Math.PI * turn;
  return `${round(50 + 44 * Math.sin(angle))} ${round(50 - 44 * Math.cos(angle))}`;
}

/** Path of the `index`-th of `parts` slices of the disc, starting at 12 o'clock. */
export function slicePath(index: number, parts: number): string {
  const large = parts === 1 ? 1 : 0;
  return `M50 50 L${rimPoint(index / parts)} A44 44 0 ${large} 1 ${rimPoint((index + 1) / parts)} Z`;
}

interface FractionProps {
  readonly shape: FractionShape;
  readonly parts: number;
  readonly shaded: number;
  readonly size: number;
}

export function FractionView({ shape, parts, shaded, size }: FractionProps) {
  const slices = Array.from({ length: parts }, (_, index) => index);
  const fill = (index: number) => (index < shaded ? SHADED.fill : EMPTY);
  if (shape === 'disc') {
    return (
      <Svg width={size} height={size} viewBox="0 0 100 100" testID={`fraction-disc-${shaded}-${parts}`}>
        {parts === 1 ? (
          <Circle cx={50} cy={50} r={44} fill={fill(0)} stroke={SHADED.shade} strokeWidth={3} />
        ) : (
          slices.map((index) => (
            <Path
              key={index}
              d={slicePath(index, parts)}
              fill={fill(index)}
              stroke={SHADED.shade}
              strokeWidth={3}
              strokeLinejoin="round"
            />
          ))
        )}
      </Svg>
    );
  }
  const width = 100 / parts;
  return (
    <Svg width={size * 1.8} height={size * 0.6} viewBox="0 0 180 60" testID={`fraction-bar-${shaded}-${parts}`}>
      {slices.map((index) => (
        <Rect
          key={index}
          x={4 + index * width * 1.72}
          y={6}
          width={width * 1.72}
          height={48}
          fill={fill(index)}
          stroke={SHADED.shade}
          strokeWidth={3}
        />
      ))}
    </Svg>
  );
}
