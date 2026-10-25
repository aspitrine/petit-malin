import { Circle, G, Path } from 'react-native-svg';

import { INK } from '../drawings/palette';
import { cheeks, eyes, ground, Line, LINE, Shaded, Shape, Shine, SHINE } from './kit';
import type { Paint, VectorPicture } from './VectorPictureView';

/** A four-pointed twinkle star. */
function twinkle(p: Paint, cx: number, cy: number, r: number) {
  const s = r * 0.3;
  return (
    <Path
      key={`${cx}-${cy}`}
      d={`M${cx} ${cy - r} L${cx + s} ${cy - s} L${cx + r} ${cy} L${cx + s} ${cy + s} L${cx} ${cy + r} L${cx - s} ${cy + s} L${cx - r} ${cy} L${cx - s} ${cy - s} Z`}
      fill={p('#FFE27A')}
      stroke={p(INK)}
      strokeWidth={1.4}
      strokeLinejoin="round"
    />
  );
}

const MOON = 'M58 12 A38 38 0 1 0 88 74 A30 30 0 1 1 58 12 Z';

/** A sleeping crescent moon, with twinkling stars. */
export const MOON_PICTURE: VectorPicture = {
  parts: [
    {
      motion: { kind: 'swing', pivot: { x: 46, y: 50 }, degrees: 4, ms: 3200 },
      draw: (p) => (
        <G>
          <Shaded
            p={p}
            d={MOON}
            fill="#FFE27A"
            shade="#F5C842"
            shadeD="M20 62 C26 80 46 90 66 88 C78 86 84 80 88 74 C70 86 36 84 20 62 Z"
          >
            <Circle cx={26} cy={42} r={3.5} fill={p('#F5C842')} />
            <Circle cx={34} cy={72} r={2.5} fill={p('#F5C842')} />
            <Shine p={p} d="M22 34 C26 24 34 17 42 14" />
          </Shaded>
          <Line p={p} d="M33 48 Q37 52 41 48" width={2} />
          <Line p={p} d="M36 61 Q41 65 46 61" width={2} />
          {cheeks(p, 56, 0, 3, 32)}
        </G>
      ),
    },
    {
      motion: { kind: 'pulse', pivot: { x: 76, y: 36 }, amount: 0.25, ms: 1400 },
      draw: (p) => <G>{[twinkle(p, 76, 22, 7), twinkle(p, 88, 42, 5), twinkle(p, 70, 46, 4)]}</G>,
    },
  ],
};

const CLOUD =
  'M24 72 C12 72 7 61 13 53 C17 47 25 46 28 48 C30 36 42 30 52 34 C58 26 72 26 78 36 C88 36 94 46 90 56 C96 62 92 72 82 72 Z';

/** A fluffy cloud floating and smiling. */
export const CLOUD_PICTURE: VectorPicture = {
  motion: { kind: 'hop', height: 3, ms: 3000 },
  parts: [
    {
      draw: (p) => (
        <G>
          <Shaded
            p={p}
            d={CLOUD}
            fill="#FFFFFF"
            shade="#E3E8F4"
            shadeD="M14 64 C30 70 70 70 92 62 C92 68 88 72 82 72 L24 72 C18 72 15 68 14 64 Z"
          >
            <Shine p={p} d="M34 44 C38 38 44 36 50 37" width={3} />
          </Shaded>
          <Line p={p} d="M46 59 Q52 64 58 59" width={2} />
          {cheeks(p, 58, 13, 3.2, 52)}
        </G>
      ),
    },
    { motion: { kind: 'blink', pivot: { x: 52, y: 52 }, ms: 3600 }, draw: (p) => eyes(p, 52, 7, 2.6, 3.4, 52) },
  ],
};

const BANDS = ['#E2554B', '#FF9F1C', '#FFD23F', '#6CC24A', '#5B9BE8', '#9B6BE8'];

/** A small cloud for the ends of the rainbow. */
const puff = (p: Paint, cx: number, cy: number) => (
  <Shape
    p={p}
    d={`M${cx - 13} ${cy + 6} C${cx - 18} ${cy + 6} ${cx - 18} ${cy - 2} ${cx - 12} ${cy - 2} C${cx - 11} ${cy - 9} ${cx - 2} ${cy - 11} ${cx + 2} ${cy - 5} C${cx + 8} ${cy - 9} ${cx + 16} ${cy - 4} ${cx + 13} ${cy + 1} C${cx + 18} ${cy + 2} ${cx + 17} ${cy + 6} ${cx + 13} ${cy + 6} Z`}
    fill="#FFFFFF"
  />
);

