import { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';

import { INK } from '../drawings/palette';
import { cheeks, eye, eyes, ground, Line, LINE, Shade, Shape, Shine, SHINE } from './kit';
import type { VectorPicture } from './VectorPictureView';

/** A butterfly: its wings beat while it flutters up and down. */
export const BUTTERFLY_PICTURE: VectorPicture = {
  motion: { kind: 'hop', height: 4, ms: 1800 },
  parts: [
    {
      motion: { kind: 'flap', pivot: { x: 50, y: 50 }, amount: 0.45, ms: 700 },
      draw: (p) => (
        <G>
          <Shape p={p} d="M48 46 C36 22 13 16 11 31 C9 44 26 52 48 50 Z" fill="#8C6BE8" />
          <Shape p={p} d="M52 46 C64 22 87 16 89 31 C91 44 74 52 52 50 Z" fill="#8C6BE8" />
          <Shape p={p} d="M48 53 C30 54 19 66 25 77 C31 85 44 75 48 61 Z" fill="#FF7EB3" />
          <Shape p={p} d="M52 53 C70 54 81 66 75 77 C69 85 56 75 52 61 Z" fill="#FF7EB3" />
          {[
            [26, 32, 5],
            [74, 32, 5],
            [34, 66, 3.5],
            [66, 66, 3.5],
            [18, 38, 2.5],
            [82, 38, 2.5],
          ].map(([cx, cy, r]) => (
            <Circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} fill={p('#FFE27A')} stroke={p(INK)} strokeWidth={1.4} />
          ))}
        </G>
      ),
    },
    {
      draw: (p) => (
        <G>
          <Line p={p} d="M48 30 C46 22 42 18 38 17 M52 30 C54 22 58 18 62 17" width={1.8} />
          <Circle cx={38} cy={17} r={2.2} fill={p(INK)} />
          <Circle cx={62} cy={17} r={2.2} fill={p(INK)} />
          <Ellipse cx={50} cy={56} rx={4.5} ry={19} fill={p('#4A4458')} stroke={p(INK)} strokeWidth={2} />
          <Circle cx={50} cy={35} r={7} fill={p('#4A4458')} stroke={p(INK)} strokeWidth={2} />
          <Circle cx={47.5} cy={34} r={1.4} fill={p(SHINE)} />
          <Circle cx={52.5} cy={34} r={1.4} fill={p(SHINE)} />
          <Line p={p} d="M47.5 38 Q50 40 52.5 38" color={SHINE} width={1.2} />
        </G>
      ),
    },
  ],
};

const LADYBUG = '#E2554B';
const SPOTS: readonly (readonly [number, number, number])[] = [
  [38, 46, 5],
  [62, 46, 5],
  [33, 64, 4.5],
  [67, 64, 4.5],
  [41, 78, 4],
  [59, 78, 4],
];

/** A ladybug seen from above: it wiggles as it walks. */
export const LADYBUG_PICTURE: VectorPicture = {
  motion: { kind: 'swing', pivot: { x: 50, y: 60 }, degrees: 5, ms: 1400 },
  parts: [
    {
      draw: (p) => (
        <G>
          <Line
            p={p}
            d="M26 46 L14 40 M24 60 L11 60 M26 74 L14 82 M74 46 L86 40 M76 60 L89 60 M74 74 L86 82"
            width={2.5}
          />
          <Line p={p} d="M45 22 C42 14 38 11 34 11 M55 22 C58 14 62 11 66 11" width={1.8} />
          <Circle cx={34} cy={11} r={2.2} fill={p(INK)} />
          <Circle cx={66} cy={11} r={2.2} fill={p(INK)} />
          <Path d="M36 32 C36 18 64 18 64 32 Z" fill={p('#3B3550')} stroke={p(INK)} strokeWidth={LINE} />
          <Circle cx={44} cy={26} r={2.6} fill={p(SHINE)} />
          <Circle cx={56} cy={26} r={2.6} fill={p(SHINE)} />
          <Circle cx={44.6} cy={26.4} r={1.2} fill={p(INK)} />
          <Circle cx={56.6} cy={26.4} r={1.2} fill={p(INK)} />
          <Circle cx={50} cy={59} r={28} fill={p(LADYBUG)} />
          <Shade p={p} d="M72 46 C80 62 72 82 54 86 C68 78 76 64 72 46 Z" color="#C23F37" />
          {SPOTS.map(([cx, cy, r]) => (
            <Circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} fill={p('#3B3550')} />
          ))}
          <Circle cx={50} cy={59} r={28} fill="none" stroke={p(INK)} strokeWidth={LINE} />
          <Line p={p} d="M50 31 L50 87" width={2.2} />
          <Shine p={p} d="M30 48 C32 42 36 38 41 36" />
        </G>
      ),
    },
  ],
};

const FROG = '#6CC24A';
const FROG_SHADE = '#55A63A';
const FROG_LIGHT = '#CDEDA4';

