import { Circle, Ellipse, G, Path } from 'react-native-svg';

import { INK } from '../drawings/palette';
import { BLUSH, cheeks, eye, eyes, ground, Line, LINE, Shade, Shape, Shine, SHINE } from './kit';
import type { Paint, VectorPicture } from './VectorPictureView';

/** The body of an animal sitting face to us: pear-shaped, with a light belly and two front paws. */
export function sittingBody(p: Paint, fur: string, shade: string, light: string) {
  return (
    <G>
      <Shape p={p} d="M29 91 C25 72 32 55 50 55 C68 55 75 72 71 91 Z" fill={fur} />
      <Shade p={p} d="M31 88 C29 74 33 63 41 58 C36 66 35 78 38 89 Z" color={shade} />
      <Ellipse cx={50} cy={78} rx={11} ry={11.5} fill={p(light)} />
      <Ellipse cx={41} cy={90} rx={7.5} ry={4.5} fill={p(light)} stroke={p(INK)} strokeWidth={LINE} />
      <Ellipse cx={59} cy={90} rx={7.5} ry={4.5} fill={p(light)} stroke={p(INK)} strokeWidth={LINE} />
      <Line p={p} d="M39 89 L39 92 M43 89 L43 92 M57 89 L57 92 M61 89 L61 92" width={1.2} />
    </G>
  );
}

/** A leg seen from the side, `x` being its left edge; `foot` paints a hoof. */
function leg(p: Paint, x: number, top: number, bottom: number, fill: string, foot?: string) {
  return (
    <G key={x}>
      <Shape
        p={p}
        d={`M${x} ${top} L${x} ${bottom - 3} Q${x} ${bottom} ${x + 4} ${bottom} Q${x + 8} ${bottom} ${x + 8} ${bottom - 3} L${x + 8} ${top} Z`}
        fill={fill}
      />
      {foot === undefined ? null : (
        <Shape
          p={p}
          d={`M${x} ${bottom - 5} L${x + 8} ${bottom - 5} L${x + 8} ${bottom - 2} Q${x + 8} ${bottom} ${x + 6} ${bottom} L${x + 2} ${bottom} Q${x} ${bottom} ${x} ${bottom - 2} Z`}
          fill={foot}
          width={2}
        />
      )}
    </G>
  );
}

const HORSE = '#B5773F';
const HORSE_SHADE = '#9A6232';
const MANE = '#5A3A22';

/** A brown horse seen from the side: its tail swishes and it blinks. */
export const HORSE_PICTURE: VectorPicture = {
  parts: [
    {
      motion: { kind: 'swing', pivot: { x: 25, y: 43 }, degrees: 9, ms: 2200 },
      draw: (p) => (
        <Shape
          p={p}
          d="M26 42 C14 42 9 56 11 72 C15 67 17 60 19 56 C20 63 22 67 27 70 C24 60 24 51 28 46 Z"
          fill={MANE}
        />
      ),
    },
    {
      draw: (p) => (
        <G>
          {ground(p, 50, 92, 34)}
          {leg(p, 36, 54, 90, HORSE_SHADE, MANE)}
          {leg(p, 62, 54, 90, HORSE_SHADE, MANE)}
          <Shape
            p={p}
            d="M22 46 C22 36 34 34 50 34 C66 34 76 36 76 48 C76 60 68 64 50 64 C32 64 22 58 22 46 Z"
            fill={HORSE}
          />
          <Shade p={p} d="M26 54 C34 62 56 63 72 58 C66 64 40 66 28 60 Z" color={HORSE_SHADE} />
          {leg(p, 26, 56, 90, HORSE, MANE)}
          {leg(p, 68, 56, 90, HORSE, MANE)}
          <Shape p={p} d="M62 46 C64 34 68 26 72 20 L84 26 C82 34 80 42 76 54 Z" fill={HORSE} />
          <Shape
            p={p}
            d="M70 22 C70 14 80 10 86 14 C90 18 94 26 96 32 C97 37 94 40 90 40 C86 40 82 38 80 36 C76 32 71 28 70 22 Z"
            fill={HORSE}
          />
          <Shape p={p} d="M87 30 C91 29 96 31 96 34 C96 38 93 40 90 40 C87 40 85 38 85 34 Z" fill="#CF9563" width={2} />
          <Ellipse cx={91.5} cy={34} rx={1.3} ry={1.6} fill={p(INK)} />
          <Line p={p} d="M88 37.5 Q91 38.5 93.5 37.5" width={1.4} />
          <Shape p={p} d="M74 17 L75 6 L81 13 Z" fill={HORSE} width={2} />
          <Shape p={p} d="M73 18 C66 22 62 34 61 46 C65 44 67 36 70 29 C71 26 74 23 77 21 Z" fill={MANE} width={2} />
          <Shape p={p} d="M76 14 C78 11 83 11 85 14 C81 15 79 17 77 20 Z" fill={MANE} width={2} />
          <Shine p={p} d="M32 40 C38 37 46 37 52 37" />
        </G>
      ),
    },
    { motion: { kind: 'blink', pivot: { x: 82, y: 23 }, ms: 4200 }, draw: (p) => eye(p, 82, 23, 2.8) },
  ],
};

