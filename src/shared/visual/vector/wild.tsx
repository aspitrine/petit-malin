import { Circle, Ellipse, G, Path } from 'react-native-svg';

import { INK } from '../drawings/palette';
import { sittingBody } from './farm';
import { BLUSH, cheeks, eye, eyes, ground, Line, LINE, Shade, Shape, Shine } from './kit';
import type { Paint, VectorPicture } from './VectorPictureView';

/** A thick leg seen from the side, `x` being its left edge. */
function pillar(p: Paint, x: number, top: number, bottom: number, width: number, fill: string) {
  return (
    <Shape
      key={x}
      p={p}
      d={`M${x} ${top} L${x} ${bottom - 3} Q${x} ${bottom} ${x + 3} ${bottom} L${x + width - 3} ${bottom} Q${x + width} ${bottom} ${x + width} ${bottom - 3} L${x + width} ${top} Z`}
      fill={fill}
    />
  );
}

const ELEPHANT = '#A9B4C8';
const ELEPHANT_SHADE = '#8E9AB0';

/** A grey elephant: it flaps its big ear, swings its trunk and blinks. */
export const ELEPHANT_PICTURE: VectorPicture = {
  parts: [
    {
      draw: (p) => (
        <G>
          {ground(p, 50, 92, 36)}
          <Line p={p} d="M17 50 C11 54 10 60 12 64" width={2.2} />
          {pillar(p, 32, 60, 90, 12, ELEPHANT_SHADE)}
          {pillar(p, 52, 60, 90, 12, ELEPHANT_SHADE)}
          <Shape
            p={p}
            d="M16 52 C16 36 30 28 48 28 C64 28 74 36 74 52 C74 66 64 72 48 72 C30 72 16 66 16 52 Z"
            fill={ELEPHANT}
          />
          <Shade p={p} d="M19 60 C26 68 46 72 66 68 C58 74 30 74 21 66 Z" color={ELEPHANT_SHADE} />
          {pillar(p, 20, 62, 91, 13, ELEPHANT)}
          {pillar(p, 58, 62, 91, 13, ELEPHANT)}
          <Path d="M22 88 L22 91 M26 88 L26 91 M64 88 L64 91 M68 88 L68 91" stroke={p('#F2EEF7')} strokeWidth={2} />
          <Circle cx={74} cy={40} r={18} fill={p(ELEPHANT)} stroke={p(INK)} strokeWidth={LINE} />
          <Shine p={p} d="M28 36 C34 32 42 31 50 31" />
          <Shape p={p} d="M83 54 C87 58 92 58 95 55 C91 55 88 53 86 50 Z" fill="#FFF6DD" width={1.8} />
        </G>
      ),
    },
    {
      motion: { kind: 'swing', pivot: { x: 86, y: 46 }, degrees: 8, ms: 2200 },
      draw: (p) => (
        <Shape
          p={p}
          d="M82 46 C90 48 93 58 91 68 C90 74 92 78 95 78 C97 78 97 75 96 74 C95 73 94 72 95 68 C97 58 95 46 88 40 Z"
          fill={ELEPHANT}
        />
      ),
    },
    {
      motion: { kind: 'flap', pivot: { x: 66, y: 40 }, amount: 0.25, ms: 1800 },
      draw: (p) => (
        <G>
          <Shape p={p} d="M66 25 C52 21 43 31 45 44 C47 55 58 59 66 55 Z" fill="#BCC6D6" />
          <Path d="M63 30 C55 28 50 35 51 43 C52 50 57 52 62 50 Z" fill={p('#F2C4CF')} />
        </G>
      ),
    },
    { motion: { kind: 'blink', pivot: { x: 78, y: 36 }, ms: 4200 }, draw: (p) => eye(p, 78, 36, 2.6) },
  ],
};

const DINO = '#7BC86C';
const DINO_SHADE = '#5EAA54';
const DINO_BELLY = '#D8F0B0';
const PLATE = '#FF9F1C';
const PLATES: readonly (readonly [number, number])[] = [
  [32, 42],
  [41, 38],
  [50, 37],
  [59, 38],
];