/** A frog that hops and blinks its big eyes. */
export const FROG_PICTURE: VectorPicture = {
  motion: { kind: 'hop', height: 6, ms: 1500 },
  parts: [
    {
      draw: (p) => (
        <G>
          <Ellipse cx={23} cy={80} rx={12} ry={8} fill={p(FROG_SHADE)} stroke={p(INK)} strokeWidth={LINE} />
          <Ellipse cx={77} cy={80} rx={12} ry={8} fill={p(FROG_SHADE)} stroke={p(INK)} strokeWidth={LINE} />
          <Shape p={p} d="M24 84 C20 64 32 52 50 52 C68 52 80 64 76 84 Z" fill={FROG} />
          <Ellipse cx={50} cy={74} rx={14} ry={10} fill={p(FROG_LIGHT)} />
          <Shape p={p} d="M33 90 C33 84 38 82 42 84 C46 82 49 86 47 90 Z" fill={FROG_SHADE} width={2} />
          <Shape p={p} d="M53 90 C51 86 54 82 58 84 C62 82 67 84 67 90 Z" fill={FROG_SHADE} width={2} />
          <Shape
            p={p}
            d="M18 47 C18 32 32 28 50 30 C68 28 82 32 82 47 C82 59 68 63 50 63 C32 63 18 59 18 47 Z"
            fill={FROG}
          />
          <Circle cx={33} cy={29} r={11} fill={p(FROG)} stroke={p(INK)} strokeWidth={LINE} />
          <Circle cx={67} cy={29} r={11} fill={p(FROG)} stroke={p(INK)} strokeWidth={LINE} />
          <Circle cx={33} cy={29} r={7.5} fill={p(SHINE)} stroke={p(INK)} strokeWidth={1.5} />
          <Circle cx={67} cy={29} r={7.5} fill={p(SHINE)} stroke={p(INK)} strokeWidth={1.5} />
          <Path d="M32 50 Q50 61 68 50" fill="none" stroke={p(INK)} strokeWidth={2.2} strokeLinecap="round" />
          {cheeks(p, 52, 23, 4)}
          <Circle cx={45} cy={44} r={1} fill={p(INK)} />
          <Circle cx={55} cy={44} r={1} fill={p(INK)} />
        </G>
      ),
    },
    { motion: { kind: 'blink', pivot: { x: 50, y: 30 }, ms: 3200 }, draw: (p) => eyes(p, 30, 17, 3.6, 4.4) },
  ],
};

const FISH = '#FF8A3D';
const FISH_SHADE = '#E8702A';

/** A clownfish: its tail swishes as it swims, bubbles rise. */
export const FISH_PICTURE: VectorPicture = {
  motion: { kind: 'hop', height: 3, ms: 2400 },
  parts: [
    {
      motion: { kind: 'swing', pivot: { x: 22, y: 50 }, degrees: 14, ms: 800 },
      draw: (p) => <Shape p={p} d="M24 50 L6 33 C3 42 3 58 6 67 Z" fill={FISH} />,
    },
    {
      draw: (p) => (
        <G>
          <Shape p={p} d="M42 32 C48 21 60 21 66 31 Z" fill={FISH_SHADE} />
          <Shape p={p} d="M48 68 C52 76 60 76 62 68 Z" fill={FISH_SHADE} />
          <Path d="M20 50 C30 30 62 26 80 40 C88 46 88 54 80 60 C62 74 30 70 20 50 Z" fill={p(FISH)} />
          <Shade p={p} d="M24 56 C34 66 56 70 76 61 C62 72 34 72 24 56 Z" color={FISH_SHADE} />
          <Path
            d="M38 33 C45 42 45 58 38 67 L47 68 C53 58 53 42 47 32 Z"
            fill={p(SHINE)}
            stroke={p(INK)}
            strokeWidth={1.8}
          />
          <Path
            d="M60 30 C65 40 65 60 60 70 L67 68 C71 58 71 42 67 33 Z"
            fill={p(SHINE)}
            stroke={p(INK)}
            strokeWidth={1.8}
          />
          <Path
            d="M20 50 C30 30 62 26 80 40 C88 46 88 54 80 60 C62 74 30 70 20 50 Z"
            fill="none"
            stroke={p(INK)}
            strokeWidth={LINE}
          />
          <Line p={p} d="M83 51 Q85 53 83 55" width={1.6} />
          <Shine p={p} d="M30 42 C36 36 44 33 52 32" width={2.5} />
          {[
            [90, 28, 3],
            [94, 17, 2.2],
          ].map(([cx, cy, r]) => (
            <Circle key={cy} cx={cx} cy={cy} r={r} fill={p('#DFF3FF')} stroke={p('#7FB8E0')} strokeWidth={1.2} />
          ))}
        </G>
      ),
    },
    { motion: { kind: 'blink', pivot: { x: 73, y: 45 }, ms: 3000 }, draw: (p) => eye(p, 73, 45, 3) },
  ],
};

const OWL = '#8B6B4F';
const OWL_SHADE = '#6F533B';
const OWL_BELLY = '#F2E1C4';