const SPOT = '#3B3550';
const PINK = '#FFB3C1';

/** A black and white cow: her tail swings and she blinks. */
export const COW_PICTURE: VectorPicture = {
  parts: [
    {
      motion: { kind: 'swing', pivot: { x: 23, y: 44 }, degrees: 12, ms: 2000 },
      draw: (p) => (
        <G>
          <Line p={p} d="M23 44 C17 50 16 60 18 68" width={2.5} />
          <Path d="M18 66 C14 68 14 74 18 76 C22 74 22 68 18 66 Z" fill={p(SPOT)} stroke={p(INK)} strokeWidth={2} />
        </G>
      ),
    },
    {
      draw: (p) => (
        <G>
          {ground(p, 50, 92, 34)}
          {leg(p, 34, 56, 90, '#E8E4EF', SPOT)}
          {leg(p, 58, 56, 90, '#E8E4EF', SPOT)}
          <Shape
            p={p}
            d="M22 46 C22 36 34 34 50 34 C66 34 76 36 76 48 C76 60 68 64 50 64 C32 64 22 58 22 46 Z"
            fill="#FFFFFF"
          />
          <Path d="M32 37 C40 34 47 39 45 45 C43 51 34 51 31 45 C30 41 30 38 32 37 Z" fill={p(SPOT)} />
          <Path d="M54 50 C60 47 66 52 62 58 C58 63 50 59 54 50 Z" fill={p(SPOT)} />
          <Path d="M22 48 C24 52 28 54 30 52 C30 48 26 44 22 44 Z" fill={p(SPOT)} />
          <Shape p={p} d="M40 62 C40 70 50 70 50 62 Z" fill={PINK} width={2} />
          {leg(p, 24, 56, 90, '#FFFFFF', SPOT)}
          {leg(p, 66, 56, 90, '#FFFFFF', SPOT)}
          <Shape p={p} d="M71 20 C67 15 67 9 70 6 C72 11 74 13 77 15 Z" fill="#F3E3B5" width={2} />
          <Shape p={p} d="M89 20 C93 15 93 9 90 6 C88 11 86 13 83 15 Z" fill="#F3E3B5" width={2} />
          <Shape p={p} d="M70 22 C64 19 59 21 61 25 C63 28 68 27 71 26 Z" fill="#FFFFFF" width={2} />
          <Shape p={p} d="M90 22 C95 19 99 21 97.5 25 C96 28 92 27 89 26 Z" fill="#FFFFFF" width={2} />
          <Shape
            p={p}
            d="M68 24 C68 17 73 14 80 14 C87 14 92 17 92 24 L92 36 C92 44 88 48 80 48 C72 48 68 44 68 36 Z"
            fill="#FFFFFF"
          />
          <Path d="M70 18 C74 15 78 15 80 17 C80 22 76 26 71 25 Z" fill={p(SPOT)} />
          <Shape
            p={p}
            d="M68 37 C68 32 73 30 80 30 C87 30 92 32 92 37 C92 44 88 48 80 48 C72 48 68 44 68 37 Z"
            fill={PINK}
          />
          <Ellipse cx={75.5} cy={39} rx={1.8} ry={2.4} fill={p(INK)} />
          <Ellipse cx={84.5} cy={39} rx={1.8} ry={2.4} fill={p(INK)} />
          <Line p={p} d="M76 44 Q80 46 84 44" width={1.6} />
        </G>
      ),
    },
    { motion: { kind: 'blink', pivot: { x: 80, y: 24 }, ms: 3900 }, draw: (p) => eyes(p, 24, 5.5, 2.4, 3.1, 80) },
  ],
};

