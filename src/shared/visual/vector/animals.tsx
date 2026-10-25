import { Circle, Ellipse, G, Path } from 'react-native-svg';

import { INK } from '../drawings/palette';
import { eyes, LINE } from './kit';
import type { VectorPicture } from './VectorPictureView';

const CAT_FUR = '#F4A259';
const CAT_SHADE = '#DE8A3E';
const CAT_STRIPE = '#C66F2C';
const CREAM = '#FFE6C7';
const PINK = '#FF9EB5';

/** A ginger tabby, sitting: its tail sways and it blinks. */
export const CAT: VectorPicture = {
  parts: [
    {
      motion: { kind: 'swing', pivot: { x: 68, y: 84 }, degrees: 8, ms: 2600 },
      draw: (p) => (
        <G>
          <Path
            d="M66 86 C84 88 94 74 90 58 C88 50 80 50 81 57 C84 68 80 76 66 79 Z"
            fill={p(CAT_FUR)}
            stroke={p(INK)}
            strokeWidth={LINE}
            strokeLinejoin="round"
          />
          <Path
            d="M86 60 L80 62 M88 69 L82 69 M84 77 L79 74"
            stroke={p(CAT_STRIPE)}
            strokeWidth={2.5}
            strokeLinecap="round"
          />
        </G>
      ),
    },
    {
      draw: (p) => (
        <G>
          <Path
            d="M29 91 C25 72 32 55 50 55 C68 55 75 72 71 91 Z"
            fill={p(CAT_FUR)}
            stroke={p(INK)}
            strokeWidth={LINE}
            strokeLinejoin="round"
          />
          <Path d="M31 88 C29 74 33 63 41 58 C36 66 35 78 38 89 Z" fill={p(CAT_SHADE)} />
          <Ellipse cx={50} cy={77} rx={11} ry={12} fill={p(CREAM)} />
          <Path
            d="M33 68 L39 69 M32 76 L38 76 M67 68 L61 69 M68 76 L62 76"
            stroke={p(CAT_STRIPE)}
            strokeWidth={2.5}
            strokeLinecap="round"
          />
          <Ellipse cx={41} cy={90} rx={7.5} ry={4.5} fill={p(CREAM)} stroke={p(INK)} strokeWidth={LINE} />
          <Ellipse cx={59} cy={90} rx={7.5} ry={4.5} fill={p(CREAM)} stroke={p(INK)} strokeWidth={LINE} />
          <Path
            d="M39 89 L39 92 M43 89 L43 92 M57 89 L57 92 M61 89 L61 92"
            stroke={p(INK)}
            strokeWidth={1.2}
            strokeLinecap="round"
          />
          {/* Ears, then the head over their base. */}
          <Path d="M26 32 L30 7 L47 21 Z" fill={p(CAT_FUR)} stroke={p(INK)} strokeWidth={LINE} strokeLinejoin="round" />
          <Path d="M74 32 L70 7 L53 21 Z" fill={p(CAT_FUR)} stroke={p(INK)} strokeWidth={LINE} strokeLinejoin="round" />
          <Path d="M30.5 25 L32.5 13 L41 21 Z" fill={p(PINK)} />
          <Path d="M69.5 25 L67.5 13 L59 21 Z" fill={p(PINK)} />
          <Ellipse cx={50} cy={36} rx={26} ry={21} fill={p(CAT_FUR)} stroke={p(INK)} strokeWidth={LINE} />
          <Path d="M27 42 C30 52 40 57 50 57 C38 55 30 49 27 42 Z" fill={p(CAT_SHADE)} />
          <Path
            d="M44 17 L46 24 M50 15.5 L50 23 M56 17 L54 24"
            stroke={p(CAT_STRIPE)}
            strokeWidth={2.8}
            strokeLinecap="round"
          />
          <Ellipse cx={44.5} cy={44} rx={6.5} ry={5} fill={p(CREAM)} />
          <Ellipse cx={55.5} cy={44} rx={6.5} ry={5} fill={p(CREAM)} />
          <Path
            d="M46.8 39.5 L53.2 39.5 L50 43 Z"
            fill={p('#FF6F8E')}
            stroke={p(INK)}
            strokeWidth={1.5}
            strokeLinejoin="round"
          />
          <Path
            d="M50 43 Q50 46.5 46 46.5 M50 43 Q50 46.5 54 46.5"
            stroke={p(INK)}
            strokeWidth={1.8}
            fill="none"
            strokeLinecap="round"
          />
          <Circle cx={34} cy={43} r={3.6} fill={p(PINK)} opacity={0.7} />
          <Circle cx={66} cy={43} r={3.6} fill={p(PINK)} opacity={0.7} />
          <Path
            d="M38 44 L22 41 M38 47 L23 49 M62 44 L78 41 M62 47 L77 49"
            stroke={p(INK)}
            strokeWidth={1.2}
            strokeLinecap="round"
          />
        </G>
      ),
    },
    { motion: { kind: 'blink', pivot: { x: 50, y: 33 }, ms: 3800 }, draw: (p) => eyes(p, 33, 10) },
  ],
};

