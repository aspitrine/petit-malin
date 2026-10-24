import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { tintPalette } from '@/shared/ui/theme';

import type { ShapeKind, Tint } from './visual';

/** Shape outlines on a 100×100 canvas. */
const PATHS: Record<Exclude<ShapeKind, 'circle' | 'square'>, string> = {
  triangle: 'M50 10 L92 86 Q94 90 89 90 L11 90 Q6 90 8 86 Z',
  star: 'M50 6 L62 37 L95 38 L69 58 L79 91 L50 72 L21 91 L31 58 L5 38 L38 37 Z',
  heart:
    'M50 88 C20 66 6 50 6 32 C6 18 17 8 30 8 C39 8 46 13 50 21 C54 13 61 8 70 8 C83 8 94 18 94 32 C94 50 80 66 50 88 Z',
  diamond: 'M50 4 L94 50 L50 96 L6 50 Z',
};

function Outline({ shape, fill, stroke }: { shape: ShapeKind; fill: string; stroke: string }) {
  switch (shape) {
    case 'circle':
      return <Circle cx={50} cy={50} r={42} fill={fill} stroke={stroke} strokeWidth={5} />;
    case 'square':
      return <Rect x={9} y={9} width={82} height={82} rx={12} fill={fill} stroke={stroke} strokeWidth={5} />;
    case 'triangle':
    case 'star':
    case 'heart':
    case 'diamond':
      return <Path d={PATHS[shape]} fill={fill} stroke={stroke} strokeWidth={5} strokeLinejoin="round" />;
  }
}

export function ShapeView({
  shape,
  tint,
  size,
  hole = false,
}: {
  shape: ShapeKind;
  tint: Tint;
  size: number;
  hole?: boolean;
}) {
  if (hole) {
    return (
      <Svg width={size} height={size} viewBox="0 0 100 100" testID={`hole-${shape}`}>
        <Outline shape={shape} fill="#6B5A48" stroke="#4A3D30" />
      </Svg>
    );
  }
  const { fill, shade } = tintPalette[tint];
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100" testID={`shape-${shape}-${tint}`}>
      <Outline shape={shape} fill={fill} stroke={shade} />
      {/* Soft highlight for a tactile, toy-like look. */}
      <Circle cx={36} cy={34} r={9} fill="#FFFFFF" opacity={0.35} />
    </Svg>
  );
}
