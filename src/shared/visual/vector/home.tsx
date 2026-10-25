import { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';

import { INK } from '../drawings/palette';
import { cheeks, eyes, ground, Line, LINE, Shade, Shaded, Shape, Shine, SHINE } from './kit';
import type { Paint, VectorPicture } from './VectorPictureView';

const GLASS = '#BFE8FF';
const WOOD = '#C98A52';
const WOOD_DARK = '#A86B3C';

/** A window with its cross bars and a reflection. */
function pane(p: Paint, x: number, y: number, size: number) {
  return (
    <G>
      <Rect x={x} y={y} width={size} height={size} rx={2} fill={p(GLASS)} stroke={p(INK)} strokeWidth={2} />
      <Line
        p={p}
        d={`M${x + size / 2} ${y} L${x + size / 2} ${y + size} M${x} ${y + size / 2} L${x + size} ${y + size / 2}`}
        width={1.8}
      />
      <Line p={p} d={`M${x + 2.5} ${y + size / 2 - 2} L${x + size / 2 - 2} ${y + 2.5}`} color={SHINE} width={1.6} />
    </G>
  );
}

/** A house with a red roof; smoke rises from the chimney. */
export const HOUSE_PICTURE: VectorPicture = {
  parts: [
    {
      motion: { kind: 'hop', height: 4, ms: 1800 },
      draw: (p) => (
        <G>
          {[
            [70, 16, 4],
            [76, 9, 3],
          ].map(([cx, cy, r]) => (
            <Circle key={cx} cx={cx} cy={cy} r={r} fill={p('#F2EEF7')} stroke={p('#B9B2C9')} strokeWidth={1.4} />
          ))}
        </G>
      ),
    },
    {
      draw: (p) => (
        <G>
          <Path d="M2 88 C20 84 80 84 98 88 L98 94 L2 94 Z" fill={p('#7BC86C')} stroke={p(INK)} strokeWidth={2} />
          <Shape p={p} d="M64 20 L74 20 L74 40 L64 40 Z" fill="#B8604A" />
          <Shaded
            p={p}
            d="M20 46 L80 46 L80 88 L20 88 Z"
            fill="#FFE9C7"
            shade="#F5D7A8"
            shadeD="M66 46 L80 46 L80 88 L66 88 Z"
          />
          <Shape
            p={p}
            d="M10 50 C9 47 10 46 12 44 L48 16 C49 15 51 15 52 16 L88 44 C90 46 91 47 90 50 C89 52 87 52 85 51 L50 24 L15 51 C13 52 11 52 10 50 Z"
            fill="#E2554B"
          />
          <Shade p={p} d="M15 51 L50 24 L85 51 L80 51 L80 47 L50 26 L20 47 L20 51 Z" color="#C9453D" />
          {pane(p, 27, 56, 13)}
          {pane(p, 60, 56, 13)}
          <Shape p={p} d="M43 88 L43 68 C43 63 57 63 57 68 L57 88 Z" fill="#5B9BE8" />
          <Circle cx={53.5} cy={78} r={1.5} fill={p('#FFD23F')} />
          <Circle cx={50} cy={36} r={4.5} fill={p(GLASS)} stroke={p(INK)} strokeWidth={2} />
        </G>
      ),
    },
  ],
};

const BALLOON = 'M50 10 C68 10 78 24 78 40 C78 58 62 70 50 72 C38 70 22 58 22 40 C22 24 32 10 50 10 Z';

/** A red balloon floating on its string. */
export const BALLOON_PICTURE: VectorPicture = {
  motion: { kind: 'swing', pivot: { x: 50, y: 96 }, degrees: 5, ms: 2600 },
  parts: [
    {
      draw: (p) => (
        <G>
          <Line p={p} d="M50 74 C46 80 54 86 50 92 C48 95 50 97 51 98" width={1.8} />
          <Shaded
            p={p}
            d={BALLOON}
            fill="#EF4A4A"
            shade="#CC3535"
            shadeD="M66 18 C82 32 78 58 56 70 C70 56 74 36 66 18 Z"
          >
            <Shine p={p} d="M32 30 C34 24 38 20 43 18" width={4} />
            <Circle cx={31} cy={38} r={2} fill={p(SHINE)} opacity={0.7} />
          </Shaded>
          <Shape p={p} d="M46 75 L50 71 L54 75 Z" fill="#CC3535" width={1.8} />
        </G>
      ),
    },
  ],
};

const ROBOT_BODY = '#4FB3A9';
const ROBOT_HEAD = '#8ED8CF';
const VISOR = '#2E3A59';

/** The app's robot: it waves, its antenna wobbles and it blinks. */
export const ROBOT_PICTURE: VectorPicture = {
  parts: [
    {
      motion: { kind: 'swing', pivot: { x: 50, y: 16 }, degrees: 12, ms: 1500 },
      draw: (p) => (
        <G>
          <Line p={p} d="M50 16 L50 6" width={3} />
          <Circle cx={50} cy={5} r={4} fill={p('#FF7A59')} stroke={p(INK)} strokeWidth={2} />
        </G>
      ),
    },
    {
      draw: (p) => (
        <G>
          {ground(p, 50, 95, 24)}
          {[37, 57].map((x) => (
            <G key={x}>
              <Rect x={x} y={80} width={6} height={10} fill={p(VISOR)} />
              <Rect x={x - 4} y={88} width={14} height={7} rx={3.5} fill={p(VISOR)} stroke={p(INK)} strokeWidth={2} />
            </G>
          ))}
          <Line p={p} d="M31 60 L22 74" width={7} />
          <Line p={p} d="M31 60 L22 74" color={ROBOT_BODY} width={3} />
          <Circle cx={22} cy={74} r={5} fill={p(ROBOT_HEAD)} stroke={p(INK)} strokeWidth={2} />
          <Rect x={29} y={52} width={42} height={31} rx={10} fill={p(ROBOT_BODY)} stroke={p(INK)} strokeWidth={LINE} />
          <Circle cx={50} cy={67} r={6} fill={p('#FFD25E')} stroke={p(INK)} strokeWidth={2} />
          <Rect x={22} y={14} width={56} height={38} rx={13} fill={p(ROBOT_HEAD)} stroke={p(INK)} strokeWidth={LINE} />
          <Rect x={30} y={21} width={40} height={24} rx={9} fill={p(VISOR)} />
          <Path d="M43 38 Q50 43 57 38" fill="none" stroke={p(SHINE)} strokeWidth={2} strokeLinecap="round" />
          {cheeks(p, 38, 15, 2.6, 50, '#FF8FA3')}
        </G>
      ),
    },
    {
      motion: { kind: 'swing', pivot: { x: 69, y: 60 }, degrees: 22, ms: 1100 },
      draw: (p) => (
        <G>
          <Line p={p} d="M69 60 L80 46" width={7} />
          <Line p={p} d="M69 60 L80 46" color={ROBOT_BODY} width={3} />
          <Circle cx={80} cy={46} r={5} fill={p(ROBOT_HEAD)} stroke={p(INK)} strokeWidth={2} />
        </G>
      ),
    },
    {
      motion: { kind: 'blink', pivot: { x: 50, y: 30 }, ms: 3000 },
      draw: (p) => (
        <G>
          <Circle cx={41} cy={30} r={4} fill={p(SHINE)} />
          <Circle cx={59} cy={30} r={4} fill={p(SHINE)} />
        </G>
      ),
    },
  ],
};

const ROCK =
  'M10 80 C8 62 20 46 34 42 C40 30 58 28 66 38 C80 38 92 54 90 72 C90 80 84 84 76 84 L18 84 C12 84 10 82 10 80 Z';

/** A grey boulder with a bit of moss. */
export const ROCK_PICTURE: VectorPicture = {
  parts: [
    {
      draw: (p) => (
        <G>
          {ground(p, 50, 86, 44)}
          <Shaded
            p={p}
            d={ROCK}
            fill="#A7A2B8"
            shade="#8C87A0"
            shadeD="M70 40 C86 48 92 64 88 76 C86 82 80 84 74 84 L56 84 C72 76 80 60 70 40 Z"
          >
            <Line p={p} d="M44 50 L48 58 L44 64 M66 58 L70 66" color="#7A7590" width={2} />
            <Path d="M34 43 C40 36 50 34 56 36 C52 40 44 44 34 43 Z" fill={p('#7BC86C')} />
            <Shine p={p} d="M20 62 C22 54 26 49 31 46" width={3} />
          </Shaded>
          <Shape
            p={p}
            d="M86 84 C86 79 90 77 94 79 C97 81 96 85 93 85 L88 85 C87 85 86 85 86 84 Z"
            fill="#B9B4C8"
            width={2}
          />
        </G>
      ),
    },
  ],
};

const CANOPY =
  'M10 50 C10 26 28 12 50 12 C72 12 90 26 90 50 C86 46 80 46 76 50 C72 46 66 46 63 50 C60 46 54 46 50 50 C46 46 40 46 37 50 C34 46 28 46 24 50 C20 46 14 46 10 50 Z';

/** An open umbrella swaying in the rain. */
export const UMBRELLA_PICTURE: VectorPicture = {
  motion: { kind: 'swing', pivot: { x: 50, y: 86 }, degrees: 5, ms: 2400 },
  parts: [
    {
      draw: (p) => (
        <G>
          <Line p={p} d="M50 48 L50 82 C50 90 40 90 40 83" width={6} />
          <Line p={p} d="M50 48 L50 82 C50 90 40 90 40 83" color={WOOD_DARK} width={2.8} />
          <Path d={CANOPY} fill={p('#E2554B')} />
          <Path d="M50 12 C40 20 34 34 37 50 C34 46 28 46 24 50 C24 34 34 20 50 12 Z" fill={p('#FFFFFF')} />
          <Path d="M50 12 C60 20 66 34 63 50 C66 46 72 46 76 50 C76 34 66 20 50 12 Z" fill={p('#FFFFFF')} />
          <Path d={CANOPY} fill="none" stroke={p(INK)} strokeWidth={LINE} strokeLinejoin="round" />
          <Line
            p={p}
            d="M50 12 C40 20 34 34 37 50 M50 12 C60 20 66 34 63 50 M50 12 L50 50 M50 12 C30 18 22 34 24 50 M50 12 C70 18 78 34 76 50"
            width={1.4}
          />
          <Line p={p} d="M50 12 L50 5" width={3.5} />
          <Shine p={p} d="M20 36 C24 28 30 22 36 19" width={2.5} />
        </G>
      ),
    },
  ],
};

/** A computer: lines of code appear and the cursor blinks. */
export const COMPUTER_PICTURE: VectorPicture = {
  parts: [
    {
      draw: (p) => (
        <G>
          <Shape p={p} d="M44 68 L56 68 L58 78 L42 78 Z" fill="#8C87A0" />
          <Rect x={30} y={77} width={40} height={5} rx={2.5} fill={p('#B9B4C8')} stroke={p(INK)} strokeWidth={2} />
          <Shape
            p={p}
            d="M14 14 L86 14 C89 14 91 16 91 19 L91 64 C91 67 89 69 86 69 L14 69 C11 69 9 67 9 64 L9 19 C9 16 11 14 14 14 Z"
            fill="#4A4458"
          />
          <Rect x={15} y={20} width={70} height={42} rx={3} fill={p('#2E3A59')} />
          <Line p={p} d="M21 28 L36 28 M40 28 L52 28" color="#FFD23F" width={2.6} />
          <Line p={p} d="M27 36 L44 36 M48 36 L60 36" color="#7BC86C" width={2.6} />
          <Line p={p} d="M27 44 L38 44 M42 44 L56 44" color="#FF8FA3" width={2.6} />
          <Line p={p} d="M21 52 L32 52" color="#9DD3F5" width={2.6} />
          <Line p={p} d="M58 24 L80 24" color={SHINE} width={1.6} opacity={0.4} />
          <Shape p={p} d="M16 86 L84 86 L90 95 L10 95 Z" fill="#D9D5E3" />
          <Line p={p} d="M20 89.5 L80 89.5 M17 92.5 L83 92.5" color="#9C97AE" width={1.6} />
        </G>
      ),
    },
    {
      motion: { kind: 'blink', pivot: { x: 37, y: 52 }, ms: 900 },
      draw: (p) => <Rect x={35} y={48} width={4} height={8} fill={p(SHINE)} />,
    },
  ],
};

/** An old television whose antennas wobble. */
export const TELEVISION_PICTURE: VectorPicture = {
  parts: [
    {
      motion: { kind: 'swing', pivot: { x: 50, y: 30 }, degrees: 7, ms: 1900 },
      draw: (p) => (
        <G>
          <Line p={p} d="M50 30 L34 8 M50 30 L66 8" width={2.5} />
          <Circle cx={34} cy={8} r={3} fill={p('#E2554B')} stroke={p(INK)} strokeWidth={1.8} />
          <Circle cx={66} cy={8} r={3} fill={p('#E2554B')} stroke={p(INK)} strokeWidth={1.8} />
        </G>
      ),
    },
    {
      draw: (p) => (
        <G>
          <Line p={p} d="M24 84 L20 92 M76 84 L80 92" width={4} />
          <Shaded
            p={p}
            d="M18 30 L82 30 C86 30 88 32 88 36 L88 80 C88 84 86 86 82 86 L18 86 C14 86 12 84 12 80 L12 36 C12 32 14 30 18 30 Z"
            fill={WOOD}
            shade={WOOD_DARK}
            shadeD="M12 76 L88 76 L88 80 C88 84 86 86 82 86 L18 86 C14 86 12 84 12 80 Z"
          />
          <Path d="M46 30 L50 25 L54 30 Z" fill={p('#4A4458')} stroke={p(INK)} strokeWidth={1.8} />
          <Rect x={18} y={36} width={48} height={42} rx={8} fill={p('#7FC8F0')} stroke={p(INK)} strokeWidth={LINE} />
          <Path
            d="M18.5 66 C28 58 36 58 44 64 C50 60 58 58 65.5 62 L65.5 70 C65.5 75 62 77.5 58 77.5 L26 77.5 C22 77.5 18.5 75 18.5 70 Z"
            fill={p('#7BC86C')}
          />
          <Circle cx={52} cy={48} r={5} fill={p('#FFD23F')} />
          <Line p={p} d="M22 42 L30 40" color={SHINE} width={2} opacity={0.8} />
          <Circle cx={77} cy={46} r={4.5} fill={p('#4A4458')} stroke={p(INK)} strokeWidth={2} />
          <Circle cx={77} cy={59} r={4.5} fill={p('#4A4458')} stroke={p(INK)} strokeWidth={2} />
          <Line p={p} d="M72 68 L82 68 M72 72 L82 72" width={1.8} />
        </G>
      ),
    },
  ],
};

/** A "z" of a sleeper. */
const snore = (x: number, y: number, s: number) => `M${x} ${y} L${x + s} ${y} L${x} ${y + s} L${x + s} ${y + s}`;

/** A cosy bed; little "z" float above it. */
export const BED_PICTURE: VectorPicture = {
  parts: [
    {
      motion: { kind: 'hop', height: 4, ms: 2200 },
      draw: (p) => <Line p={p} d={`${snore(58, 30, 6)} ${snore(70, 18, 8)}`} color="#5B9BE8" width={2.4} />,
    },
    {
      draw: (p) => (
        <G>
          {ground(p, 50, 92, 42)}
          <Shape p={p} d="M10 44 C10 36 24 36 24 44 L24 90 L10 90 Z" fill={WOOD} />
          <Shape p={p} d="M82 60 C82 55 92 55 92 60 L92 90 L82 90 Z" fill={WOOD} />
          <Shape p={p} d="M22 62 L86 62 L86 78 L22 78 Z" fill="#FFFFFF" />
          <Ellipse cx={32} cy={57} rx={9} ry={6} fill={p('#FFFFFF')} stroke={p(INK)} strokeWidth={LINE} />
          <Shaded
            p={p}
            d="M38 54 C38 50 44 50 48 52 L86 56 L86 80 L38 80 Z"
            fill="#5B9BE8"
            shade="#3F7FCC"
            shadeD="M38 72 L86 72 L86 80 L38 80 Z"
          >
            {[
              [50, 62],
              [66, 66],
              [76, 60],
              [56, 72],
            ].map(([cx, cy]) => (
              <Circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={1.8} fill={p('#FFE27A')} />
            ))}
          </Shaded>
          <Shape p={p} d="M22 78 L86 78 L86 84 L22 84 Z" fill={WOOD_DARK} />
        </G>
      ),
    },
  ],
};

/** A school backpack swinging on its loop. */
export const BACKPACK_PICTURE: VectorPicture = {
  motion: { kind: 'swing', pivot: { x: 50, y: 10 }, degrees: 4, ms: 2400 },
  parts: [
    {
      draw: (p) => (
        <G>
          <Line p={p} d="M42 17 C42 7 58 7 58 17" width={5.5} />
          <Line p={p} d="M42 17 C42 7 58 7 58 17" color="#3F7FCC" width={2.5} />
          <Shaded
            p={p}
            d="M24 34 C24 22 34 16 50 16 C66 16 76 22 76 34 L78 82 C78 88 74 90 68 90 L32 90 C26 90 22 88 22 82 Z"
            fill="#5B9BE8"
            shade="#4887D6"
            shadeD="M66 18 C72 22 76 28 76 34 L78 82 C78 88 74 90 68 90 L66 90 Z"
          >
            <Shine p={p} d="M30 30 C32 24 36 21 42 20" width={2.5} />
          </Shaded>
          <Shape p={p} d="M30 56 L70 56 L70 82 C70 85 68 87 65 87 L35 87 C32 87 30 85 30 82 Z" fill="#3F7FCC" />
          <Shape p={p} d="M30 58 C30 50 70 50 70 58 L70 64 L30 64 Z" fill="#FFC23F" />
          <Rect x={46} y={62} width={8} height={6} rx={1.5} fill={p('#D9D5E3')} stroke={p(INK)} strokeWidth={1.6} />
          <Path
            d="M50 72 L52 76 L56 76.5 L53 79 L54 83 L50 81 L46 83 L47 79 L44 76.5 L48 76 Z"
            fill={p('#FFE27A')}
            stroke={p(INK)}
            strokeWidth={1.2}
            strokeLinejoin="round"
          />
        </G>
      ),
    },
  ],
};

/** A golden key swinging from its ring. */
export const KEY_PICTURE: VectorPicture = {
  motion: { kind: 'swing', pivot: { x: 28, y: 40 }, degrees: 8, ms: 2000 },
  parts: [
    {
      draw: (p) => (
        <G>
          <Shaded
            p={p}
            d="M40 36 L86 36 C89 36 91 38 91 40 C91 42 89 44 86 44 L83 44 L83 53 L76 53 L76 44 L71 44 L71 57 L64 57 L64 44 L40 44 Z"
            fill="#FFC23F"
            shade="#E8A622"
            shadeD="M40 41 L91 41 C90 43 89 44 86 44 L83 44 L83 53 L76 53 L76 44 L71 44 L71 57 L64 57 L64 44 L40 44 Z"
          />
          <Circle cx={28} cy={40} r={12} fill="none" stroke={p(INK)} strokeWidth={13} />
          <Circle cx={28} cy={40} r={12} fill="none" stroke={p('#FFC23F')} strokeWidth={8} />
          <Path
            d="M19 33 C21 30 24 28.5 27 28.5"
            stroke={p(SHINE)}
            strokeWidth={2}
            fill="none"
            strokeLinecap="round"
            opacity={0.8}
          />
        </G>
      ),
    },
  ],
};

const CEREAL: readonly (readonly [number, number, string])[] = [
  [32, 47, '#FFB020'],
  [42, 50, '#E2554B'],
  [52, 46, '#FFB020'],
  [62, 49, '#7BC86C'],
  [70, 46, '#E2554B'],
  [40, 44, '#7BC86C'],
];

/** A bowl of cereal with its spoon. */
export const BOWL_PICTURE: VectorPicture = {
  motion: { kind: 'hop', height: 2, ms: 2000 },
  parts: [
    {
      draw: (p) => (
        <G>
          {ground(p, 50, 90, 30)}
          <Line p={p} d="M64 46 L86 18" width={7} />
          <Line p={p} d="M64 46 L86 18" color="#D9D5E3" width={3.5} />
          <Shaded
            p={p}
            d="M12 48 L88 48 C88 72 72 87 50 87 C28 87 12 72 12 48 Z"
            fill="#5B9BE8"
            shade="#3F7FCC"
            shadeD="M70 50 L88 48 C88 72 72 87 50 87 C64 80 72 66 70 50 Z"
          >
            {[
              [26, 60],
              [40, 70],
              [56, 74],
              [34, 58],
              [50, 62],
              [66, 64],
            ].map(([cx, cy]) => (
              <Circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={2} fill={p('#FFFFFF')} opacity={0.85} />
            ))}
          </Shaded>
          <Ellipse cx={50} cy={48} rx={38} ry={8} fill={p('#FFFFFF')} stroke={p(INK)} strokeWidth={LINE} />
          {CEREAL.map(([cx, cy, color]) => (
            <Circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={2.8} fill="none" stroke={p(color)} strokeWidth={2.2} />
          ))}
        </G>
      ),
    },
  ],
};

/** A playground slide. */
export const SLIDE_PICTURE: VectorPicture = {
  parts: [
    {
      draw: (p) => (
        <G>
          {ground(p, 52, 92, 44)}
          <Line p={p} d="M18 30 L18 90 M32 30 L32 90" width={5.5} />
          <Line p={p} d="M18 30 L18 90 M32 30 L32 90" color="#E2554B" width={2.5} />
          <Line p={p} d="M18 42 L32 42 M18 54 L32 54 M18 66 L32 66 M18 78 L32 78" width={2.4} />
          <Shape p={p} d="M14 26 L40 26 L40 32 L14 32 Z" fill="#5B9BE8" />
          <Shape p={p} d="M34 28 L46 28 C62 44 70 72 94 78 L94 88 C64 84 50 56 34 36 Z" fill="#FFC23F" />
          <Line p={p} d="M38 30 C54 46 64 74 92 82" color="#E8A622" width={2.5} />
          <Line p={p} d="M44 34 C56 46 62 60 72 70" color={SHINE} width={2} opacity={0.7} />
          <Line p={p} d="M70 82 L70 90 M86 86 L86 90" width={3} />
        </G>
      ),
    },
  ],
};

const PJ = '#8FB8F5';
const PJ_DARK = '#6E9BE0';
const PJ_STARS: readonly (readonly [number, number])[] = [
  [40, 26],
  [60, 34],
  [44, 46],
  [38, 74],
  [62, 70],
  [58, 84],
];

/** Pyjamas with little stars, hanging and swinging. */
export const PYJAMAS_PICTURE: VectorPicture = {
  motion: { kind: 'swing', pivot: { x: 50, y: 8 }, degrees: 3, ms: 2600 },
  parts: [
    {
      draw: (p) => (
        <G>
          <Shape p={p} d="M31 56 L69 56 L71 93 L54 93 L50 70 L46 93 L29 93 Z" fill={PJ} />
          <Shaded
            p={p}
            d="M30 14 L43 9 C46 14 54 14 57 9 L70 14 L87 30 L78 41 L70 34 L70 58 L30 58 L30 34 L22 41 L13 30 Z"
            fill={PJ}
            shade={PJ_DARK}
            shadeD="M62 12 L70 14 L87 30 L84 33 L70 22 L70 58 L64 58 Z"
          />
          <Path d="M43 9 C46 16 54 16 57 9" fill="none" stroke={p(PJ_DARK)} strokeWidth={3} />
          {[24, 34, 44].map((y) => (
            <Circle key={y} cx={50} cy={y + 4} r={1.8} fill={p('#FFFFFF')} stroke={p(INK)} strokeWidth={1.2} />
          ))}
          {PJ_STARS.map(([cx, cy]) => (
            <Path
              key={`${cx}-${cy}`}
              d={`M${cx} ${cy - 3} L${cx + 1} ${cy - 1} L${cx + 3} ${cy - 1} L${cx + 1.5} ${cy + 0.5} L${cx + 2} ${cy + 3} L${cx} ${cy + 1.5} L${cx - 2} ${cy + 3} L${cx - 1.5} ${cy + 0.5} L${cx - 3} ${cy - 1} L${cx - 1} ${cy - 1} Z`}
              fill={p('#FFE27A')}
            />
          ))}
        </G>
      ),
    },
  ],
};

/** Pleats of the bellows, between the two boards. */
const BELLOWS =
  'M30 26 L35 22 L40 26 L45 22 L50 26 L55 22 L60 26 L65 22 L70 26 L70 78 L65 82 L60 78 L55 82 L50 78 L45 82 L40 78 L35 82 L30 78 Z';

/** An accordion squeezing in and out. */
export const ACCORDION_PICTURE: VectorPicture = {
  motion: { kind: 'flap', pivot: { x: 50, y: 52 }, amount: 0.12, ms: 1400 },
  parts: [
    {
      draw: (p) => (
        <G>
          <Path d={BELLOWS} fill={p('#F2EEF7')} stroke={p(INK)} strokeWidth={LINE} strokeLinejoin="round" />
          <Line
            p={p}
            d="M35 22 L35 82 M40 26 L40 78 M45 22 L45 82 M50 26 L50 78 M55 22 L55 82 M60 26 L60 78 M65 22 L65 82"
            color="#B9B2C9"
            width={1.4}
          />
          <Shape p={p} d="M8 30 C8 27 10 25 13 25 L30 25 L30 79 L13 79 C10 79 8 77 8 74 Z" fill="#E2554B" />
          {[34, 44, 54, 64].map((y) => (
            <G key={y}>
              <Circle cx={15} cy={y} r={2.2} fill={p('#FFFFFF')} stroke={p(INK)} strokeWidth={1.2} />
              <Circle cx={23} cy={y + 5} r={2.2} fill={p('#FFFFFF')} stroke={p(INK)} strokeWidth={1.2} />
            </G>
          ))}
          <Shape p={p} d="M70 25 L87 25 C90 25 92 27 92 30 L92 74 C92 77 90 79 87 79 L70 79 Z" fill="#E2554B" />
          <Rect x={74} y={29} width={14} height={46} rx={2} fill={p('#FFFFFF')} stroke={p(INK)} strokeWidth={1.8} />
          {[35, 41, 47, 53, 59, 65, 71].map((y) => (
            <Line key={y} p={p} d={`M74 ${y} L88 ${y}`} width={1} />
          ))}
          {[38, 50, 62].map((y) => (
            <Rect key={y} x={74} y={y} width={8} height={4} fill={p(INK)} />
          ))}
        </G>
      ),
    },
  ],
};

/** A canister vacuum cleaner rumbling. */
export const VACUUM_PICTURE: VectorPicture = {
  motion: { kind: 'hop', height: 0.8, ms: 220 },
  parts: [
    {
      draw: (p) => (
        <G>
          {ground(p, 50, 92, 42)}
          <Line p={p} d="M66 60 C80 60 84 44 80 30" width={8} />
          <Line p={p} d="M66 60 C80 60 84 44 80 30" color="#9C97AE" width={4.5} />
          <Line p={p} d="M80 30 L88 84" width={6} />
          <Line p={p} d="M80 30 L88 84" color="#D9D5E3" width={2.8} />
          <Shape p={p} d="M76 84 L96 84 C97 84 98 85 98 86 L98 89 L76 89 Z" fill="#4A4458" />
          <Shaded
            p={p}
            d="M12 72 C12 58 22 50 38 50 L58 50 C66 50 70 56 70 64 L70 76 C70 82 66 84 60 84 L20 84 C14 84 12 80 12 76 Z"
            fill="#E2554B"
            shade="#C24038"
            shadeD="M14 76 L70 76 C70 82 66 84 60 84 L20 84 C16 84 14 81 14 76 Z"
          >
            <Shine p={p} d="M20 62 C22 58 26 55 32 54" width={2.5} />
          </Shaded>
          <Line p={p} d="M30 50 C30 42 50 42 50 50" width={5} />
          <Line p={p} d="M30 50 C30 42 50 42 50 50" color="#4A4458" width={2} />
          <Circle cx={44} cy={64} r={4} fill={p('#FFD23F')} stroke={p(INK)} strokeWidth={1.8} />
          <Circle cx={24} cy={85} r={5.5} fill={p('#4A4458')} stroke={p(INK)} strokeWidth={2} />
          <Circle cx={60} cy={85} r={5.5} fill={p('#4A4458')} stroke={p(INK)} strokeWidth={2} />
        </G>
      ),
    },
  ],
};

/** A music note: head and stem with a flag. */
const note = (x: number, y: number) =>
  `M${x} ${y} C${x - 4} ${y} ${x - 6} ${y + 3} ${x - 4} ${y + 5} C${x - 2} ${y + 7} ${x + 2} ${y + 5} ${x + 2} ${y + 2} L${x + 2} ${y - 12} C${x + 6} ${y - 10} ${x + 8} ${y - 8} ${x + 7} ${y - 4} C${x + 6} ${y - 7} ${x + 4} ${y - 8} ${x + 2} ${y - 8}`;

/** A harmonica; music notes rise from it. */
export const HARMONICA_PICTURE: VectorPicture = {
  parts: [
    {
      motion: { kind: 'hop', height: 5, ms: 1300 },
      draw: (p) => (
        <G>
          <Path d={note(68, 22)} fill={p('#9B6BE8')} stroke={p(INK)} strokeWidth={1.4} strokeLinejoin="round" />
          <Path d={note(84, 14)} fill={p('#5B9BE8')} stroke={p(INK)} strokeWidth={1.4} strokeLinejoin="round" />
        </G>
      ),
    },
    {
      motion: { kind: 'swing', pivot: { x: 50, y: 52 }, degrees: 4, ms: 1300 },
      draw: (p) => (
        <G>
          <Shape p={p} d="M8 42 L92 42 L92 62 L8 62 Z" fill="#E2554B" />
          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((index) => (
            <Rect key={index} x={11.5 + index * 8} y={48} width={5} height={8} rx={1} fill={p('#4A4458')} />
          ))}
          <Shaded
            p={p}
            d="M6 34 C6 32 8 30 10 30 L90 30 C92 30 94 32 94 34 L94 44 L6 44 Z"
            fill="#D9D5E3"
            shade="#B9B4C8"
            shadeD="M6 40 L94 40 L94 44 L6 44 Z"
          >
            <Line p={p} d="M14 35 L60 35" color={SHINE} width={2} opacity={0.8} />
          </Shaded>
          <Shaded
            p={p}
            d="M6 60 L94 60 L94 70 C94 72 92 74 90 74 L10 74 C8 74 6 72 6 70 Z"
            fill="#D9D5E3"
            shade="#B9B4C8"
            shadeD="M6 68 L94 68 L94 70 C94 72 92 74 90 74 L10 74 C8 74 6 72 6 70 Z"
          />
          <Line p={p} d="M30 66 Q50 63 70 66" color="#9C97AE" width={1.4} />
        </G>
      ),
    },
  ],
};

