import type { ReactNode } from 'react';
import { Circle, Ellipse, G, Path } from 'react-native-svg';

import { INK } from '../drawings/palette';
import type { Paint } from './VectorPictureView';

/** Outline width shared by every picture. */
export const LINE = 2.5;
export const SHINE = '#FFFFFF';
export const BLUSH = '#FF9EB5';

/** A filled shape with the ink outline. */
export function Shape({
  p,
  d,
  fill,
  width = LINE,
}: {
  readonly p: Paint;
  readonly d: string;
  readonly fill: string;
  readonly width?: number;
}) {
  return <Path d={d} fill={p(fill)} stroke={p(INK)} strokeWidth={width} strokeLinejoin="round" strokeLinecap="round" />;
}

/** An ink line (whiskers, mouths, folds). */
export function Line({
  p,
  d,
  color = INK,
  width = 1.8,
  opacity = 1,
}: {
  readonly p: Paint;
  readonly d: string;
  readonly color?: string;
  readonly width?: number;
  readonly opacity?: number;
}) {
  return (
    <Path
      d={d}
      fill="none"
      stroke={p(color)}
      strokeWidth={width}
      strokeLinecap="round"
      strokeLinejoin="round"
      opacity={opacity}
    />
  );
}

/** A soft white reflection. */
export const Shine = ({ p, d, width = 3.5 }: { readonly p: Paint; readonly d: string; readonly width?: number }) => (
  <Line p={p} d={d} color={SHINE} width={width} opacity={0.7} />
);

/** Flat shading painted inside a shape, before its outline is drawn again on top. */
export const Shade = ({ p, d, color }: { readonly p: Paint; readonly d: string; readonly color: string }) => (
  <Path d={d} fill={p(color)} />
);

/** A shape with its shading: fill, shade, then the outline again so the shade never covers it. */
export function Shaded({
  p,
  d,
  fill,
  shade,
  shadeD,
  children,
}: {
  readonly p: Paint;
  readonly d: string;
  readonly fill: string;
  readonly shade: string;
  readonly shadeD: string;
  readonly children?: ReactNode;
}) {
  return (
    <G>
      <Path d={d} fill={p(fill)} />
      <Path d={shadeD} fill={p(shade)} />
      {children}
      <Path d={d} fill="none" stroke={p(INK)} strokeWidth={LINE} strokeLinejoin="round" />
    </G>
  );
}

/** A shiny pupil. */
function pupil(p: Paint, x: number, y: number, rx: number, ry: number) {
  return (
    <G key={x}>
      <Ellipse cx={x} cy={y} rx={rx} ry={ry} fill={p(INK)} />
      <Circle cx={x + rx * 0.33} cy={y - ry * 0.35} r={Math.max(1, rx * 0.38)} fill={p(SHINE)} />
    </G>
  );
}

/** Two shiny eyes centred on `cx`; drawn alone so that they can blink. A zero gap draws a single eye. */
export function eyes(p: Paint, y: number, gap: number, rx = 3.6, ry = 4.6, cx = 50) {
  const xs = gap === 0 ? [cx] : [cx - gap, cx + gap];
  return <G>{xs.map((x) => pupil(p, x, y, rx, ry))}</G>;
}

/** One eye, for animals seen from the side. */
export const eye = (p: Paint, x: number, y: number, r = 3.4) => eyes(p, y, 0, r * 0.9, r * 1.15, x);

/** Pink cheeks. */
export function cheeks(p: Paint, y: number, gap: number, r = 3.5, cx = 50, color = BLUSH) {
  return (
    <G>
      <Circle cx={cx - gap} cy={y} r={r} fill={p(color)} opacity={0.6} />
      <Circle cx={cx + gap} cy={y} r={r} fill={p(color)} opacity={0.6} />
    </G>
  );
}

/** A soft shadow on the ground. */
export const ground = (p: Paint, cx = 50, cy = 93, rx = 30) => (
  <Ellipse cx={cx} cy={cy} rx={rx} ry={3} fill={p(INK)} opacity={0.12} />
);