const PIG = '#FFB3C1';
const PIG_SHADE = '#F28FA8';

/** A round pink pig: its curly tail wiggles and it blinks. */
export const PIG_PICTURE: VectorPicture = {
  parts: [
    {
      motion: { kind: 'swing', pivot: { x: 23, y: 47 }, degrees: 14, ms: 1300 },
      draw: (p) => (
        <G>
          <Line p={p} d="M24 47 C15 46 14 37 20 36 C25 35 25 42 19 43" width={5} />
          <Line p={p} d="M24 47 C15 46 14 37 20 36 C25 35 25 42 19 43" color={PIG} width={2.4} />
        </G>
      ),
    },
    {
      draw: (p) => (
        <G>
          {ground(p, 52, 88, 34)}
          {leg(p, 34, 60, 84, PIG_SHADE, '#C9657E')}
          {leg(p, 62, 60, 84, PIG_SHADE, '#C9657E')}
          <Shape
            p={p}
            d="M22 52 C22 36 36 30 52 30 C70 30 84 38 84 52 C84 66 70 72 52 72 C36 72 22 68 22 52 Z"
            fill={PIG}
          />
          <Shade p={p} d="M25 60 C32 68 52 72 72 68 C64 74 38 74 27 66 Z" color={PIG_SHADE} />
          {leg(p, 26, 62, 86, PIG, '#C9657E')}
          {leg(p, 54, 62, 86, PIG, '#C9657E')}
          <Shape p={p} d="M64 30 L66 18 L76 27 Z" fill={PIG_SHADE} width={2} />
          <Shape
            p={p}
            d="M60 46 C60 34 68 28 76 28 C86 28 92 36 92 46 C92 56 86 62 76 62 C66 62 60 56 60 46 Z"
            fill={PIG}
          />
          <Shape p={p} d="M80 30 L88 20 L90 32 Z" fill={PIG_SHADE} width={2} />
          <Shape
            p={p}
            d="M84 50 C84 45 87 43 91 43 C95 43 97 45 97 50 C97 55 95 57 91 57 C87 57 84 55 84 50 Z"
            fill="#F7A0B6"
          />
          <Ellipse cx={89} cy={50} rx={1.2} ry={2} fill={p('#B44D68')} />
          <Ellipse cx={93} cy={50} rx={1.2} ry={2} fill={p('#B44D68')} />
          <Line p={p} d="M74 54 Q78 57 82 55" width={1.6} />
          {cheeks(p, 51, 0, 3, 68, '#FF7E9E')}
          <Shine p={p} d="M32 40 C38 35 46 33 54 33" />
        </G>
      ),
    },
    { motion: { kind: 'blink', pivot: { x: 78, y: 41 }, ms: 3600 }, draw: (p) => eyes(p, 41, 4.5, 2.2, 3, 79) },
  ],
};

