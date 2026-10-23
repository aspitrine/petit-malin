import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Rect, Text as SvgText } from 'react-native-svg';

import { colors, fonts, spacing } from '@/shared/ui/theme';

/** "2 €", "50 c": what is written on a coin or a note. */
export function moneyLabel(cents: number): string {
  return cents >= 100 ? `${cents / 100} €` : `${cents} c`;
}

/** Copper for 1–5 c, gold for 10–50 c, two-tone for 1 € and 2 €, as on real euro coins. */
function coinColors(cents: number): { readonly outer: string; readonly inner: string; readonly ink: string } {
  if (cents <= 5) return { outer: '#C26A3D', inner: '#C26A3D', ink: '#FFFFFF' };
  if (cents <= 50) return { outer: '#E3B23C', inner: '#E3B23C', ink: colors.ink };
  if (cents === 100) return { outer: '#E3B23C', inner: '#C9CCD3', ink: colors.ink };
  return { outer: '#C9CCD3', inner: '#E3B23C', ink: colors.ink };
}

const NOTE_COLORS: Record<number, string> = { 500: '#9AA3AE', 1000: '#E0796B', 2000: '#6E9BD8', 5000: '#E8A04A' };

/** Coins grow with their value, like real ones (but the 1 € stays smaller than the 2 €). */
const coinScale = (cents: number): number => 0.62 + Math.min(cents, 200) / 600;

function Coin({ cents, size }: { cents: number; size: number }) {
  const { outer, inner, ink } = coinColors(cents);
  const diameter = size * coinScale(cents);
  return (
    <Svg width={diameter} height={diameter} viewBox="0 0 100 100" testID={`coin-${cents}`}>
      <Circle cx={50} cy={50} r={47} fill={outer} stroke="rgba(0,0,0,0.25)" strokeWidth={3} />
      <Circle cx={50} cy={50} r={33} fill={inner} />
      <SvgText
        x={50}
        y={60}
        fontSize={cents >= 100 ? 30 : 28}
        fontFamily={fonts.reading}
        fill={ink}
        textAnchor="middle"
      >
        {moneyLabel(cents)}
      </SvgText>
    </Svg>
  );
}

function Note({ cents, size }: { cents: number; size: number }) {
  return (
    <Svg width={size * 1.5} height={size * 0.8} viewBox="0 0 150 80" testID={`note-${cents}`}>
      <Rect x={2} y={2} width={146} height={76} rx={8} fill={NOTE_COLORS[cents] ?? '#9AA3AE'} />
      <Rect x={10} y={10} width={130} height={60} rx={5} fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth={2} />
      <SvgText x={75} y={52} fontSize={32} fontFamily={fonts.reading} fill="#FFFFFF" textAnchor="middle">
        {moneyLabel(cents)}
      </SvgText>
    </Svg>
  );
}

export function MoneyView({ values, size }: { values: readonly number[]; size: number }) {
  return (
    <View testID="money" style={[styles.wrap, { maxWidth: size * 3.3 }]}>
      {values.map((cents, index) =>
        cents >= 500 ? <Note key={index} cents={cents} size={size} /> : <Coin key={index} cents={cents} size={size} />,
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', gap: spacing.sm },
});