/** A rainbow between two clouds, glowing softly. */
export const RAINBOW_PICTURE: VectorPicture = {
  motion: { kind: 'pulse', pivot: { x: 50, y: 74 }, amount: 0.03, ms: 2600 },
  parts: [
    {
      draw: (p) => (
        <G>
          <Path d="M23 74 A27 27 0 0 1 77 74" fill="none" stroke={p(INK)} strokeWidth={34.5} />
          {BANDS.map((color, index) => {
            const r = 40 - index * 5.2;
            return (
              <Path
                key={color}
                d={`M${50 - r} 74 A${r} ${r} 0 0 1 ${50 + r} 74`}
                fill="none"
                stroke={p(color)}
                strokeWidth={5.4}
              />
            );
          })}
          <Path
            d="M24 70 A26 26 0 0 1 36 52"
            fill="none"
            stroke={p(SHINE)}
            strokeWidth={1.6}
            opacity={0.6}
            strokeLinecap="round"
          />
          {puff(p, 14, 76)}
          {puff(p, 86, 76)}
        </G>
      ),
    },
  ],
};

/** One arm of the snowflake, pointing up from the centre; the others are rotated copies. */
const ARM = 'M50 50 L50 12 M50 34 L42 26 M50 34 L58 26 M50 22 L44 16 M50 22 L56 16';

/** A snowflake slowly turning. */
export const SNOWFLAKE_PICTURE: VectorPicture = {
  parts: [
    {
      motion: { kind: 'spin', pivot: { x: 50, y: 50 }, ms: 14000 },
      draw: (p) => (
        <G>
          {[0, 60, 120, 180, 240, 300].map((angle) => (
            <G key={angle} transform={`rotate(${angle} 50 50)`}>
              <Path d={ARM} stroke={p(INK)} strokeWidth={7} strokeLinecap="round" fill="none" />
            </G>
          ))}
          {[0, 60, 120, 180, 240, 300].map((angle) => (
            <G key={angle} transform={`rotate(${angle} 50 50)`}>
              <Path d={ARM} stroke={p('#9DD3F5')} strokeWidth={3.5} strokeLinecap="round" fill="none" />
            </G>
          ))}
          <Path
            d="M50 41 L58 45.5 L58 54.5 L50 59 L42 54.5 L42 45.5 Z"
            fill={p('#DDF1FD')}
            stroke={p(INK)}
            strokeWidth={2}
            strokeLinejoin="round"
          />
          <Circle cx={50} cy={50} r={2.5} fill={p('#9DD3F5')} />
        </G>
      ),
    },
  ],
};

const BOLT = 'M58 6 L24 54 L46 54 L36 94 L76 40 L54 40 L66 6 Z';

/** A lightning bolt that flashes. */
export const LIGHTNING_PICTURE: VectorPicture = {
  motion: { kind: 'pulse', pivot: { x: 50, y: 50 }, amount: 0.08, ms: 700 },
  parts: [
    {
      draw: (p) => (
        <Shaded p={p} d={BOLT} fill="#FFD23F" shade="#F5B02E" shadeD="M54 40 L76 40 L36 94 L50 52 Z">
          <Shine p={p} d="M54 14 L36 46" width={3} />
        </Shaded>
      ),
    },
  ],
};

const RAIN_CLOUD =
  'M22 56 C10 56 6 45 12 38 C16 32 24 32 27 34 C29 22 41 16 51 20 C57 12 71 12 77 22 C87 22 93 32 89 41 C95 46 91 56 81 56 Z';

/** One raindrop. */
const drop = (p: Paint, x: number, y: number) => (
  <Path
    key={`${x}-${y}`}
    d={`M${x} ${y - 6} C${x + 4} ${y} ${x + 4} ${y + 4} ${x} ${y + 4} C${x - 4} ${y + 4} ${x - 4} ${y} ${x} ${y - 6} Z`}
    fill={p('#5B9BE8')}
    stroke={p(INK)}
    strokeWidth={1.6}
    strokeLinejoin="round"
  />
);