const WOOL = '#FFF8EC';
const WOOL_CIRCLES: readonly (readonly [number, number, number])[] = [
  [30, 47, 11],
  [40, 39, 11],
  [53, 37, 11],
  [65, 41, 10],
  [70, 52, 10],
  [60, 61, 11],
  [46, 62, 11],
  [32, 58, 11],
  [50, 50, 14],
];
const SHEEP_FACE = '#4A4458';

/** A fluffy sheep: it nods and blinks. */
export const SHEEP_PICTURE: VectorPicture = {
  parts: [
    {
      draw: (p) => (
        <G>
          {ground(p, 50, 90, 32)}
          {[30, 40, 56, 64].map((x) => leg(p, x, 62, 88, SHEEP_FACE))}
          {WOOL_CIRCLES.map(([cx, cy, r]) => (
            <Circle key={`o${cx}${cy}`} cx={cx} cy={cy} r={r} fill={p(INK)} stroke={p(INK)} strokeWidth={LINE * 2} />
          ))}
          {WOOL_CIRCLES.map(([cx, cy, r]) => (
            <Circle key={`f${cx}${cy}`} cx={cx} cy={cy} r={r} fill={p(WOOL)} />
          ))}
          <Path
            d="M36 44 C38 42 41 42 43 44 M50 56 C52 54 55 54 57 56 M30 56 C32 54 35 54 37 56"
            stroke={p('#E8DCC6')}
            strokeWidth={2}
            fill="none"
            strokeLinecap="round"
          />
        </G>
      ),
    },
    {
      motion: { kind: 'swing', pivot: { x: 72, y: 48 }, degrees: 6, ms: 2600 },
      draw: (p) => (
        <G>
          <Shape p={p} d="M72 44 L61 45 C59 47 61 51 64 50 L72 50 Z" fill={SHEEP_FACE} width={2} />
          <Shape
            p={p}
            d="M70 46 C70 37 75 33 81 33 C87 33 92 37 92 46 C92 56 87 61 81 61 C75 61 70 56 70 46 Z"
            fill={SHEEP_FACE}
          />
          {[
            [76, 33, 5],
            [82, 31, 5.5],
            [88, 34, 4.5],
          ].map(([cx, cy, r]) => (
            <Circle key={cx} cx={cx} cy={cy} r={r} fill={p(WOOL)} stroke={p(INK)} strokeWidth={2} />
          ))}
          <Ellipse cx={76.5} cy={44} rx={3.2} ry={3.6} fill={p('#FFFFFF')} />
          <Ellipse cx={86.5} cy={44} rx={3.2} ry={3.6} fill={p('#FFFFFF')} />
          <Ellipse cx={77} cy={44.5} rx={1.6} ry={2.2} fill={p(INK)} />
          <Ellipse cx={87} cy={44.5} rx={1.6} ry={2.2} fill={p(INK)} />
          <Ellipse cx={79} cy={53} rx={1} ry={1.4} fill={p('#2A2535')} />
          <Ellipse cx={84} cy={53} rx={1} ry={1.4} fill={p('#2A2535')} />
          <Line p={p} d="M78.5 56.5 Q81.5 58.5 84.5 56.5" color="#FFB3C1" width={1.4} />
        </G>
      ),
    },
  ],
};

const HEN = '#FFFFFF';
const HEN_SHADE = '#ECE6F4';
const COMB = '#E2554B';