/** An aquarium: the fish swims, plants wave, bubbles rise. */
export const AQUARIUM_PICTURE: VectorPicture = {
  parts: [
    {
      draw: (p) => (
        <G>
          <Rect x={10} y={24} width={80} height={64} rx={6} fill={p('#BFE6FA')} />
          <Path d="M10 50 L90 50 L90 82 C90 85 87 88 84 88 L16 88 C13 88 10 85 10 82 Z" fill={p('#9DD3F5')} />
          <Path
            d="M10 78 C24 74 34 80 48 76 C62 72 76 78 90 74 L90 82 C90 85 87 88 84 88 L16 88 C13 88 10 85 10 82 Z"
            fill={p('#F2D59A')}
          />
          <Circle cx={30} cy={80} r={3} fill={p('#B9B4C8')} stroke={p(INK)} strokeWidth={1.4} />
          <Circle cx={64} cy={81} r={2.5} fill={p('#E2554B')} stroke={p(INK)} strokeWidth={1.4} />
        </G>
      ),
    },
    {
      motion: { kind: 'swing', pivot: { x: 22, y: 80 }, degrees: 8, ms: 2200 },
      draw: (p) => (
        <G>
          <Line p={p} d="M22 80 C18 72 26 66 21 58 C17 52 24 48 22 42" width={5.5} />
          <Line p={p} d="M22 80 C18 72 26 66 21 58 C17 52 24 48 22 42" color="#5CC46A" width={3} />
        </G>
      ),
    },
    {
      motion: { kind: 'swing', pivot: { x: 78, y: 78 }, degrees: 8, ms: 2600 },
      draw: (p) => (
        <G>
          <Line p={p} d="M78 78 C82 70 74 64 79 56 M78 78 C72 72 74 64 70 60" width={5.5} />
          <Line p={p} d="M78 78 C82 70 74 64 79 56 M78 78 C72 72 74 64 70 60" color="#3E9B4F" width={3} />
        </G>
      ),
    },
    {
      motion: { kind: 'swing', pivot: { x: 50, y: 70 }, degrees: 10, ms: 3000 },
      draw: (p) => (
        <G>
          <Shape p={p} d="M38 58 L30 52 L30 64 Z" fill="#FF8A3D" width={1.8} />
          <Shape p={p} d="M36 58 C40 50 54 50 60 58 C54 66 40 66 36 58 Z" fill="#FF8A3D" width={2} />
          <Line p={p} d="M46 52.5 C48 56 48 60 46 63.5" color={SHINE} width={2.2} />
          {eyes(p, 57, 0, 1.4, 1.7, 54)}
        </G>
      ),
    },
    {
      motion: { kind: 'hop', height: 8, ms: 1600 },
      draw: (p) => (
        <G>
          {[
            [62, 46, 2.4],
            [66, 38, 1.8],
            [60, 32, 1.4],
          ].map(([cx, cy, r]) => (
            <Circle key={cy} cx={cx} cy={cy} r={r} fill={p('#FFFFFF')} stroke={p('#7FB8E0')} strokeWidth={1} />
          ))}
        </G>
      ),
    },
    {
      draw: (p) => (
        <G>
          <Rect x={10} y={24} width={80} height={64} rx={6} fill="none" stroke={p(INK)} strokeWidth={LINE} />
          <Rect x={7} y={19} width={86} height={7} rx={3} fill={p('#4A4458')} stroke={p(INK)} strokeWidth={2} />
          <Line p={p} d="M16 32 L16 46 M20 32 L20 38" color={SHINE} width={2} opacity={0.8} />
        </G>
      ),
    },
  ],
};