/** A grey cloud with raindrops falling. */
export const RAIN_PICTURE: VectorPicture = {
  parts: [
    {
      motion: { kind: 'hop', height: -6, ms: 700 },
      draw: (p) => <G>{[drop(p, 28, 68), drop(p, 54, 72), drop(p, 78, 68)]}</G>,
    },
    {
      motion: { kind: 'hop', height: -6, ms: 900 },
      draw: (p) => <G>{[drop(p, 40, 82), drop(p, 66, 86), drop(p, 20, 88)]}</G>,
    },
    {
      draw: (p) => (
        <Shaded
          p={p}
          d={RAIN_CLOUD}
          fill="#C3CADB"
          shade="#A6AFC4"
          shadeD="M12 48 C30 54 70 54 92 46 C92 52 88 56 81 56 L22 56 C16 56 13 52 12 48 Z"
        >
          <Shine p={p} d="M33 28 C37 23 43 21 49 22" width={3} />
        </Shaded>
      ),
    },
  ],
};

const PETAL_ANGLES = [0, 45, 90, 135, 180, 225, 270, 315];

/** A smiling flower swaying in the wind. */
export const FLOWER_PICTURE: VectorPicture = {
  motion: { kind: 'swing', pivot: { x: 50, y: 92 }, degrees: 5, ms: 2600 },
  parts: [
    {
      draw: (p) => (
        <G>
          {ground(p, 50, 93, 16)}
          <Line p={p} d="M50 50 C48 64 52 78 50 92" width={6.5} />
          <Line p={p} d="M50 50 C48 64 52 78 50 92" color="#3E9B4F" width={3.5} />
          <Shape p={p} d="M50 76 C56 66 68 64 74 68 C68 76 58 80 50 76 Z" fill="#5CC46A" width={2} />
          <Shape p={p} d="M50 82 C44 72 32 70 26 74 C32 82 42 86 50 82 Z" fill="#5CC46A" width={2} />
          {PETAL_ANGLES.map((angle) => {
            const radians = (angle * Math.PI) / 180;
            return (
              <Circle
                key={angle}
                cx={50 + Math.cos(radians) * 16}
                cy={34 + Math.sin(radians) * 16}
                r={9.5}
                fill={p('#FF7EB3')}
                stroke={p(INK)}
                strokeWidth={2.2}
              />
            );
          })}
          <Circle cx={50} cy={34} r={12} fill={p('#FFD23F')} stroke={p(INK)} strokeWidth={LINE} />
          <Line p={p} d="M46 39 Q50 42 54 39" width={1.8} />
          {cheeks(p, 38, 7.5, 2.2)}
        </G>
      ),
    },
    { motion: { kind: 'blink', pivot: { x: 50, y: 32 }, ms: 3600 }, draw: (p) => eyes(p, 32, 4.5, 1.8, 2.4) },
  ],
};

const FIR = '#3E9B4F';
const FIR_LIGHT = '#5CC46A';

/** One tier of the fir tree, from `top` to `bottom`, `half` wide at the base, with a scalloped edge. */
function tier(p: Paint, top: number, bottom: number, half: number) {
  const scallops = 4;
  const width = (half * 2) / scallops;
  const edge = Array.from({ length: scallops }, (_, index) => {
    const x = 50 + half - index * width;
    return `Q${x - width / 2} ${bottom + 4} ${x - width} ${bottom}`;
  }).join(' ');
  return (
    <G key={top}>
      <Path
        d={`M50 ${top} L${50 + half} ${bottom} ${edge} Z`}
        fill={p(FIR)}
        stroke={p(INK)}
        strokeWidth={LINE}
        strokeLinejoin="round"
      />
      <Path
        d={`M50 ${top + 4} L${50 - half * 0.55} ${bottom - 2} L${50 - half * 0.15} ${bottom - 2} Z`}
        fill={p(FIR_LIGHT)}
      />
    </G>
  );
}

/** A fir tree that sways in the wind. */
export const FIR_TREE_PICTURE: VectorPicture = {
  motion: { kind: 'swing', pivot: { x: 50, y: 92 }, degrees: 2.5, ms: 3000 },
  parts: [
    {
      draw: (p) => (
        <G>
          {ground(p, 50, 93, 22)}
          <Shape p={p} d="M44 76 L56 76 L56 91 L44 91 Z" fill="#9A6232" />
          {tier(p, 44, 78, 34)}
          {tier(p, 24, 58, 26)}
          {tier(p, 6, 38, 18)}
        </G>
      ),
    },
  ],
};
