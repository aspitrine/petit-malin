import Svg, { Circle, Ellipse, G, Line, Path, Rect, Text as SvgText } from 'react-native-svg';

import { fonts, tintPalette } from '@/shared/ui/theme';

import type { Tint } from '../visual';
import { INK, OUTLINE } from './palette';

export type StickerShape = 'circle' | 'square' | 'triangle';

function Sticker({ shape, fill }: { readonly shape: StickerShape; readonly fill: string }) {
  switch (shape) {
    case 'circle':
      return <Circle cx={50} cy={56} r={25} fill={fill} stroke={INK} strokeWidth={OUTLINE} />;
    case 'square':
      return <Rect x={27} y={33} width={46} height={46} rx={5} fill={fill} stroke={INK} strokeWidth={OUTLINE} />;
    case 'triangle':
      return <Path d="M50 29 L77 79 L23 79 Z" fill={fill} stroke={INK} strokeWidth={OUTLINE} strokeLinejoin="round" />;
  }
}

/** A cardboard box whose big sticker says what is inside: the shape and the colour can be read at a glance. */
export function ParcelDrawing({
  shape,
  tint,
  size,
}: {
  readonly shape: StickerShape;
  readonly tint: Tint;
  readonly size: number;
}) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100" testID={`parcel-${shape}-${tint}`}>
      <Rect x={8} y={14} width={84} height={80} rx={8} fill="#E9C48D" stroke={INK} strokeWidth={OUTLINE} />
      <Rect x={41} y={14} width={18} height={12} fill="#D2A466" />
      <Sticker shape={shape} fill={tintPalette[tint].fill} />
    </Svg>
  );
}

export type BeaverPose = 'idle' | 'carry' | 'cheer';

const FUR = '#A0673C';

/** Where the beaver's paws are; the shoulders stay at (32, 54) and (64, 54). */
const PAWS: Record<BeaverPose, readonly [readonly [number, number], readonly [number, number]]> = {
  idle: [
    [40, 68],
    [56, 68],
  ],
  carry: [
    [24, 8],
    [72, 8],
  ],
  cheer: [
    [14, 22],
    [82, 22],
  ],
};

/** A beaver standing on its flat tail; it holds its paws on its belly, lifts a plank or cheers. */
export function BeaverDrawing({ size, pose = 'idle' }: { readonly size: number; readonly pose?: BeaverPose }) {
  const arms = (
    <G>
      {PAWS[pose].map(([x, y], index) => {
        const shoulder = index === 0 ? 32 : 64;
        return (
          <G key={shoulder}>
            <Line x1={shoulder} y1={54} x2={x} y2={y} stroke={INK} strokeWidth={10} strokeLinecap="round" />
            <Line x1={shoulder} y1={54} x2={x} y2={y} stroke={FUR} strokeWidth={5.5} strokeLinecap="round" />
            <Circle cx={x} cy={y} r={5.5} fill="#7A4B2A" stroke={INK} strokeWidth={2} />
          </G>
        );
      })}
    </G>
  );
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100" testID={`beaver-${pose}`}>
      <Ellipse cx={74} cy={84} rx={20} ry={9} fill="#5A4B63" stroke={INK} strokeWidth={OUTLINE} />
      <Ellipse cx={48} cy={66} rx={25} ry={27} fill={FUR} stroke={INK} strokeWidth={OUTLINE} />
      <Ellipse cx={48} cy={72} rx={14} ry={16} fill="#D9A877" />
      <Ellipse cx={34} cy={92} rx={8} ry={4} fill="#7A4B2A" stroke={INK} strokeWidth={2} />
      <Ellipse cx={60} cy={92} rx={8} ry={4} fill="#7A4B2A" stroke={INK} strokeWidth={2} />
      {pose === 'idle' ? arms : null}
      <Circle cx={30} cy={18} r={7} fill={FUR} stroke={INK} strokeWidth={OUTLINE} />
      <Circle cx={66} cy={18} r={7} fill={FUR} stroke={INK} strokeWidth={OUTLINE} />
      <Circle cx={48} cy={34} r={22} fill="#B87745" stroke={INK} strokeWidth={OUTLINE} />
      <Ellipse cx={48} cy={42} rx={11} ry={8} fill="#E5BE90" />
      {pose === 'cheer' ? (
        <Path
          d="M36 30 Q40 25 44 30 M52 30 Q56 25 60 30"
          stroke={INK}
          strokeWidth={2.6}
          fill="none"
          strokeLinecap="round"
        />
      ) : (
        <G>
          <Circle cx={40} cy={29} r={3.5} fill={INK} />
          <Circle cx={56} cy={29} r={3.5} fill={INK} />
        </G>
      )}
      <Ellipse cx={48} cy={37} rx={4.5} ry={3} fill={INK} />
      <Rect x={44} y={43} width={8} height={7} rx={1.5} fill="#FFFFFF" stroke={INK} strokeWidth={1.5} />
      <Line x1={48} y1={43} x2={48} y2={50} stroke={INK} strokeWidth={1.2} />
      {pose === 'idle' ? null : arms}
    </Svg>
  );
}

