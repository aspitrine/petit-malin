import { StyleSheet, View } from 'react-native';
import Svg, { Line, Path, Rect } from 'react-native-svg';

import { spacing, tintPalette } from '@/shared/ui/theme';

import type { PlaceValues } from './visual';

/** Montessori hierarchy colours: units green, tens blue, hundreds red, thousands green again. */
const UNIT = tintPalette.green;
const TEN = tintPalette.blue;
const HUNDRED = tintPalette.red;
const THOUSAND = tintPalette.green;

const GRID = Array.from({ length: 9 }, (_, index) => (index + 1) * 10);

/** A 10×10 grid on a 100×100 canvas; `columns` = 1 draws a ten bar instead. */
function Grid({ columns, fill, shade }: { columns: number; fill: string; shade: string }) {
  return (
    <>
      <Rect x={1} y={1} width={columns * 10 - 2} height={98} rx={3} fill={fill} stroke={shade} strokeWidth={2} />
      {GRID.map((offset) => (
        <Line key={`h${offset}`} x1={1} y1={offset} x2={columns * 10 - 1} y2={offset} stroke={shade} strokeWidth={1} />
      ))}
      {GRID.filter((offset) => offset < columns * 10).map((offset) => (
        <Line key={`v${offset}`} x1={offset} y1={1} x2={offset} y2={99} stroke={shade} strokeWidth={1} />
      ))}
    </>
  );
}

function Thousand({ unit }: { unit: number }) {
  const side = unit * 13;
  return (
    <Svg width={side} height={side} viewBox="0 0 130 130" testID="base-ten-thousand">
      <Path d="M0 30 L30 0 L130 0 L100 30 Z" fill={THOUSAND.fill} stroke={THOUSAND.shade} strokeWidth={2} />
      <Path d="M100 30 L130 0 L130 100 L100 130 Z" fill={THOUSAND.shade} stroke={THOUSAND.shade} strokeWidth={2} />
      <Svg x={0} y={30} width={100} height={100} viewBox="0 0 100 100">
        <Grid columns={10} fill={THOUSAND.fill} shade={THOUSAND.shade} />
      </Svg>
    </Svg>
  );
}

function Hundred({ unit }: { unit: number }) {
  return (
    <Svg width={unit * 10} height={unit * 10} viewBox="0 0 100 100" testID="base-ten-hundred">
      <Grid columns={10} fill={HUNDRED.fill} shade={HUNDRED.shade} />
    </Svg>
  );
}

function Ten({ unit }: { unit: number }) {
  return (
    <Svg width={unit} height={unit * 10} viewBox="0 0 10 100" testID="base-ten-ten">
      <Grid columns={1} fill={TEN.fill} shade={TEN.shade} />
    </Svg>
  );
}

function Unit({ unit }: { unit: number }) {
  return (
    <Svg width={unit} height={unit} viewBox="0 0 10 10" testID="base-ten-unit">
      <Rect x={0.5} y={0.5} width={9} height={9} rx={2} fill={UNIT.fill} stroke={UNIT.shade} strokeWidth={1} />
    </Svg>
  );
}

const repeat = (count: number): number[] => Array.from({ length: count }, (_, index) => index);

/** Pieces are grouped by order and wrap on narrow screens; units stack in columns of five, like beads. */
export function BaseTenView({ places, size }: { places: PlaceValues; size: number }) {
  // A hundred square is 10 units: about 2/3 of `size`; the whole fits in a phone-wide prompt and wraps.
  const unit = size / 14;
  return (
    <View testID="base-ten" style={[styles.row, { width: size * 3.3, gap: unit * 2 }]}>
      {places.thousands > 0 ? (
        <View style={[styles.group, { gap: unit }]}>
          {repeat(places.thousands).map((index) => (
            <Thousand key={index} unit={unit} />
          ))}
        </View>
      ) : null}
      {places.hundreds > 0 ? (
        <View style={[styles.group, { gap: unit }]}>
          {repeat(places.hundreds).map((index) => (
            <Hundred key={index} unit={unit} />
          ))}
        </View>
      ) : null}
      {places.tens > 0 ? (
        <View style={[styles.group, { gap: unit * 0.5 }]}>
          {repeat(places.tens).map((index) => (
            <Ten key={index} unit={unit} />
          ))}
        </View>
      ) : null}
      {places.units > 0 ? (
        <View style={[styles.units, { gap: unit * 0.3, height: unit * 6.5 }]}>
          {repeat(places.units).map((index) => (
            <Unit key={index} unit={unit} />
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'center' },
  group: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'center' },
  units: { flexDirection: 'column', flexWrap: 'wrap', justifyContent: 'flex-end', paddingBottom: spacing.xs },
});