/** A friendly long-necked dinosaur: it nods its head and blinks. */
export const DINOSAUR_PICTURE: VectorPicture = {
  parts: [
    {
      draw: (p) => (
        <G>
          {ground(p, 46, 91, 36)}
          {pillar(p, 36, 62, 88, 10, DINO_SHADE)}
          {pillar(p, 54, 62, 88, 10, DINO_SHADE)}
          {PLATES.map(([x, y]) => (
            <Shape key={x} p={p} d={`M${x - 5} ${y + 4} L${x} ${y - 6} L${x + 5} ${y + 4} Z`} fill={PLATE} width={2} />
          ))}
          <Shape p={p} d="M24 56 C14 60 6 58 2 50 C10 54 18 52 28 48 Z" fill={DINO} />
          <Shape
            p={p}
            d="M22 58 C22 44 34 38 50 38 C64 38 72 46 72 58 C72 68 64 72 50 72 C34 72 22 68 22 58 Z"
            fill={DINO}
          />
          <Shade p={p} d="M30 64 C38 70 58 71 68 64 C64 72 36 74 30 64 Z" color={DINO_BELLY} />
          <Circle cx={36} cy={50} r={3} fill={p(DINO_SHADE)} />
          <Circle cx={46} cy={46} r={2.2} fill={p(DINO_SHADE)} />
          <Circle cx={56} cy={52} r={2.6} fill={p(DINO_SHADE)} />
          {pillar(p, 28, 64, 90, 11, DINO)}
          {pillar(p, 60, 64, 90, 11, DINO)}
        </G>
      ),
    },
    {
      motion: { kind: 'swing', pivot: { x: 66, y: 50 }, degrees: 6, ms: 2600 },
      draw: (p) => (
        <G>
          <Shape
            p={p}
            d="M60 48 C62 32 66 20 74 14 C80 9 91 11 93 18 C95 25 88 28 82 28 C78 28 76 32 74 42 L71 54 Z"
            fill={DINO}
          />
          <Line p={p} d="M85 24 Q89 25.5 92 23" width={1.6} />
          <Circle cx={90} cy={16.5} r={0.9} fill={p(INK)} />
          {cheeks(p, 23, 0, 2.6, 80)}
          {eye(p, 82, 17, 2.4)}
        </G>
      ),
    },
  ],
};

const SHELL = '#6FBF73';
const SHELL_LINE = '#3F8A49';
const SKIN = '#B5DC7A';

/** A turtle: it pokes its head out and in, and walks along. */
export const TURTLE_PICTURE: VectorPicture = {
  motion: { kind: 'hop', height: 1.5, ms: 1600 },
  parts: [
    {
      motion: { kind: 'swing', pivot: { x: 76, y: 62 }, degrees: 7, ms: 2400 },
      draw: (p) => (
        <G>
          <Shape p={p} d="M72 58 C76 49 87 47 93 53 C98 58 96 66 90 68 C84 70 78 68 72 66 Z" fill={SKIN} />
          {eye(p, 86, 56, 2.4)}
          <Line p={p} d="M86 63 Q90 65 93 62" width={1.5} />
          {cheeks(p, 61, 0, 2.2, 83)}
        </G>
      ),
    },
    {
      draw: (p) => (
        <G>
          {ground(p, 50, 86, 34)}
          {[
            [26, 74],
            [40, 77],
            [60, 77],
            [74, 74],
          ].map(([cx, cy]) => (
            <Ellipse key={cx} cx={cx} cy={cy} rx={6.5} ry={8.5} fill={p(SKIN)} stroke={p(INK)} strokeWidth={LINE} />
          ))}
          <Shape p={p} d="M19 66 L8 70 L18 72 Z" fill={SKIN} width={2} />
          <Shape p={p} d="M18 66 C18 44 32 30 50 30 C68 30 82 44 82 66 Z" fill={SHELL} />
          <Path
            d="M42 42 L58 42 L64 54 L58 66 L42 66 L36 54 Z M42 42 L36 33 M58 42 L64 33 M64 54 L80 54 M36 54 L20 54"
            fill="none"
            stroke={p(SHELL_LINE)}
            strokeWidth={2.2}
            strokeLinejoin="round"
          />
          <Shine p={p} d="M30 44 C34 38 40 35 46 34" />
          <Shape p={p} d="M15 66 L85 66 C85 70 83 72 79 72 L21 72 C17 72 15 70 15 66 Z" fill="#E8C76A" />
        </G>
      ),
    },
  ],
};

const CROC = '#5DAE5B';
const CROC_DARK = '#468F45';
const CROC_BELLY = '#C9E59A';