/** A white hen that pecks the ground. */
export const HEN_PICTURE: VectorPicture = {
  motion: { kind: 'swing', pivot: { x: 46, y: 88 }, degrees: 5, ms: 1600 },
  parts: [
    {
      draw: (p) => (
        <G>
          {ground(p, 46, 91, 24)}
          <Line p={p} d="M40 74 L40 88 M34 89 L46 89 M52 74 L52 88 M46 89 L58 89" color="#FF9F1C" width={3} />
          <Shape p={p} d="M23 50 C14 40 14 26 21 21 C23 30 27 36 32 41 Z" fill={HEN_SHADE} />
          <Shape p={p} d="M20 54 C11 46 9 34 14 28 C17 37 22 44 28 48 Z" fill={HEN} />
          <Shape
            p={p}
            d="M20 54 C20 38 34 32 48 35 C53 25 59 18 68 18 C78 18 83 26 81 36 C79 42 75 45 73 51 C71 67 59 77 45 77 C31 77 20 68 20 54 Z"
            fill={HEN}
          />
          <Shade p={p} d="M24 62 C30 72 46 76 62 70 C56 78 34 79 25 68 Z" color={HEN_SHADE} />
          <Shape p={p} d="M35 50 C43 45 56 47 61 56 C55 65 42 65 35 56 Z" fill={HEN_SHADE} />
          <Line p={p} d="M41 55 Q48 58 55 56 M41 51 Q48 54 56 52" width={1.4} color="#B9B2C9" />
          <Shape p={p} d="M61 19 C60 12 65 10 67 14 C67 9 72 8 74 13 C76 10 81 12 78 19 Z" fill={COMB} width={2} />
          <Shape p={p} d="M80 27 L91 31 L80 35 Z" fill="#FFB020" width={2} />
          <Shape p={p} d="M79 36 C82 41 79 44 76 40 Z" fill={COMB} width={1.8} />
        </G>
      ),
    },
    { motion: { kind: 'blink', pivot: { x: 72, y: 26 }, ms: 3300 }, draw: (p) => eye(p, 72, 26, 2.6) },
  ],
};

const BUNNY = '#F2EEF7';
const BUNNY_SHADE = '#DAD3E6';
const CREAM = '#FFFBF4';

/** A bunny sitting up: its long ears twitch and it blinks. */
export const RABBIT_PICTURE: VectorPicture = {
  parts: [
    {
      motion: { kind: 'swing', pivot: { x: 50, y: 28 }, degrees: 5, ms: 2400 },
      draw: (p) => (
        <G>
          <Shape p={p} d="M38 30 C31 17 31 3 38 3 C45 3 47 17 46 29 Z" fill={BUNNY} />
          <Path d="M39 25 C35 16 35 8 38.5 8 C42 8 43 16 42.5 25 Z" fill={p(BLUSH)} />
          <Shape p={p} d="M54 29 C53 17 55 3 62 3 C69 3 69 17 62 30 Z" fill={BUNNY} />
          <Path d="M57.5 25 C57 16 58 8 61.5 8 C65 8 65 16 61 25 Z" fill={p(BLUSH)} />
        </G>
      ),
    },
    {
      draw: (p) => (
        <G>
          {sittingBody(p, BUNNY, BUNNY_SHADE, CREAM)}
          <Ellipse cx={50} cy={41} rx={22} ry={18} fill={p(BUNNY)} stroke={p(INK)} strokeWidth={LINE} />
          <Shade p={p} d="M29 46 C32 54 40 59 50 59 C40 57 33 52 29 46 Z" color={BUNNY_SHADE} />
          <Ellipse cx={45} cy={48} rx={5.5} ry={4.5} fill={p(CREAM)} />
          <Ellipse cx={55} cy={48} rx={5.5} ry={4.5} fill={p(CREAM)} />
          <Shape p={p} d="M47.5 44 L52.5 44 L50 47 Z" fill="#FF7E9E" width={1.4} />
          <Shape p={p} d="M47.6 50 L52.4 50 L52.4 54.5 L47.6 54.5 Z" fill="#FFFFFF" width={1.4} />
          <Line p={p} d="M50 50 L50 54.5" width={1} />
          <Line p={p} d="M50 47 L50 50" width={1.4} />
          {cheeks(p, 47, 13, 3.4)}
          <Line p={p} d="M40 48 L27 46 M40 50.5 L28 53 M60 48 L73 46 M60 50.5 L72 53" width={1.1} />
        </G>
      ),
    },
    { motion: { kind: 'blink', pivot: { x: 50, y: 38 }, ms: 3700 }, draw: (p) => eyes(p, 38, 9, 3.3, 4.2) },
  ],
};