const DOG_FUR = '#EFD3A8';
const DOG_SHADE = '#DDBA88';
const DOG_PATCH = '#B9824F';
const DOG_LIGHT = '#FFF6E6';

/** A puppy with floppy ears and a red collar: it wags its tail, flaps its ears and blinks. */
export const DOG: VectorPicture = {
  parts: [
    {
      motion: { kind: 'swing', pivot: { x: 67, y: 82 }, degrees: 16, ms: 700 },
      draw: (p) => (
        <Path
          d="M65 84 C76 82 83 73 85 62 C86 57 92 58 91 64 C89 77 81 86 67 89 Z"
          fill={p(DOG_PATCH)}
          stroke={p(INK)}
          strokeWidth={LINE}
          strokeLinejoin="round"
        />
      ),
    },
    {
      draw: (p) => (
        <G>
          <Path
            d="M29 91 C25 72 32 56 50 56 C68 56 75 72 71 91 Z"
            fill={p(DOG_FUR)}
            stroke={p(INK)}
            strokeWidth={LINE}
            strokeLinejoin="round"
          />
          <Path d="M31 88 C29 74 33 64 41 59 C36 67 35 78 38 89 Z" fill={p(DOG_SHADE)} />
          <Ellipse cx={50} cy={78} rx={11} ry={11} fill={p(DOG_LIGHT)} />
          <Ellipse cx={41} cy={90} rx={7.5} ry={4.5} fill={p(DOG_LIGHT)} stroke={p(INK)} strokeWidth={LINE} />
          <Ellipse cx={59} cy={90} rx={7.5} ry={4.5} fill={p(DOG_LIGHT)} stroke={p(INK)} strokeWidth={LINE} />
          <Path
            d="M39 89 L39 92 M43 89 L43 92 M57 89 L57 92 M61 89 L61 92"
            stroke={p(INK)}
            strokeWidth={1.2}
            strokeLinecap="round"
          />
          <Path
            d="M33 58 Q50 67 67 58 L67 64 Q50 73 33 64 Z"
            fill={p('#E2554B')}
            stroke={p(INK)}
            strokeWidth={2}
            strokeLinejoin="round"
          />
          <Circle cx={50} cy={70} r={4} fill={p('#FFD23F')} stroke={p(INK)} strokeWidth={1.8} />
          <Ellipse cx={50} cy={35} rx={24} ry={21} fill={p(DOG_FUR)} stroke={p(INK)} strokeWidth={LINE} />
          <Path d="M27 40 C30 50 40 56 50 56 C38 54 31 48 27 40 Z" fill={p(DOG_SHADE)} />
          <Ellipse cx={60} cy={31} rx={8.5} ry={8.5} fill={p(DOG_PATCH)} />
          <Ellipse cx={50} cy={45} rx={12.5} ry={9} fill={p(DOG_LIGHT)} stroke={p(INK)} strokeWidth={2} />
          <Path
            d="M50 43.5 L50 47.5 M44 47.5 Q50 53 56 47.5"
            stroke={p(INK)}
            strokeWidth={1.8}
            fill="none"
            strokeLinecap="round"
          />
          <Path
            d="M47.5 49.5 Q50 57 52.5 49.5 Z"
            fill={p('#FF6F8E')}
            stroke={p(INK)}
            strokeWidth={1.5}
            strokeLinejoin="round"
          />
          <Ellipse cx={50} cy={40.5} rx={5.2} ry={3.6} fill={p(INK)} />
          <Ellipse cx={48.6} cy={39.6} rx={1.6} ry={0.9} fill={p('#FFFFFF')} />
          <Circle cx={35} cy={42} r={3.4} fill={p(PINK)} opacity={0.6} />
          <Circle cx={65} cy={42} r={3.4} fill={p(PINK)} opacity={0.6} />
        </G>
      ),
    },
    {
      motion: { kind: 'swing', pivot: { x: 50, y: 22 }, degrees: 3, ms: 1800 },
      draw: (p) => (
        <G>
          <Path
            d="M30 20 C18 19 13 38 19 50 C22 55 29 51 31 44 C33 36 34 26 30 20 Z"
            fill={p(DOG_PATCH)}
            stroke={p(INK)}
            strokeWidth={LINE}
            strokeLinejoin="round"
          />
          <Path
            d="M70 20 C82 19 87 38 81 50 C78 55 71 51 69 44 C67 36 66 26 70 20 Z"
            fill={p(DOG_PATCH)}
            stroke={p(INK)}
            strokeWidth={LINE}
            strokeLinejoin="round"
          />
        </G>
      ),
    },
    { motion: { kind: 'blink', pivot: { x: 50, y: 31 }, ms: 4300 }, draw: (p) => eyes(p, 31, 9.5, 3.4, 4.4) },
  ],
};