/** A smiling crocodile: it snaps its jaw and blinks. */
export const CROCODILE_PICTURE: VectorPicture = {
  parts: [
    {
      motion: { kind: 'swing', pivot: { x: 68, y: 58 }, degrees: 9, ms: 1700 },
      draw: (p) => (
        <G>
          <Shape p={p} d="M66 58 L94 58 C97 58 97 62 93 63 L70 67 C67 67 66 63 66 58 Z" fill={CROC_BELLY} />
          <Path d="M76 60 L78 57 L80 60 M84 60 L86 57 L88 60" fill={p('#FFFFFF')} stroke={p(INK)} strokeWidth={1} />
        </G>
      ),
    },
    {
      draw: (p) => (
        <G>
          {ground(p, 48, 80, 42)}
          {[38, 64].map((x) => (
            <Shape key={x} p={p} d={`M${x} 64 L${x} 76 L${x + 9} 76 L${x + 8} 64 Z`} fill={CROC_DARK} />
          ))}
          <Shape p={p} d="M4 61 C14 56 22 52 30 50 L30 66 C22 66 12 64 4 61 Z" fill={CROC} />
          <Shape
            p={p}
            d="M26 52 C30 45 40 43 50 43 L64 43 C69 43 72 47 72 52 L72 62 C72 67 68 69 62 69 L32 69 C28 69 25 66 26 60 Z"
            fill={CROC}
          />
          <Shade
            p={p}
            d="M28 62 C34 66 56 67 70 62 C70 67 66 69 62 69 L32 69 C29 69 27 66 28 62 Z"
            color={CROC_BELLY}
          />
          {[34, 41, 48, 55, 62].map((x) => (
            <Path
              key={x}
              d={`M${x - 3} 44 Q${x} 38 ${x + 3} 44 Z`}
              fill={p(CROC_DARK)}
              stroke={p(INK)}
              strokeWidth={1.6}
            />
          ))}
          {[30, 56].map((x) => (
            <Shape key={x} p={p} d={`M${x} 64 L${x} 78 L${x + 10} 78 L${x + 9} 64 Z`} fill={CROC} />
          ))}
          <Shape p={p} d="M64 45 C68 38 75 37 80 41 L95 49 C98 51 97 56 94 56 L66 58 Z" fill={CROC} />
          <Path
            d="M73 56 L75 59 L77 56 M79 56 L81 59 L83 56 M85 56 L87 59 L89 56"
            fill={p('#FFFFFF')}
            stroke={p(INK)}
            strokeWidth={1}
          />
          <Circle cx={92.5} cy={50} r={1} fill={p(INK)} />
          <Circle cx={74} cy={39} r={6} fill={p(CROC)} stroke={p(INK)} strokeWidth={LINE} />
          {cheeks(p, 52, 0, 2.6, 82)}
        </G>
      ),
    },
    { motion: { kind: 'blink', pivot: { x: 74, y: 39 }, ms: 3800 }, draw: (p) => eye(p, 74.5, 39, 2.4) },
  ],
};

const ROO = '#D08A4E';
const ROO_SHADE = '#B6733C';
const ROO_LIGHT = '#F4D6AA';

/** A kangaroo hopping, with its baby peeking out of the pouch. */
export const KANGAROO_PICTURE: VectorPicture = {
  motion: { kind: 'hop', height: 5, ms: 1100 },
  parts: [
    {
      draw: (p) => (
        <G>
          <Shape p={p} d="M38 76 C26 80 13 84 6 86 C14 89 30 87 42 82 Z" fill={ROO_SHADE} />
          <Shape p={p} d="M40 82 L66 84 C70 84 70 90 66 90 L38 90 C34 90 34 84 40 82 Z" fill={ROO} />
          <Shape
            p={p}
            d="M34 76 C30 60 34 40 50 34 C60 32 66 40 66 52 C66 66 62 78 54 84 L40 84 C36 84 34 80 34 76 Z"
            fill={ROO}
          />
          <Shade p={p} d="M36 76 C34 62 38 46 46 38 C42 50 40 64 44 80 Z" color={ROO_SHADE} />
          <Circle cx={55} cy={62} r={5.5} fill={p(ROO)} stroke={p(INK)} strokeWidth={2} />
          <Shape p={p} d="M53 58 L52 52 L57 57 Z" fill={ROO} width={1.6} />
          <Circle cx={57} cy={61} r={1.1} fill={p(INK)} />
          <Shape p={p} d="M44 64 C44 76 64 76 64 64 C58 67 50 67 44 64 Z" fill={ROO_LIGHT} />
          <Line p={p} d="M60 48 C66 50 68 55 65 58" width={4.5} />
          <Line p={p} d="M60 48 C66 50 68 55 65 58" color={ROO} width={2} />
        </G>
      ),
    },
    {
      motion: { kind: 'swing', pivot: { x: 56, y: 36 }, degrees: 5, ms: 2200 },
      draw: (p) => (
        <G>
          <Shape p={p} d="M54 21 L51 4 L60 16 Z" fill={ROO_SHADE} width={2} />
          <Shape p={p} d="M58 19 L60 4 L65 17 Z" fill={ROO} width={2} />
          <Shape
            p={p}
            d="M50 30 C48 20 56 14 64 16 C72 18 80 22 80 28 C80 32 76 34 70 34 C64 36 54 38 50 30 Z"
            fill={ROO}
          />
          <Ellipse cx={79} cy={27} rx={1.8} ry={1.4} fill={p(INK)} />
          <Line p={p} d="M72 31 Q75 32.5 78 31" width={1.4} />
          {cheeks(p, 29, 0, 2.5, 66)}
          {eye(p, 66, 23, 2.4)}
        </G>
      ),
    },
  ],
};

