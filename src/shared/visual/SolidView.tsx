import type { ReactNode } from 'react';
import Svg, { Circle, Ellipse, G, Line, Path, type CommonPathProps } from 'react-native-svg';

import { colors, tintPalette } from '@/shared/ui/theme';

import type { SolidKind } from './visual';

const FACE = tintPalette.blue.fill;
const SIDE = tintPalette.blue.shade;
const TOP = '#8FB4F5';
const STROKE: CommonPathProps = { stroke: colors.ink, strokeWidth: 2.5, strokeLinejoin: 'round' };
const HIDDEN: CommonPathProps = { stroke: colors.ink, strokeWidth: 1.8, strokeDasharray: '4 4' };

type Point = readonly [number, number];

const path = (...points: readonly Point[]): string => `M${points.map(([x, y]) => `${x} ${y}`).join(' L')} Z`;

function Hidden({ from, to }: { readonly from: Point; readonly to: Point }) {
  return <Line x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} {...HIDDEN} />;
}

/** A box seen from the front and slightly above; its three hidden edges are dashed. */
function Box({ left, top, width, height, depth }: Record<'left' | 'top' | 'width' | 'height' | 'depth', number>) {
  const [dx, dy] = [depth, -depth * 0.8];
  const a: Point = [left, top];
  const b: Point = [left + width, top];
  const c: Point = [left + width, top + height];
  const d: Point = [left, top + height];
  const shift = ([x, y]: Point): Point => [x + dx, y + dy];
  const hidden = shift(d);
  return (
    <G>
      <Hidden from={hidden} to={shift(a)} />
      <Hidden from={hidden} to={shift(c)} />
      <Hidden from={hidden} to={d} />
      <Path d={path(a, b, shift(b), shift(a))} fill={TOP} {...STROKE} />
      <Path d={path(b, c, shift(c), shift(b))} fill={SIDE} {...STROKE} />
      <Path d={path(a, b, c, d)} fill={FACE} {...STROKE} />
    </G>
  );
}

const DRAWINGS: Record<SolidKind, () => ReactNode> = {
  cube: () => <Box left={18} top={38} width={46} height={46} depth={20} />,
  cuboid: () => <Box left={8} top={44} width={66} height={38} depth={18} />,
  pyramid: () => (
    <G>
      <Hidden from={[38, 64]} to={[86, 64]} />
      <Hidden from={[38, 64]} to={[14, 84]} />
      <Hidden from={[38, 64]} to={[50, 12]} />
      <Path d={path([14, 84], [62, 84], [50, 12])} fill={FACE} {...STROKE} />
      <Path d={path([62, 84], [86, 64], [50, 12])} fill={SIDE} {...STROKE} />
    </G>
  ),
  prism: () => (
    <G>
      <Hidden from={[38, 66]} to={[82, 66]} />
      <Hidden from={[38, 66]} to={[14, 86]} />
      <Hidden from={[38, 66]} to={[60, 26]} />
      <Path d={path([36, 46], [60, 26], [82, 66], [58, 86])} fill={SIDE} {...STROKE} />
      <Path d={path([14, 86], [58, 86], [36, 46])} fill={FACE} {...STROKE} />
    </G>
  ),
  cylinder: () => (
    <G>
      <Path d="M20 22 L20 78 A30 9 0 0 0 80 78 L80 22 Z" fill={FACE} {...STROKE} />
      <Path d="M20 78 A30 9 0 0 1 80 78" fill="none" {...HIDDEN} />
      <Ellipse cx={50} cy={22} rx={30} ry={9} fill={TOP} {...STROKE} />
    </G>
  ),
  cone: () => (
    <G>
      <Path d="M50 12 L20 78 A30 9 0 0 0 80 78 Z" fill={FACE} {...STROKE} />
      <Path d="M20 78 A30 9 0 0 1 80 78" fill="none" {...HIDDEN} />
    </G>
  ),
  sphere: () => (
    <G>
      <Circle cx={50} cy={50} r={36} fill={FACE} {...STROKE} />
      <Path d="M14 50 A36 11 0 0 1 86 50" fill="none" {...HIDDEN} />
      <Path d="M14 50 A36 11 0 0 0 86 50" fill="none" stroke={colors.ink} strokeWidth={2} />
      <Ellipse cx={38} cy={36} rx={9} ry={6} fill={TOP} opacity={0.8} />
    </G>
  ),
};

export function SolidView({ solid, size }: { readonly solid: SolidKind; readonly size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100" testID={`solid-${solid}`}>
      {DRAWINGS[solid]()}
    </Svg>
  );
}
