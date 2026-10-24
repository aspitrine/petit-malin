import Svg, { Circle, Line, Path } from 'react-native-svg';

import { colors, tintPalette } from '@/shared/ui/theme';

const VERTEX = 50;
const ARM = 42;
const ARC = 14;
const ARC_COLOR = tintPalette.orange.fill;

const round = (value: number): number => Math.round(value * 100) / 100;

/** A point `length` away from the vertex, `degrees` anticlockwise from the right (y grows downwards). */
export function armPoint(degrees: number, length: number): { readonly x: number; readonly y: number } {
  const radians = (degrees * Math.PI) / 180;
  return { x: round(VERTEX + length * Math.cos(radians)), y: round(VERTEX - length * Math.sin(radians)) };
}

interface AngleProps {
  readonly degrees: number;
  readonly rotation: number;
  readonly arm: number;
  readonly size: number;
}

/** Two arms from a vertex; the opening is marked by an arc, or by a small square when it is a right angle. */
export function AngleView({ degrees, rotation, arm, size }: AngleProps) {
  const length = ARM * Math.min(1, Math.max(0.4, arm));
  const first = armPoint(rotation, length);
  const second = armPoint(rotation + degrees, length);
  const arcStart = armPoint(rotation, ARC);
  const arcEnd = armPoint(rotation + degrees, ARC);
  const corner = armPoint(rotation + 45, ARC * Math.SQRT2);
  const large = degrees > 180 ? 1 : 0;
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100" testID={`angle-${degrees}`}>
      {degrees === 90 ? (
        <Path
          d={`M${arcStart.x} ${arcStart.y} L${corner.x} ${corner.y} L${arcEnd.x} ${arcEnd.y}`}
          fill="none"
          stroke={ARC_COLOR}
          strokeWidth={3}
        />
      ) : (
        <Path
          d={`M${VERTEX} ${VERTEX} L${arcStart.x} ${arcStart.y} A${ARC} ${ARC} 0 ${large} 0 ${arcEnd.x} ${arcEnd.y} Z`}
          fill={tintPalette.orange.fill}
          opacity={0.45}
          stroke={ARC_COLOR}
          strokeWidth={2}
        />
      )}
      <Line
        x1={VERTEX}
        y1={VERTEX}
        x2={first.x}
        y2={first.y}
        stroke={colors.ink}
        strokeWidth={4}
        strokeLinecap="round"
      />
      <Line
        x1={VERTEX}
        y1={VERTEX}
        x2={second.x}
        y2={second.y}
        stroke={colors.ink}
        strokeWidth={4}
        strokeLinecap="round"
      />
      <Circle cx={VERTEX} cy={VERTEX} r={3.5} fill={colors.ink} />
    </Svg>
  );
}