const MONKEY = '#9B6A43';
const MONKEY_SHADE = '#82562F';
const MONKEY_FACE = '#F2D3A6';

/** A monkey: its curly tail sways and it blinks. */
export const MONKEY_PICTURE: VectorPicture = {
  parts: [
    {
      motion: { kind: 'swing', pivot: { x: 68, y: 84 }, degrees: 10, ms: 2000 },
      draw: (p) => (
        <G>
          <Line p={p} d="M66 86 C84 88 93 72 87 62 C83 56 75 60 79 66" width={7} />
          <Line p={p} d="M66 86 C84 88 93 72 87 62 C83 56 75 60 79 66" color={MONKEY} width={3.5} />
        </G>
      ),
    },
    {
      draw: (p) => (
        <G>
          {sittingBody(p, MONKEY, MONKEY_SHADE, MONKEY_FACE)}
          <Circle cx={25} cy={37} r={8.5} fill={p(MONKEY)} stroke={p(INK)} strokeWidth={LINE} />
          <Circle cx={25} cy={37} r={4.5} fill={p(MONKEY_FACE)} />
          <Circle cx={75} cy={37} r={8.5} fill={p(MONKEY)} stroke={p(INK)} strokeWidth={LINE} />
          <Circle cx={75} cy={37} r={4.5} fill={p(MONKEY_FACE)} />
          <Circle cx={50} cy={36} r={21} fill={p(MONKEY)} stroke={p(INK)} strokeWidth={LINE} />
          <Path d="M46 15 C48 10 52 10 54 13 C52 13 50 15 50 17 Z" fill={p(MONKEY)} stroke={p(INK)} strokeWidth={1.8} />
          <Path
            d="M50 29 C44 20 31 24 33 36 C34 46 42 54 50 54 C58 54 66 46 67 36 C69 24 56 20 50 29 Z"
            fill={p(MONKEY_FACE)}
            stroke={p(INK)}
            strokeWidth={2}
          />
          <Ellipse cx={47.5} cy={42} rx={1.1} ry={1.6} fill={p(INK)} />
          <Ellipse cx={52.5} cy={42} rx={1.1} ry={1.6} fill={p(INK)} />
          <Path
            d="M42 46 Q50 53 58 46 Z"
            fill={p('#C2412D')}
            stroke={p(INK)}
            strokeWidth={1.8}
            strokeLinejoin="round"
          />
          {cheeks(p, 43, 12, 3, 50, BLUSH)}
        </G>
      ),
    },
    { motion: { kind: 'blink', pivot: { x: 50, y: 35 }, ms: 3600 }, draw: (p) => eyes(p, 35, 7, 3, 3.8) },
  ],
};

const CHAMELEON = '#6CC24A';
const CHAMELEON_DARK = '#4C9A35';
const BRANCH = '#9A6232';