const MOUSE = '#A9A4B8';
const MOUSE_SHADE = '#918BA3';
const MOUSE_LIGHT = '#E9E6F0';

/** A little grey mouse with big round ears: its tail curls and uncurls. */
export const MOUSE_PICTURE: VectorPicture = {
  parts: [
    {
      motion: { kind: 'swing', pivot: { x: 66, y: 86 }, degrees: 10, ms: 1800 },
      draw: (p) => (
        <G>
          <Line p={p} d="M64 87 C80 89 89 79 86 68 C84 62 77 63 79 69" width={5} />
          <Line p={p} d="M64 87 C80 89 89 79 86 68 C84 62 77 63 79 69" color="#F5A3B8" width={2.4} />
        </G>
      ),
    },
    {
      draw: (p) => (
        <G>
          {sittingBody(p, MOUSE, MOUSE_SHADE, MOUSE_LIGHT)}
          <Circle cx={29} cy={25} r={13} fill={p(MOUSE)} stroke={p(INK)} strokeWidth={LINE} />
          <Circle cx={29} cy={25} r={8} fill={p(BLUSH)} />
          <Circle cx={71} cy={25} r={13} fill={p(MOUSE)} stroke={p(INK)} strokeWidth={LINE} />
          <Circle cx={71} cy={25} r={8} fill={p(BLUSH)} />
          <Ellipse cx={50} cy={42} rx={20} ry={17} fill={p(MOUSE)} stroke={p(INK)} strokeWidth={LINE} />
          <Shade p={p} d="M31 47 C34 54 42 59 50 59 C41 56 35 52 31 47 Z" color={MOUSE_SHADE} />
          <Ellipse cx={50} cy={50} rx={8} ry={5.5} fill={p(MOUSE_LIGHT)} />
          <Circle cx={50} cy={47.5} r={2.8} fill={p('#FF7E9E')} stroke={p(INK)} strokeWidth={1.4} />
          <Line p={p} d="M50 50.3 Q50 53 47 53 M50 50.3 Q50 53 53 53" width={1.4} />
          {cheeks(p, 48, 12, 3)}
          <Line p={p} d="M42 49 L29 46 M42 51.5 L30 54 M58 49 L71 46 M58 51.5 L70 54" width={1.1} />
        </G>
      ),
    },
    { motion: { kind: 'blink', pivot: { x: 50, y: 39 }, ms: 3500 }, draw: (p) => eyes(p, 39, 8, 3.3, 4.1) },
  ],
};

const WOLF = '#8E8AA3';
const WOLF_SHADE = '#77728E';
const WOLF_LIGHT = '#E7E4EE';

