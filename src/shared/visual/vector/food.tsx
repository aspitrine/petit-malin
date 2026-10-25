import { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';

import { INK } from '../drawings/palette';
import { ground, Line, LINE, Shade, Shaded, Shape, Shine, SHINE } from './kit';
import type { Paint, VectorPicture } from './VectorPictureView';

const LEAF = '#5CC46A';
const LEAF_VEIN = '#3E9B4F';
const STEM = '#7A4A2A';

/** A leaf from (x, y) towards the upper right, with its vein. */
function leaf(p: Paint, x: number, y: number) {
  return (
    <G>
      <Shape
        p={p}
        d={`M${x} ${y} C${x + 3} ${y - 10} ${x + 15} ${y - 13} ${x + 23} ${y - 9} C${x + 19} ${y} ${x + 9} ${y + 4} ${x} ${y} Z`}
        fill={LEAF}
        width={2}
      />
      <Line p={p} d={`M${x + 2} ${y - 1} Q${x + 11} ${y - 5} ${x + 19} ${y - 7.5}`} color={LEAF_VEIN} width={1.5} />
    </G>
  );
}

const BANANA = 'M22 26 C16 54 38 84 72 82 C80 81 86 77 88 72 C80 74 62 74 50 64 C38 54 32 40 32 26 Z';

/** A ripe banana that rocks gently. */
export const BANANA_PICTURE: VectorPicture = {
  motion: { kind: 'swing', pivot: { x: 52, y: 60 }, degrees: 5, ms: 2400 },
  parts: [
    {
      draw: (p) => (
        <G>
          {ground(p, 54, 90, 28)}
          <Shape p={p} d="M22 27 L19 15 L27 13 L32 27 Z" fill="#9C8A3A" />
          <Shaded
            p={p}
            d={BANANA}
            fill="#FFD84A"
            shade="#EDB92A"
            shadeD="M23 46 C28 66 46 81 70 82 C50 77 34 64 28 48 Z"
          >
            <Line p={p} d="M30 32 C32 50 44 64 64 74" color="#E6B020" width={2} />
            <Shine p={p} d="M27 36 C27 46 30 54 35 60" />
          </Shaded>
          <Circle cx={87} cy={73} r={2.6} fill={p('#5A3A22')} />
        </G>
      ),
    },
  ],
};

const STRAWBERRY =
  'M50 90 C34 88 18 66 18 48 C18 34 30 28 40 30 C44 31 47 33 50 34 C53 33 56 31 60 30 C70 28 82 34 82 48 C82 66 66 88 50 90 Z';
const SEEDS: readonly (readonly [number, number])[] = [
  [32, 46],
  [44, 44],
  [56, 44],
  [68, 46],
  [28, 58],
  [40, 56],
  [52, 56],
  [64, 58],
  [74, 56],
  [36, 68],
  [48, 68],
  [60, 68],
  [44, 79],
  [56, 79],
];

/** A strawberry: its leaves flutter. */
export const STRAWBERRY_PICTURE: VectorPicture = {
  motion: { kind: 'hop', height: 2, ms: 2200 },
  parts: [
    {
      draw: (p) => (
        <G>
          <Shaded
            p={p}
            d={STRAWBERRY}
            fill="#EF4A4A"
            shade="#CC3535"
            shadeD="M70 34 C84 46 78 70 54 88 C66 72 76 54 70 34 Z"
          >
            {SEEDS.map(([cx, cy]) => (
              <Ellipse key={`${cx}-${cy}`} cx={cx} cy={cy} rx={1.4} ry={2} fill={p('#FFE27A')} />
            ))}
            <Shine p={p} d="M26 44 C26 54 30 62 34 68" />
          </Shaded>
        </G>
      ),
    },
    {
      motion: { kind: 'swing', pivot: { x: 50, y: 30 }, degrees: 7, ms: 1800 },
      draw: (p) => (
        <G>
          <Line p={p} d="M50 30 C50 22 52 16 55 12" color={STEM} width={3.5} />
          <Shape p={p} d="M50 34 L36 25 L45 30 L40 17 L50 27 L60 17 L55 30 L64 25 Z" fill={LEAF} width={2} />
        </G>
      ),
    },
  ],
};

/** Small pits on an orange's skin. */
const PITS: readonly (readonly [number, number])[] = [
  [36, 46],
  [46, 40],
  [60, 44],
  [68, 56],
  [40, 62],
  [54, 58],
  [62, 72],
  [46, 76],
  [32, 68],
];

/** An orange: its leaf flutters and the fruit bounces. */
export const ORANGE_PICTURE: VectorPicture = {
  motion: { kind: 'hop', height: 3, ms: 2000 },
  parts: [
    {
      draw: (p) => (
        <G>
          {ground(p, 50, 92, 24)}
          <Circle cx={50} cy={58} r={31} fill={p('#FF9F1C')} />
          <Shade p={p} d="M70 34 C86 52 76 84 48 89 C70 80 80 58 70 34 Z" color="#EB8510" />
          {PITS.map(([cx, cy]) => (
            <Circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={1.1} fill={p('#E07B0C')} />
          ))}
          <Circle cx={50} cy={58} r={31} fill="none" stroke={p(INK)} strokeWidth={LINE} />
          <Shine p={p} d="M27 50 C28 42 33 36 40 32" />
          <Line p={p} d="M50 28 L51 22" color={STEM} width={3.5} />
        </G>
      ),
    },
    { motion: { kind: 'swing', pivot: { x: 51, y: 24 }, degrees: 10, ms: 1700 }, draw: (p) => leaf(p, 51, 24) },
  ],
};

/** Diamond marks on the pineapple's skin, inside its oval. */
const SCALES = Array.from({ length: 5 }, (_, row) => {
  const y = 46 + row * 9;
  const half = Math.sqrt(Math.max(0, 1 - ((y - 64) / 28) ** 2)) * 24 - 5;
  const offset = row % 2 === 0 ? 0 : 4.5;
  return Array.from({ length: 7 }, (__, col) => 50 - 27 + offset + col * 9)
    .filter((x) => Math.abs(x - 50) <= half)
    .map((x) => `M${x - 3} ${y - 2} L${x} ${y + 1.5} L${x + 3} ${y - 2}`)
    .join(' ');
}).join(' ');

/** A pineapple: its crown of leaves sways. */
export const PINEAPPLE_PICTURE: VectorPicture = {
  parts: [
    {
      motion: { kind: 'swing', pivot: { x: 50, y: 38 }, degrees: 6, ms: 2200 },
      draw: (p) => (
        <G>
          <Shape p={p} d="M50 40 L26 20 L44 36 Z" fill={LEAF_VEIN} width={2} />
          <Shape p={p} d="M50 40 L74 20 L56 36 Z" fill={LEAF_VEIN} width={2} />
          <Shape p={p} d="M50 40 L37 6 L47 32 L50 2 L53 32 L63 6 Z" fill={LEAF} width={2} />
        </G>
      ),
    },
    {
      draw: (p) => (
        <G>
          {ground(p, 50, 93, 22)}
          <Ellipse cx={50} cy={64} rx={24} ry={28} fill={p('#FFC23F')} />
          <Shade p={p} d="M64 42 C78 56 74 84 52 92 C66 80 70 60 64 42 Z" color="#F0A824" />
          <Path d={SCALES} fill="none" stroke={p('#C98614')} strokeWidth={1.8} strokeLinecap="round" />
          <Ellipse cx={50} cy={64} rx={24} ry={28} fill="none" stroke={p(INK)} strokeWidth={LINE} />
          <Shine p={p} d="M31 56 C31 50 33 45 37 41" />
        </G>
      ),
    },
  ],
};

const GRAPES: readonly (readonly [number, number])[] = [
  [38, 40],
  [50, 38],
  [62, 40],
  [32, 52],
  [44, 52],
  [56, 52],
  [68, 52],
  [38, 64],
  [50, 64],
  [62, 64],
  [44, 76],
  [56, 76],
  [50, 87],
];

/** A bunch of grapes swinging on its stem. */
export const GRAPES_PICTURE: VectorPicture = {
  motion: { kind: 'swing', pivot: { x: 52, y: 18 }, degrees: 5, ms: 2400 },
  parts: [
    {
      draw: (p) => (
        <G>
          <Line p={p} d="M50 34 C50 26 51 20 52 15" color={STEM} width={3.5} />
          {leaf(p, 52, 22)}
          {GRAPES.map(([cx, cy]) => (
            <G key={`${cx}-${cy}`}>
              <Circle cx={cx} cy={cy} r={8.5} fill={p('#8C5BD6')} stroke={p(INK)} strokeWidth={2.2} />
              <Path
                d={`M${cx + 2} ${cy + 7} C${cx + 6} ${cy + 5} ${cx + 8} ${cy + 1} ${cx + 8} ${cy - 2}`}
                stroke={p('#6F43B8')}
                strokeWidth={2.4}
                fill="none"
              />
              <Circle cx={cx - 3} cy={cy - 3} r={1.8} fill={p(SHINE)} opacity={0.75} />
            </G>
          ))}
        </G>
      ),
    },
  ],
};

const PEAR =
  'M50 22 C42 22 40 32 40 40 C40 48 26 54 26 70 C26 84 38 92 50 92 C62 92 74 84 74 70 C74 54 60 48 60 40 C60 32 58 22 50 22 Z';

const SPECKS: readonly (readonly [number, number])[] = [
  [36, 70],
  [44, 80],
  [56, 66],
  [48, 56],
  [62, 80],
];

/** A pear: its leaf flutters. */
export const PEAR_PICTURE: VectorPicture = {
  motion: { kind: 'swing', pivot: { x: 50, y: 92 }, degrees: 3, ms: 2600 },
  parts: [
    {
      draw: (p) => (
        <G>
          <Shaded p={p} d={PEAR} fill="#BFDB52" shade="#A3C43C" shadeD="M60 44 C76 58 76 84 54 92 C68 82 70 62 60 44 Z">
            {SPECKS.map(([cx, cy]) => (
              <Circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={0.9} fill={p('#7F9E2A')} />
            ))}
            <Shine p={p} d="M33 66 C33 60 36 56 40 53" />
          </Shaded>
          <Line p={p} d="M50 23 C50 17 52 13 55 10" color={STEM} width={3.5} />
        </G>
      ),
    },
    { motion: { kind: 'swing', pivot: { x: 52, y: 16 }, degrees: 10, ms: 1700 }, draw: (p) => leaf(p, 52, 16) },
  ],
};

/** A shiny round fruit with its shading and reflection. */
function cherry(p: Paint, cx: number, cy: number, r: number) {
  return (
    <G>
      <Circle cx={cx} cy={cy} r={r} fill={p('#D7263D')} />
      <Path
        d={`M${cx + r * 0.5} ${cy - r * 0.8} C${cx + r * 1.2} ${cy} ${cx + r * 0.6} ${cy + r} ${cx - r * 0.2} ${cy + r}`}
        fill={p('#B01C30')}
      />
      <Circle cx={cx} cy={cy} r={r} fill="none" stroke={p(INK)} strokeWidth={LINE} />
      <Circle cx={cx - r * 0.4} cy={cy - r * 0.4} r={r * 0.2} fill={p(SHINE)} opacity={0.75} />
    </G>
  );
}

/** Two cherries hanging from their stems, swinging. */
export const CHERRIES_PICTURE: VectorPicture = {
  motion: { kind: 'swing', pivot: { x: 56, y: 18 }, degrees: 7, ms: 2000 },
  parts: [
    {
      draw: (p) => (
        <G>
          <Line p={p} d="M34 60 C38 42 48 27 56 18 M63 63 C62 45 60 30 56 18" color="#6B4A2A" width={3} />
          {leaf(p, 56, 18)}
          {cherry(p, 33, 73, 15)}
          {cherry(p, 64, 77, 15)}
        </G>
      ),
    },
  ],
};

const CARROT = 'M37 34 C37 29 63 29 63 34 C63 50 57 72 52 90 C51 93 49 93 48 90 C43 72 37 50 37 34 Z';

/** A carrot: its green top waves. */
export const CARROT_PICTURE: VectorPicture = {
  parts: [
    {
      motion: { kind: 'swing', pivot: { x: 50, y: 32 }, degrees: 8, ms: 1900 },
      draw: (p) => (
        <G>
          <Shape p={p} d="M50 33 C44 23 36 16 29 16 C33 25 41 31 48 34 Z" fill={LEAF_VEIN} width={2} />
          <Shape p={p} d="M50 33 C58 23 66 18 73 20 C67 28 59 32 52 34 Z" fill={LEAF_VEIN} width={2} />
          <Shape p={p} d="M50 33 C49 21 52 10 57 5 C59 15 57 25 52 34 Z" fill={LEAF} width={2} />
        </G>
      ),
    },
    {
      draw: (p) => (
        <Shaded
          p={p}
          d={CARROT}
          fill="#FF8A1C"
          shade="#E8700C"
          shadeD="M56 32 C63 32 63 34 63 36 C62 54 57 74 51 92 C54 72 58 52 56 32 Z"
        >
          <Line
            p={p}
            d="M41 46 L47 46 M52 56 L58 56 M43 64 L48 64 M51 74 L55 74 M46 82 L49 82"
            color="#C9600A"
            width={1.8}
          />
          <Shine p={p} d="M42 38 C42 44 43 50 44 54" width={3} />
        </Shaded>
      ),
    },
  ],
};

const TOMATO = 'M50 30 C70 28 86 40 86 58 C86 76 70 88 50 88 C30 88 14 76 14 58 C14 40 30 28 50 30 Z';

/** A tomato that bounces. */
export const TOMATO_PICTURE: VectorPicture = {
  motion: { kind: 'hop', height: 3, ms: 1900 },
  parts: [
    {
      draw: (p) => (
        <G>
          {ground(p, 50, 93, 28)}
          <Shaded
            p={p}
            d={TOMATO}
            fill="#E8483D"
            shade="#C9372E"
            shadeD="M72 36 C90 50 84 80 56 88 C76 78 82 56 72 36 Z"
          >
            <Line p={p} d="M34 40 C30 52 30 66 36 76" color="#C9372E" width={2} opacity={0.6} />
            <Shine p={p} d="M24 52 C24 46 27 41 32 37" />
          </Shaded>
          <Shape
            p={p}
            d="M50 35 L41 24 L46 34 L33 32 L46 38 L41 45 L50 39 L59 45 L54 38 L67 32 L54 34 L59 24 Z"
            fill={LEAF}
            width={1.8}
          />
          <Line p={p} d="M50 34 L51 24" color={LEAF_VEIN} width={3} />
        </G>
      ),
    },
  ],
};

const PEPPERONI: readonly (readonly [number, number, number])[] = [
  [36, 38, 6],
  [62, 38, 6],
  [50, 56, 6],
  [46, 74, 4.5],
];

/** A slice of pizza with melting cheese. */
export const PIZZA_PICTURE: VectorPicture = {
  motion: { kind: 'hop', height: 2.5, ms: 2000 },
  parts: [
    {
      draw: (p) => (
        <G>
          <Shaded
            p={p}
            d="M15 29 C34 18 66 18 85 29 L52 92 C51 94 49 94 48 92 Z"
            fill="#FFD45A"
            shade="#F2BD3A"
            shadeD="M70 24 C76 25 80 27 85 29 L52 92 C51 94 50 93 51 90 Z"
          >
            <Path
              d="M30 44 C30 50 34 52 34 47 M64 52 C64 60 68 61 68 55"
              stroke={p('#F2BD3A')}
              strokeWidth={3}
              fill="none"
              strokeLinecap="round"
            />
            {PEPPERONI.map(([cx, cy, r]) => (
              <G key={`${cx}-${cy}`}>
                <Circle cx={cx} cy={cy} r={r} fill={p('#D9473B')} stroke={p(INK)} strokeWidth={1.8} />
                <Circle cx={cx - r * 0.3} cy={cy - r * 0.2} r={r * 0.2} fill={p('#B23128')} />
                <Circle cx={cx + r * 0.35} cy={cy + r * 0.3} r={r * 0.15} fill={p('#B23128')} />
              </G>
            ))}
            <Path d="M56 66 C58 62 62 62 63 65 C60 66 58 67 56 66 Z" fill={p(LEAF)} />
          </Shaded>
          <Shape
            p={p}
            d="M12 26 C33 12 67 12 88 26 C88 31 85 33 82 32 C64 22 36 22 18 32 C15 33 12 31 12 26 Z"
            fill="#E3A35A"
          />
          <Shine p={p} d="M24 22 C32 18 40 17 48 16" width={2.5} />
        </G>
      ),
    },
  ],
};

const SPRINKLES: readonly (readonly [number, number, string])[] = [
  [26, 76, '#5B9BE8'],
  [38, 80, '#FFD23F'],
  [52, 76, '#6CC24A'],
  [64, 80, '#9B6BE8'],
  [74, 75, '#5B9BE8'],
  [36, 52, '#FFD23F'],
  [56, 53, '#5B9BE8'],
];

/** A birthday cake with a candle whose flame flickers. */
export const CAKE_PICTURE: VectorPicture = {
  parts: [
    {
      draw: (p) => (
        <G>
          <Ellipse cx={50} cy={88} rx={42} ry={6} fill={p('#E8E4EF')} stroke={p(INK)} strokeWidth={LINE} />
          <Shaded
            p={p}
            d="M18 60 L82 60 L82 84 C82 87 80 88 77 88 L23 88 C20 88 18 87 18 84 Z"
            fill="#F7B2C4"
            shade="#EB97AD"
            shadeD="M70 60 L82 60 L82 84 C82 87 80 88 77 88 L70 88 Z"
          />
          <Shape
            p={p}
            d="M18 61 C18 56 82 56 82 61 L82 66 C79 71 75 64 71 68 C67 72 63 64 59 68 C55 72 51 64 47 68 C43 72 39 64 35 68 C31 72 27 64 23 68 C21 70 18 68 18 66 Z"
            fill="#FFFFFF"
          />
          <Shaded
            p={p}
            d="M28 40 L72 40 L72 58 L28 58 Z"
            fill="#FF8FAB"
            shade="#F2738F"
            shadeD="M64 40 L72 40 L72 58 L64 58 Z"
          />
          <Shape
            p={p}
            d="M28 41 C28 37 72 37 72 41 L72 45 C69 49 65 43 61 47 C57 50 53 43 49 47 C45 50 41 43 37 47 C33 50 30 46 28 45 Z"
            fill="#FFFFFF"
          />
          {SPRINKLES.map(([x, y, color]) => (
            <Line key={`${x}-${y}`} p={p} d={`M${x} ${y} L${x + 3} ${y - 2}`} color={color} width={2.4} />
          ))}
          <Rect x={47} y={22} width={6} height={17} rx={1.5} fill={p('#9DC6F5')} stroke={p(INK)} strokeWidth={2} />
          <Line p={p} d="M47 27 L53 25 M47 33 L53 31" color="#FFFFFF" width={2} />
          <Line p={p} d="M50 22 L50 19" width={1.6} />
        </G>
      ),
    },
    {
      motion: { kind: 'pulse', pivot: { x: 50, y: 20 }, amount: 0.18, ms: 500 },
      draw: (p) => (
        <G>
          <Shape p={p} d="M50 6 C56 12 55 18 50 20 C45 18 44 12 50 6 Z" fill="#FFB020" width={1.8} />
          <Path d="M50 11 C53 14 52.5 17 50 18 C47.5 17 47 14 50 11 Z" fill={p('#FFE27A')} />
        </G>
      ),
    },
  ],
};

/** A chocolate bar half unwrapped. */
export const CHOCOLATE_PICTURE: VectorPicture = {
  motion: { kind: 'swing', pivot: { x: 50, y: 88 }, degrees: 3, ms: 2400 },
  parts: [
    {
      draw: (p) => (
        <G>
          <Shape p={p} d="M24 14 L76 14 C78 14 80 16 80 18 L80 60 L20 60 L20 18 C20 16 22 14 24 14 Z" fill="#7A4A2A" />
          {[0, 1].map((col) =>
            [0, 1, 2].map((row) => (
              <G key={`${col}-${row}`}>
                <Rect
                  x={25 + col * 26}
                  y={19 + row * 13}
                  width={22}
                  height={10}
                  rx={2}
                  fill={p('#8E5A35')}
                  stroke={p('#5E3820')}
                  strokeWidth={1.5}
                />
                <Line
                  p={p}
                  d={`M${28 + col * 26} ${21.5 + row * 13} L${44 + col * 26} ${21.5 + row * 13}`}
                  color="#B07A4E"
                  width={1.6}
                />
              </G>
            )),
          )}
          <Shape
            p={p}
            d="M18 54 L25 49 L31 54 L37 48 L43 54 L50 49 L57 54 L63 48 L69 54 L75 49 L82 54 L82 86 C82 89 80 91 77 91 L23 91 C20 91 18 89 18 86 Z"
            fill="#D9D5E3"
          />
          <Shape p={p} d="M18 60 L82 60 L82 86 C82 89 80 91 77 91 L23 91 C20 91 18 89 18 86 Z" fill="#E2554B" />
          <Shade p={p} d="M70 60 L82 60 L82 86 C82 89 80 91 77 91 L70 91 Z" color="#C9453D" />
          <Path
            d="M50 84 C40 78 38 70 44 68 C47 67 49 69 50 71 C51 69 53 67 56 68 C62 70 60 78 50 84 Z"
            fill={p('#FFFFFF')}
          />
          <Path
            d="M18 60 L82 60 L82 86 C82 89 80 91 77 91 L23 91 C20 91 18 89 18 86 Z"
            fill="none"
            stroke={p(INK)}
            strokeWidth={LINE}
          />
        </G>
      ),
    },
  ],
};

const WALNUT = 'M50 20 C66 20 78 36 78 56 C78 76 66 90 50 90 C34 90 22 76 22 56 C22 36 34 20 50 20 Z';

/** A walnut in its wrinkled shell. */
export const WALNUT_PICTURE: VectorPicture = {
  motion: { kind: 'swing', pivot: { x: 50, y: 90 }, degrees: 4, ms: 2000 },
  parts: [
    {
      draw: (p) => (
        <G>
          {ground(p, 50, 93, 22)}
          <Shaded
            p={p}
            d={WALNUT}
            fill="#C8925A"
            shade="#AD7A45"
            shadeD="M64 24 C80 40 80 76 54 90 C72 76 74 46 64 24 Z"
          >
            <Line p={p} d="M50 22 C46 40 54 56 48 72 C46 80 50 86 50 89" color="#8C5E30" width={2.4} />
            <Line
              p={p}
              d="M32 36 C36 40 34 46 38 48 M30 56 C34 58 32 64 37 66 M34 76 C38 76 40 80 42 82 M66 38 C62 42 64 46 60 50 M68 58 C64 60 66 66 62 68 M64 78 C62 80 60 80 58 84"
              color="#8C5E30"
              width={1.8}
            />
            <Shine p={p} d="M28 48 C29 40 33 33 38 29" width={3} />
          </Shaded>
          <Path
            d="M48 20 L50 14 L52 20 Z"
            fill={p('#8C5E30')}
            stroke={p(INK)}
            strokeWidth={1.5}
            strokeLinejoin="round"
          />
        </G>
      ),
    },
  ],
};

const APRICOT = 'M50 28 C70 26 82 42 80 60 C78 78 66 88 50 88 C34 88 20 78 20 60 C20 42 32 28 50 28 Z';

/** An apricot: its leaf flutters. */
export const APRICOT_PICTURE: VectorPicture = {
  motion: { kind: 'hop', height: 2.5, ms: 2100 },
  parts: [
    {
      draw: (p) => (
        <G>
          {ground(p, 50, 92, 24)}
          <Shaded
            p={p}
            d={APRICOT}
            fill="#FFB25B"
            shade="#F29A3E"
            shadeD="M66 32 C84 46 80 80 54 88 C72 76 74 52 66 32 Z"
          >
            <Ellipse cx={64} cy={52} rx={9} ry={12} fill={p('#FF8A5B')} opacity={0.55} />
            <Line p={p} d="M50 30 C44 46 44 70 50 86" color="#E08A3A" width={2.2} />
            <Shine p={p} d="M28 54 C28 46 32 40 37 36" />
          </Shaded>
          <Line p={p} d="M50 29 L51 22" color={STEM} width={3.5} />
        </G>
      ),
    },
    { motion: { kind: 'swing', pivot: { x: 51, y: 24 }, degrees: 10, ms: 1700 }, draw: (p) => leaf(p, 51, 24) },
  ],
};

const FLORETS: readonly (readonly [number, number, number])[] = [
  [31, 44, 14],
  [50, 31, 16],
  [69, 44, 14],
  [42, 52, 12],
  [58, 52, 12],
];

const BUDS: readonly (readonly [number, number])[] = [
  [26, 40],
  [36, 46],
  [44, 26],
  [56, 30],
  [64, 40],
  [74, 46],
  [50, 44],
  [40, 56],
  [60, 56],
];

/** A broccoli that sways. */
export const BROCCOLI_PICTURE: VectorPicture = {
  motion: { kind: 'swing', pivot: { x: 50, y: 90 }, degrees: 4, ms: 2200 },
  parts: [
    {
      draw: (p) => (
        <G>
          {ground(p, 50, 92, 18)}
          <Shape p={p} d="M42 54 L39 87 C39 91 61 91 61 87 L58 54 Z" fill="#B8E08A" />
          <Line p={p} d="M46 60 L45 84 M54 62 L55 82" color="#93C766" width={2} />
          {FLORETS.map(([cx, cy, r]) => (
            <Circle key={`o${cx}-${cy}`} cx={cx} cy={cy} r={r} fill={p(INK)} stroke={p(INK)} strokeWidth={LINE * 2} />
          ))}
          {FLORETS.map(([cx, cy, r]) => (
            <Circle key={`f${cx}-${cy}`} cx={cx} cy={cy} r={r} fill={p('#4E9A47')} />
          ))}
          {BUDS.map(([cx, cy]) => (
            <Circle key={`b${cx}-${cy}`} cx={cx} cy={cy} r={3} fill={p('#6CBB5F')} />
          ))}
          <Shine p={p} d="M22 40 C24 34 28 31 32 30" width={2.5} />
        </G>
      ),
    },
  ],
};

/** Elbow pasta pieces on the plate: centre and angle of each. */
const ELBOWS: readonly (readonly [number, number, number])[] = [
  [30, 62, -20],
  [42, 56, 30],
  [56, 54, -10],
  [68, 60, 40],
  [36, 70, 60],
  [50, 66, 0],
  [62, 70, -40],
  [48, 46, 20],
];

/** A plate of macaroni, still steaming. */
export const MACARONI_PICTURE: VectorPicture = {
  parts: [
    {
      draw: (p) => (
        <G>
          <Ellipse cx={50} cy={72} rx={44} ry={16} fill={p('#FFFFFF')} stroke={p(INK)} strokeWidth={LINE} />
          <Ellipse cx={50} cy={70} rx={34} ry={11} fill={p('#EEEAF4')} />
          {ELBOWS.map(([cx, cy, angle]) => (
            <G key={`${cx}-${cy}`} transform={`rotate(${angle} ${cx} ${cy})`}>
              <Path
                d={`M${cx - 7} ${cy + 2} Q${cx} ${cy - 9} ${cx + 7} ${cy + 2}`}
                stroke={p(INK)}
                strokeWidth={9}
                fill="none"
                strokeLinecap="round"
              />
              <Path
                d={`M${cx - 7} ${cy + 2} Q${cx} ${cy - 9} ${cx + 7} ${cy + 2}`}
                stroke={p('#FFD45A')}
                strokeWidth={5}
                fill="none"
                strokeLinecap="round"
              />
              <Path
                d={`M${cx - 4} ${cy - 1} Q${cx} ${cy - 5} ${cx + 4} ${cy - 1}`}
                stroke={p(SHINE)}
                strokeWidth={1.4}
                fill="none"
                strokeLinecap="round"
                opacity={0.7}
              />
            </G>
          ))}
          <Circle cx={44} cy={62} r={1.6} fill={p('#6CC24A')} />
          <Circle cx={60} cy={60} r={1.6} fill={p('#6CC24A')} />
        </G>
      ),
    },
    {
      motion: { kind: 'hop', height: 4, ms: 2200 },
      draw: (p) => (
        <Line
          p={p}
          d="M40 34 C36 28 44 24 40 18 M52 32 C48 26 56 22 52 16 M64 34 C60 28 68 24 64 18"
          color="#B9B2C9"
          width={2.4}
          opacity={0.8}
        />
      ),
    },
  ],
};