/** A chameleon on a branch: it rolls its big eye and curls its tail. */
export const CHAMELEON_PICTURE: VectorPicture = {
  parts: [
    {
      draw: (p) => (
        <G>
          <Shape p={p} d="M4 76 L96 71 L96 79 L4 84 Z" fill={BRANCH} />
          <Shape p={p} d="M84 72 C86 64 92 62 96 64 C94 70 90 72 84 72 Z" fill="#5CC46A" width={1.8} />
        </G>
      ),
    },
    {
      motion: { kind: 'swing', pivot: { x: 30, y: 64 }, degrees: 6, ms: 2600 },
      draw: (p) => (
        <G>
          <Line p={p} d="M32 62 C18 63 12 71 15 79 C18 86 29 84 29 78 C29 72 21 72 21 78" width={8} />
          <Line
            p={p}
            d="M32 62 C18 63 12 71 15 79 C18 86 29 84 29 78 C29 72 21 72 21 78"
            color={CHAMELEON}
            width={4.5}
          />
        </G>
      ),
    },
    {
      draw: (p) => (
        <G>
          <Line p={p} d="M42 70 L38 78 M62 70 L66 77" width={5} />
          <Line p={p} d="M42 70 L38 78 M62 70 L66 77" color={CHAMELEON_DARK} width={2.5} />
          <Shape
            p={p}
            d="M28 64 C28 46 44 36 60 38 C70 40 74 48 72 60 C70 68 62 72 50 72 L34 72 C30 72 28 68 28 64 Z"
            fill={CHAMELEON}
          />
          <Path
            d="M36 46 L40 52 M46 41 L49 48 M56 39 L58 46"
            stroke={p(CHAMELEON_DARK)}
            strokeWidth={3}
            strokeLinecap="round"
          />
          <Shade p={p} d="M30 66 C38 70 56 71 70 64 C68 70 60 72 50 72 L34 72 C31 72 29 70 30 66 Z" color="#B8E58C" />
          {[36, 44, 52, 60].map((x) => (
            <Path
              key={x}
              d={`M${x - 3} ${x === 36 ? 47 : 41} L${x} ${x === 36 ? 41 : 35} L${x + 3} ${x === 36 ? 45 : 39}`}
              fill={p(CHAMELEON_DARK)}
              stroke={p(INK)}
              strokeWidth={1.4}
              strokeLinejoin="round"
            />
          ))}
          <Shape p={p} d="M63 40 C68 33 81 33 90 42 C94 46 92 54 86 56 L70 58 Z" fill={CHAMELEON} />
          <Shape p={p} d="M63 40 C66 32 74 28 80 33 C74 34 68 37 66 42 Z" fill={CHAMELEON_DARK} width={1.8} />
          <Line p={p} d="M76 52 Q84 53 90 49" width={1.5} />
          {cheeks(p, 50, 0, 2.2, 82)}
          <Circle cx={77} cy={44} r={6.5} fill={p(CHAMELEON)} stroke={p(INK)} strokeWidth={2} />
          <Path d="M72 41 L82 41 M71 45 L83 45" stroke={p(CHAMELEON_DARK)} strokeWidth={1.3} />
        </G>
      ),
    },
    {
      motion: { kind: 'swing', pivot: { x: 77, y: 44 }, degrees: 25, ms: 3000 },
      draw: (p) => (
        <G>
          <Circle cx={79.5} cy={43} r={2.6} fill={p(INK)} />
          <Circle cx={80.3} cy={42.2} r={0.9} fill={p('#FFFFFF')} />
        </G>
      ),
    },
  ],
};

const SPIKES = '#8A5B3A';
const HEDGEHOG_FACE = '#F2D3A6';

/** Zigzag spikes along an arc around (46, 66). */
const SPIKE_PATH = (() => {
  const points = Array.from({ length: 27 }, (_, index) => {
    const angle = Math.PI + (index / 26) * Math.PI * 0.82;
    const radius = index % 2 === 0 ? 25 : 34;
    return `${(46 + Math.cos(angle) * radius).toFixed(1)} ${(66 + Math.sin(angle) * radius).toFixed(1)}`;
  });
  return `M${points.join(' L')} L60 70 L21 70 Z`;
})();