/** A goods wagon with its number on a plate. Drawn 100 wide, 70 high. */
export function WagonDrawing({
  width,
  label,
  tint,
}: {
  readonly width: number;
  readonly label: string;
  readonly tint: Tint;
}) {
  const { fill, shade } = tintPalette[tint];
  return (
    <Svg width={width} height={width * 0.7} viewBox="0 0 100 70" testID="wagon">
      <Rect x={0} y={48} width={100} height={5} fill={INK} />
      <Rect x={6} y={8} width={88} height={44} rx={6} fill={fill} stroke={INK} strokeWidth={OUTLINE} />
      <Rect x={6} y={8} width={88} height={8} rx={4} fill={shade} />
      <Rect x={26} y={20} width={48} height={27} rx={6} fill="#FFFFFF" stroke={INK} strokeWidth={2} />
      <SvgText x={50} y={42} fontSize={22} fontFamily={fonts.display} fill={INK} textAnchor="middle">
        {label}
      </SvgText>
      {[26, 74].map((x) => (
        <G key={x}>
          <Circle cx={x} cy={58} r={10} fill="#4A4560" stroke={INK} strokeWidth={OUTLINE} />
          <Circle cx={x} cy={58} r={3} fill="#C9C3DA" />
        </G>
      ))}
    </Svg>
  );
}

/** The engine at the head of the train, facing right. Same 100 × 70 frame as a wagon. */
export function LocomotiveDrawing({ width }: { readonly width: number }) {
  return (
    <Svg width={width} height={width * 0.7} viewBox="0 0 100 70" testID="locomotive">
      <Rect x={58} y={2} width={13} height={16} rx={2} fill="#4A4560" stroke={INK} strokeWidth={OUTLINE} />
      <Rect x={40} y={22} width={54} height={30} rx={10} fill="#E2554B" stroke={INK} strokeWidth={OUTLINE} />
      <Rect x={4} y={8} width={40} height={44} rx={6} fill="#5B5BD6" stroke={INK} strokeWidth={OUTLINE} />
      <Rect x={12} y={16} width={24} height={16} rx={4} fill="#CDE8FF" stroke={INK} strokeWidth={2} />
      <Path d="M94 44 L100 52 L88 52 Z" fill="#FFC233" stroke={INK} strokeWidth={2} strokeLinejoin="round" />
      {[22, 52, 78].map((x) => (
        <G key={x}>
          <Circle cx={x} cy={58} r={10} fill="#4A4560" stroke={INK} strokeWidth={OUTLINE} />
          <Circle cx={x} cy={58} r={3} fill="#C9C3DA" />
        </G>
      ))}
    </Svg>
  );
}

/** A small house with its number above the door. */
export function HouseDrawing({
  size,
  label,
  tint,
}: {
  readonly size: number;
  readonly label: string;
  readonly tint: Tint;
}) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100" testID="house">
      <Rect x={16} y={42} width={68} height={54} fill="#FFF6E5" stroke={INK} strokeWidth={OUTLINE} />
      <Path
        d="M8 46 L50 8 L92 46 Z"
        fill={tintPalette[tint].fill}
        stroke={INK}
        strokeWidth={OUTLINE}
        strokeLinejoin="round"
      />
      <Rect x={38} y={68} width={24} height={28} rx={3} fill={tintPalette[tint].shade} stroke={INK} strokeWidth={2} />
      <Rect x={26} y={47} width={48} height={18} rx={5} fill="#FFFFFF" stroke={INK} strokeWidth={2} />
      <SvgText x={50} y={61} fontSize={15} fontFamily={fonts.display} fill={INK} textAnchor="middle">
        {label}
      </SvgText>
    </Svg>
  );
}

/** A treasure chest, closed or open on its gold. */
export function ChestDrawing({ size, open = false }: { readonly size: number; readonly open?: boolean }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100" testID={open ? 'chest-open' : 'chest'}>
      {open ? (
        <G>
          <Path d="M12 50 L20 14 L80 14 L88 50 Z" fill="#8A4F2B" stroke={INK} strokeWidth={OUTLINE} />
          <Circle cx={36} cy={48} r={9} fill="#FFC233" stroke={INK} strokeWidth={2} />
          <Circle cx={52} cy={44} r={9} fill="#FFD866" stroke={INK} strokeWidth={2} />
          <Circle cx={66} cy={49} r={9} fill="#FFC233" stroke={INK} strokeWidth={2} />
        </G>
      ) : (
        <Path d="M12 52 Q12 22 50 22 Q88 22 88 52 Z" fill="#A9643A" stroke={INK} strokeWidth={OUTLINE} />
      )}
      <Rect x={12} y={50} width={76} height={40} rx={4} fill="#A9643A" stroke={INK} strokeWidth={OUTLINE} />
      <Rect x={12} y={50} width={76} height={9} fill="#FFC233" stroke={INK} strokeWidth={2} />
      <Rect x={44} y={54} width={12} height={16} rx={3} fill="#FFC233" stroke={INK} strokeWidth={2} />
    </Svg>
  );
}
