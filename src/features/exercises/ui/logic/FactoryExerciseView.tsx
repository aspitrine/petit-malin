import { Check, Play, X } from 'phosphor-react-native';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { at } from '@/shared/lib/collections';
import { Button } from '@/shared/ui/Button';
import { colors, fonts, fontSize, radius, spacing } from '@/shared/ui/theme';

import { factoryExamples, matchesRule } from '../../domain/logic/factory';
import type { FactoryExercise, FactoryRule, Parcel } from '../../domain/types';
import { isInteractive, type ExerciseViewProps } from '../types';
import { ParcelView, RulePicture, ruleName } from './FactoryRuleView';
import { Hint, logicStyles as s, MovingSprite, Scene, Tile } from './LogicKit';
import { usePlayback } from './usePlayback';

const WIDTH = 320;
const BIN_WIDTH = 150;
const BIN_TOP = 168;
const MACHINE = { left: 115, top: 44, width: 90, height: 64 };
const OUTLET = { x: WIDTH / 2, y: MACHINE.top + MACHINE.height };
/** Centre of the yes bin (left) and of the no bin (right). */
const BIN_X: Record<'yes' | 'no', number> = { yes: 8 + BIN_WIDTH / 2, no: WIDTH - 8 - BIN_WIDTH / 2 };
const PARCEL = 48;
/**
 * The parcels follow each other on the conveyor: at each step one parcel slides from the queue into the machine
 * while the previous one drops into its bin. A machine with n parcels takes n + 1 steps.
 */
export const FACTORY_STEP_MS = 420;
/** Where a parcel leaves the queue, above the machine. */
const QUEUE_EXIT = { x: WIDTH / 2 - PARCEL / 2, y: -8 };

type Side = 'yes' | 'no';

const sideOf = (parcel: Parcel, rule: FactoryRule, yesOnMatch: boolean): Side =>
  matchesRule(parcel, rule) === yesOnMatch ? 'yes' : 'no';

function Bin({
  side,
  models,
  delivered,
}: {
  readonly side: Side;
  readonly models: readonly Parcel[];
  readonly delivered: readonly { readonly parcel: Parcel; readonly right: boolean }[];
}) {
  const Icon = side === 'yes' ? Check : X;
  return (
    <View
      testID={`factory-bin-${side}`}
      style={[styles.bin, { left: BIN_X[side] - BIN_WIDTH / 2 }, side === 'yes' ? styles.yes : styles.no]}
    >
      <View style={[styles.binMark, side === 'yes' ? styles.yesMark : styles.noMark]}>
        <Icon size={16} weight="bold" color={colors.surface} />
      </View>
      <View style={styles.binRow}>
        {models.map((parcel, index) => (
          <ParcelView key={index} parcel={parcel} size={30} />
        ))}
      </View>
      <View testID={`factory-deliveries-${side}`} style={styles.binRow}>
        {delivered.map(({ parcel, right }, index) => (
          <View key={index} style={!right && styles.wrong}>
            <ParcelView parcel={parcel} size={24} />
          </View>
        ))}
      </View>
    </View>
  );
}