/** An owl on a branch: it sways and blinks its big round eyes. */
export const OWL_PICTURE: VectorPicture = {
  motion: { kind: 'swing', pivot: { x: 50, y: 86 }, degrees: 4, ms: 2600 },
  parts: [
    {
      draw: (p) => (
        <G>
          <Rect x={6} y={84} width={88} height={8} rx={4} fill={p('#9A6232')} stroke={p(INK)} strokeWidth={2} />
          <Shape p={p} d="M28 27 L23 9 L39 20 Z" fill={OWL_SHADE} />
          <Shape p={p} d="M72 27 L77 9 L61 20 Z" fill={OWL_SHADE} />
          <Shape
            p={p}
            d="M22 58 C22 30 34 16 50 16 C66 16 78 30 78 58 C78 76 66 86 50 86 C34 86 22 76 22 58 Z"
            fill={OWL}
          />
          <Ellipse cx={50} cy={67} rx={16} ry={17} fill={p(OWL_BELLY)} />
          <Path
            d="M42 60 L45 63 L48 60 M52 60 L55 63 L58 60 M44 70 L47 73 L50 70 M50 70 L53 73 L56 70 M46 79 L50 82 L54 79"
            stroke={p('#C7A57E')}
            strokeWidth={1.6}
            fill="none"
            strokeLinecap="round"
          />
          <Shape p={p} d="M23 52 C14 60 16 76 29 81 C26 70 26 60 29 52 Z" fill={OWL_SHADE} />
          <Shape p={p} d="M77 52 C86 60 84 76 71 81 C74 70 74 60 71 52 Z" fill={OWL_SHADE} />
          <Circle cx={38} cy={40} r={12} fill={p(SHINE)} stroke={p('#FFB020')} strokeWidth={3.5} />
          <Circle cx={62} cy={40} r={12} fill={p(SHINE)} stroke={p('#FFB020')} strokeWidth={3.5} />
          <Circle cx={38} cy={40} r={14} fill="none" stroke={p(INK)} strokeWidth={1.6} />
          <Circle cx={62} cy={40} r={14} fill="none" stroke={p(INK)} strokeWidth={1.6} />
          <Shape p={p} d="M46 48 L54 48 L50 56 Z" fill="#FF9F1C" width={1.8} />
          <Path
            d="M40 86 L42 82 L44 86 M56 86 L58 82 L60 86"
            stroke={p('#FF9F1C')}
            strokeWidth={2.5}
            fill="none"
            strokeLinecap="round"
          />
        </G>
      ),
    },
    { motion: { kind: 'blink', pivot: { x: 50, y: 41 }, ms: 3000 }, draw: (p) => eyes(p, 41, 12, 5.5, 6) },
  ],
};

const SHELL = '#F2A541';
const SHELL_DARK = '#C97B22';
const SNAIL = '#CFE3A0';

/** A snail: its antennae wave and it blinks. */
export const SNAIL_PICTURE: VectorPicture = {
  parts: [
    {
      motion: { kind: 'swing', pivot: { x: 87, y: 52 }, degrees: 10, ms: 1800 },
      draw: (p) => (
        <G>
          <Line p={p} d="M84 52 L79 36 M90 52 L95 36" width={2.2} />
          <Circle cx={79} cy={35} r={3.2} fill={p(SNAIL)} stroke={p(INK)} strokeWidth={1.8} />
          <Circle cx={95} cy={35} r={3.2} fill={p(SNAIL)} stroke={p(INK)} strokeWidth={1.8} />
        </G>
      ),
    },
    {
      draw: (p) => (
        <G>
          {ground(p, 50, 89, 40)}
          <Shape
            p={p}
            d="M10 80 C10 74 20 72 40 72 L70 72 C73 60 78 49 86 49 C93 49 96 56 93 64 L89 80 C88 84 84 86 80 86 L16 86 C12 86 10 84 10 80 Z"
            fill={SNAIL}
          />
          <Circle cx={42} cy={52} r={24} fill={p(SHELL)} />
          <Shade p={p} d="M60 38 C70 54 62 74 42 76 C56 70 64 56 60 38 Z" color={SHELL_DARK} />
          <Circle cx={42} cy={52} r={24} fill="none" stroke={p(INK)} strokeWidth={LINE} />
          <Line
            p={p}
            d="M42 52 C42 48 48 48 48 52 C48 58 38 58 38 52 C38 44 50 42 54 50 C58 60 44 67 35 60 C27 54 30 39 42 36"
            color={SHELL_DARK}
            width={2.8}
          />
          <Shine p={p} d="M26 46 C28 38 34 32 40 30" />
          <Line p={p} d="M86 66 Q89 68 92 65" width={1.5} />
          {cheeks(p, 63, 0, 2.2, 84)}
        </G>
      ),
    },
    { motion: { kind: 'blink', pivot: { x: 87, y: 58 }, ms: 3300 }, draw: (p) => eye(p, 87, 58, 2.5) },
  ],
};