/** A grey wolf sitting: its bushy tail sweeps and it blinks. */
export const WOLF_PICTURE: VectorPicture = {
  parts: [
    {
      motion: { kind: 'swing', pivot: { x: 68, y: 84 }, degrees: 8, ms: 2500 },
      draw: (p) => (
        <G>
          <Shape p={p} d="M66 86 C82 89 94 77 90 62 C88 55 81 56 82 63 C83 72 78 78 66 80 Z" fill={WOLF} />
          <Path d="M89 60 C88 55 82 56 82 61 C85 62 88 62 89 60 Z" fill={p(WOLF_LIGHT)} />
        </G>
      ),
    },
    {
      draw: (p) => (
        <G>
          {sittingBody(p, WOLF, WOLF_SHADE, WOLF_LIGHT)}
          <Shape
            p={p}
            d="M24 32 L27 7 L43 21 C47 19 53 19 57 21 L73 7 L76 32 C78 44 69 53 58 57 L50 62 L42 57 C31 53 22 44 24 32 Z"
            fill={WOLF}
          />
          <Path d="M29 25 L30.5 13 L39 21 Z" fill={p(WOLF_SHADE)} />
          <Path d="M71 25 L69.5 13 L61 21 Z" fill={p(WOLF_SHADE)} />
          <Path
            d="M35 36 C39 32 46 34 50 40 C54 34 61 32 65 36 C67 45 61 53 50 61 C39 53 33 45 35 36 Z"
            fill={p(WOLF_LIGHT)}
          />
          <Ellipse cx={50} cy={49} rx={4.6} ry={3.2} fill={p(INK)} />
          <Ellipse cx={48.8} cy={48.2} rx={1.4} ry={0.8} fill={p(SHINE)} />
          <Line p={p} d="M50 52 L50 55 M46 56 Q50 59 54 56" width={1.5} />
          <Path d="M40 26 L45 30 M60 26 L55 30" stroke={p(WOLF_SHADE)} strokeWidth={2.5} strokeLinecap="round" />
        </G>
      ),
    },
    { motion: { kind: 'blink', pivot: { x: 50, y: 37 }, ms: 4000 }, draw: (p) => eyes(p, 37, 9, 3.2, 4) },
  ],
};

const BEAR = '#A06A3F';
const BEAR_SHADE = '#875632';
const BEAR_LIGHT = '#E8C597';

/** A brown teddy bear sitting: it sways and blinks. */
export const BEAR_PICTURE: VectorPicture = {
  motion: { kind: 'swing', pivot: { x: 50, y: 90 }, degrees: 3, ms: 2800 },
  parts: [
    {
      draw: (p) => (
        <G>
          {ground(p, 50, 94, 26)}
          {sittingBody(p, BEAR, BEAR_SHADE, BEAR_LIGHT)}
          <Ellipse
            cx={26}
            cy={66}
            rx={7}
            ry={11}
            fill={p(BEAR)}
            stroke={p(INK)}
            strokeWidth={LINE}
            transform="rotate(20 26 66)"
          />
          <Ellipse
            cx={74}
            cy={66}
            rx={7}
            ry={11}
            fill={p(BEAR)}
            stroke={p(INK)}
            strokeWidth={LINE}
            transform="rotate(-20 74 66)"
          />
          <Circle cx={30} cy={20} r={9} fill={p(BEAR)} stroke={p(INK)} strokeWidth={LINE} />
          <Circle cx={30} cy={20} r={4.5} fill={p(BEAR_LIGHT)} />
          <Circle cx={70} cy={20} r={9} fill={p(BEAR)} stroke={p(INK)} strokeWidth={LINE} />
          <Circle cx={70} cy={20} r={4.5} fill={p(BEAR_LIGHT)} />
          <Circle cx={50} cy={38} r={22} fill={p(BEAR)} stroke={p(INK)} strokeWidth={LINE} />
          <Shade p={p} d="M29 44 C32 53 40 59 50 60 C40 57 33 51 29 44 Z" color={BEAR_SHADE} />
          <Ellipse cx={50} cy={47} rx={10} ry={8} fill={p(BEAR_LIGHT)} stroke={p(INK)} strokeWidth={2} />
          <Ellipse cx={50} cy={43.5} rx={4.4} ry={3.2} fill={p(INK)} />
          <Ellipse cx={48.8} cy={42.6} rx={1.3} ry={0.8} fill={p(SHINE)} />
          <Line p={p} d="M50 46.5 L50 49.5 M46 50 Q50 53.5 54 50" width={1.5} />
          {cheeks(p, 45, 15, 3.2)}
        </G>
      ),
    },
    { motion: { kind: 'blink', pivot: { x: 50, y: 34 }, ms: 4100 }, draw: (p) => eyes(p, 34, 9, 3.2, 4) },
  ],
};