export function FactoryExerciseView({
  exercise,
  status,
  onAnswer,
  animateCorrection = false,
}: ExerciseViewProps<FactoryExercise>) {
  const [selectedStation, setSelectedStation] = useState(0);
  const [rules, setRules] = useState<readonly (FactoryRule | null)[]>(exercise.rules.map(() => null));
  const [tested, setTested] = useState<readonly FactoryRule[] | null>(
    animateCorrection && status === 'revealed' ? exercise.rules : null,
  );
  const count = exercise.parcels.length;
  const frames = count + 1;
  const playback = usePlayback(
    frames * exercise.rules.length,
    () => {
      // The last machine stays on screen with its full bins.
      setSelectedStation(exercise.rules.length - 1);
      if (tested && isInteractive(status))
        onAnswer({ kind: 'factory', rules: tested, leftOnMatch: exercise.leftOnMatch });
    },
    FACTORY_STEP_MS,
    animateCorrection && status === 'revealed',
  );
  const revealed = status === 'revealed';
  const running = playback.busy;
  const played = playback.index >= 0;
  const interactive = isInteractive(status) && !running;
  const last = exercise.rules.length - 1;
  const station = played ? Math.min(Math.floor(playback.index / frames), last) : selectedStation;
  const frame = played ? Math.min(playback.index - station * frames, frames) : -1;
  const target = at(exercise.rules, station);
  const yesOnMatch = at(exercise.leftOnMatch, station);
  const shown = revealed ? exercise.rules : played && tested ? tested : rules;
  const rule = shown[station] ?? null;
  const models = factoryExamples(exercise, station);
  const delivered = (side: Side) =>
    rule === null
      ? []
      : exercise.parcels
          .slice(0, Math.max(0, frame - 1))
          .filter((parcel) => sideOf(parcel, rule, yesOnMatch) === side)
          .map((parcel) => ({ parcel, right: sideOf(parcel, target, yesOnMatch) === side }));
  // The parcel entering the machine, and the one dropping into its bin.
  const entering = running ? exercise.parcels[frame] : undefined;
  const parcel = running ? exercise.parcels[frame - 1] : undefined;
  const side = parcel && rule !== null ? sideOf(parcel, rule, yesOnMatch) : 'yes';
  const lit = (way: Side) => parcel !== undefined && way === side;
  const inFlight = [
    ...(parcel ? [{ index: frame - 1, item: parcel, dropping: true }] : []),
    ...(entering ? [{ index: frame, item: entering, dropping: false }] : []),
  ];
  const choose = (option: FactoryRule) => {
    setRules((previous) => previous.map((value, index) => (index === station ? option : value)));
    setTested(null);
    playback.reset();
  };
  const ready = rules.every((value) => value !== null);
  return (
    <View style={s.root}>
      {exercise.rules.length > 1 ? (
        <View style={s.row}>
          {exercise.rules.map((_rule, index) => (
            <Tile
              key={index}
              size={48}
              label={`Machine ${index + 1}`}
              selected={station === index}
              disabled={running}
              onPress={() => {
                setSelectedStation(index);
                playback.reset();
              }}
            >
              <View style={s.row}>
                <Text style={styles.tab}>Machine {index + 1}</Text>
                {shown[index] ? <Check size={18} weight="bold" color={colors.success} /> : null}
              </View>
            </Tile>
          ))}
        </View>
      ) : null}
      <Scene color="#E2F0EB" height={268}>
        <View style={styles.board}>
          <View testID="factory-queue" style={styles.queue}>
            {exercise.parcels.slice(played ? frame + 1 : 0).map((item, index) => (
              <ParcelView key={index} parcel={item} size={30} />
            ))}
          </View>
          <Svg width={WIDTH} height={BIN_TOP} style={styles.rails}>
            {(['yes', 'no'] satisfies Side[]).map((way) => (
              <Path
                key={way}
                {...(lit(way) ? { testID: `rail-${way}` } : {})}
                d={`M ${OUTLET.x} ${OUTLET.y} C ${OUTLET.x} ${BIN_TOP - 20}, ${BIN_X[way]} ${OUTLET.y + 10}, ${BIN_X[way]} ${BIN_TOP}`}
                stroke={lit(way) ? colors.primary : '#9DB7B0'}
                strokeWidth={10}
                strokeLinecap="round"
                fill="none"
              />
            ))}
          </Svg>
          <View style={styles.machine}>
            {rule === null ? (
              <Text style={styles.unknown}>?</Text>
            ) : (
              <RulePicture rule={rule} negated={!yesOnMatch} size={40} />
            )}
          </View>
          <Bin
            side="yes"
            models={models.filter((item) => sideOf(item, target, yesOnMatch) === 'yes')}
            delivered={delivered('yes')}
          />
          <Bin
            side="no"
            models={models.filter((item) => sideOf(item, target, yesOnMatch) === 'no')}
            delivered={delivered('no')}
          />
          {/* Keyed by parcel: the one in the machine keeps its sprite and glides on into its bin. */}
          <View testID="factory-conveyor" pointerEvents="none" style={styles.sprite}>
            {inFlight.map(({ index, item, dropping }) => (
              <View key={`${station}-${index}`} style={styles.sprite}>
                <MovingSprite
                  from={QUEUE_EXIT}
                  x={(dropping ? BIN_X[side] : OUTLET.x) - PARCEL / 2}
                  y={dropping ? BIN_TOP - PARCEL / 2 : OUTLET.y - 8}
                  duration={FACTORY_STEP_MS * 0.85}
                >
                  <ParcelView parcel={item} size={PARCEL} />
                </MovingSprite>
              </View>
            ))}
          </View>
        </View>
      </Scene>
      <Hint>
        {parcel
          ? side === sideOf(parcel, target, yesOnMatch)
            ? 'Bien rangé !'
            : 'Oups, pas dans la bonne caisse.'
          : ' '}
      </Hint>
      <View style={s.row}>
        {exercise.options.map((option) => (
          <Tile
            key={option}
            size={76}
            label={`Machine ${station + 1} : ${ruleName(option, !yesOnMatch)}`}
            selected={shown[station] === option}
            disabled={!interactive}
            onPress={() => choose(option)}
          >
            <RulePicture rule={option} negated={!yesOnMatch} size={36} />
            <Text style={styles.option}>{ruleName(option, !yesOnMatch)}</Text>
          </Tile>
        ))}
      </View>
      <Button
        label={revealed ? 'Voir la solution' : 'Tester'}
        icon={Play}
        disabled={running || (!revealed && (!interactive || !ready))}
        onPress={() => {
          setTested(revealed ? exercise.rules : rules.filter((value) => value !== null));
          playback.start();
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  board: { width: WIDTH, height: 268 },
  queue: {
    height: 40,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  rails: { position: 'absolute', left: 0, top: 0 },
  machine: {
    position: 'absolute',
    ...MACHINE,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
    borderWidth: 3,
    borderColor: colors.ink,
    backgroundColor: '#5E8F86',
  },
  unknown: { fontFamily: fonts.display, fontSize: fontSize.title, color: colors.surface },
  bin: {
    position: 'absolute',
    top: BIN_TOP,
    width: BIN_WIDTH,
    height: 92,
    padding: spacing.xs,
    gap: 2,
    borderWidth: 3,
    borderTopWidth: 0,
    borderBottomLeftRadius: radius.md,
    borderBottomRightRadius: radius.md,
    backgroundColor: colors.surface,
  },
  yes: { borderColor: colors.success },
  no: { borderColor: colors.muted },
  binMark: {
    position: 'absolute',
    top: -12,
    right: -10,
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  yesMark: { backgroundColor: colors.success },
  noMark: { backgroundColor: colors.muted },
  binRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 2, minHeight: 32 },
  wrong: { borderRadius: 6, borderWidth: 2, borderColor: colors.danger },
  sprite: { position: 'absolute', left: 0, top: 0 },
  tab: {
    fontFamily: fonts.displayMedium,
    fontSize: fontSize.caption,
    color: colors.ink,
    paddingHorizontal: spacing.sm,
  },
  option: { fontFamily: fonts.body, fontSize: fontSize.caption, color: colors.ink, marginTop: 2 },
});