/** A hedgehog: its spikes bristle as it breathes, and it blinks. */
export const HEDGEHOG_PICTURE: VectorPicture = {
  parts: [
    {
      draw: (p) => (
        <G>
          {ground(p, 50, 80, 38)}
          <Ellipse cx={32} cy={76} rx={6} ry={4} fill={p(HEDGEHOG_FACE)} stroke={p(INK)} strokeWidth={2} />
          <Ellipse cx={60} cy={76} rx={6} ry={4} fill={p(HEDGEHOG_FACE)} stroke={p(INK)} strokeWidth={2} />
          <Shape
            p={p}
            d="M16 70 C16 56 28 46 46 46 C62 46 72 52 78 58 L91 63 C95 65 94 72 89 72 L22 74 C18 74 16 72 16 70 Z"
            fill={HEDGEHOG_FACE}
          />
        </G>
      ),
    },
    {
      motion: { kind: 'pulse', pivot: { x: 46, y: 66 }, amount: 0.04, ms: 2200 },
      draw: (p) => (
        <G>
          <Path d={SPIKE_PATH} fill={p(SPIKES)} stroke={p(INK)} strokeWidth={LINE} strokeLinejoin="round" />
          <Path
            d="M30 52 L36 46 M44 44 L48 38 M56 46 L62 42"
            stroke={p('#B88660')}
            strokeWidth={2}
            strokeLinecap="round"
          />
        </G>
      ),
    },
    {
      draw: (p) => (
        <G>
          <Shape
            p={p}
            d="M58 50 C66 51 74 55 80 59 L91 63 C95 65 94 72 89 72 L60 72 C56 66 55 56 58 50 Z"
            fill={HEDGEHOG_FACE}
          />
          <Circle cx={92} cy={66} r={3.2} fill={p(INK)} />
          <Line p={p} d="M80 68 Q84 70 87 68" width={1.4} />
          {cheeks(p, 64, 0, 2.6, 74)}
        </G>
      ),
    },
    { motion: { kind: 'blink', pivot: { x: 74, y: 58 }, ms: 3400 }, draw: (p) => eye(p, 74, 58, 2.5) },
  ],
};

const SQUIRREL = '#D9772E';
const SQUIRREL_SHADE = '#B8601F';
const SQUIRREL_LIGHT = '#F7D3A6';

/** A squirrel holding a nut: its bushy tail sways and it blinks. */
export const SQUIRREL_PICTURE: VectorPicture = {
  parts: [
    {
      motion: { kind: 'swing', pivot: { x: 40, y: 78 }, degrees: 6, ms: 2400 },
      draw: (p) => (
        <G>
          <Shape
            p={p}
            d="M42 78 C20 80 6 62 10 42 C14 22 34 16 42 28 C46 34 38 40 31 40 C24 42 23 56 31 62 C38 67 44 71 42 78 Z"
            fill={SQUIRREL}
          />
          <Line p={p} d="M16 44 C18 32 28 26 36 28" color={SQUIRREL_LIGHT} width={3} opacity={0.8} />
        </G>
      ),
    },
    {
      draw: (p) => (
        <G>
          {ground(p, 54, 91, 22)}
          <Shape
            p={p}
            d="M38 84 C34 70 38 54 52 50 C62 48 70 56 70 68 C70 80 64 88 54 88 L42 88 C40 88 38 86 38 84 Z"
            fill={SQUIRREL}
          />
          <Shade p={p} d="M41 82 C38 70 42 58 50 53 C46 62 45 74 47 85 Z" color={SQUIRREL_SHADE} />
          <Ellipse cx={58} cy={72} rx={8} ry={11} fill={p(SQUIRREL_LIGHT)} />
          <Shape p={p} d="M46 88 L62 88 C64 88 64 84 62 84 L48 84 Z" fill={SQUIRREL} width={2} />
          <Ellipse cx={70} cy={62} rx={6} ry={7} fill={p('#A0703F')} stroke={p(INK)} strokeWidth={2} />
          <Line p={p} d="M70 56 L70 68" color="#7A4E2A" width={1.4} />
          <Ellipse cx={66} cy={60} rx={4} ry={3} fill={p(SQUIRREL)} stroke={p(INK)} strokeWidth={1.8} />
          <Ellipse cx={74} cy={60} rx={4} ry={3} fill={p(SQUIRREL)} stroke={p(INK)} strokeWidth={1.8} />
          <Shape p={p} d="M54 29 L51 15 L62 25 Z" fill={SQUIRREL_SHADE} width={2} />
          <Line p={p} d="M51 15 L49 11" width={2} />
          <Shape
            p={p}
            d="M48 40 C48 30 56 25 64 26 C72 27 76 32 80 38 C84 43 82 48 76 49 C68 51 58 52 52 48 C49 46 48 44 48 40 Z"
            fill={SQUIRREL}
          />
          <Ellipse cx={72} cy={44} rx={7} ry={4.5} fill={p(SQUIRREL_LIGHT)} />
          <Circle cx={80.5} cy={42} r={1.8} fill={p(INK)} />
          {cheeks(p, 44, 0, 2.6, 62)}
        </G>
      ),
    },
    { motion: { kind: 'blink', pivot: { x: 68, y: 35 }, ms: 3500 }, draw: (p) => eye(p, 68, 35, 2.6) },
  ],
};
