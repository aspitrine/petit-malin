import { CheckCircle } from 'phosphor-react-native';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Button } from '@/shared/ui/Button';
import { colors, radius, shadows, spacing, tintPalette } from '@/shared/ui/theme';

import { cellKey } from '../domain/grid';
import type { GridExercise, MirrorLine, Position } from '../domain/types';
import { isInteractive, type ExerciseViewProps } from './types';
import { useCorrectionProgress } from './useCorrectionProgress';

const BOARD_WIDTH = 320;
const MAX_CELL = 64;
const LINE_WIDTH = 5;
const FILL = tintPalette.blue.fill;

type CellState = 'given' | 'coloured' | 'solution' | 'empty';

const CELL_COLORS: Record<CellState, string> = {
  given: FILL,
  coloured: FILL,
  solution: colors.success,
  empty: colors.surface,
};

const LABELS: Record<CellState, string> = {
  given: ' : modèle',
  coloured: ' : coloriée',
  solution: ' : solution',
  empty: '',
};

/** The red mirror, drawn on the border between two columns or two rows. */
function MirrorLineView({ line, cell, cols, rows }: { line: MirrorLine; cell: number; cols: number; rows: number }) {
  const offset = line.at * cell - LINE_WIDTH / 2;
  const position =
    line.axis === 'vertical'
      ? { left: offset, top: -spacing.sm, width: LINE_WIDTH, height: rows * cell + 2 * spacing.sm }
      : { top: offset, left: -spacing.sm, height: LINE_WIDTH, width: cols * cell + 2 * spacing.sm };
  return <View testID="mirror-line" pointerEvents="none" style={[styles.mirror, position]} />;
}

export function GridExerciseView({
  exercise,
  status,
  onAnswer,
  animateCorrection = false,
}: ExerciseViewProps<GridExercise>) {
  const [coloured, setColoured] = useState<readonly Position[]>([]);
  const interactive = isInteractive(status);
  const { cols, rows } = exercise;
  const cell = Math.min(MAX_CELL, Math.floor(BOARD_WIDTH / cols));

  const given = new Set(exercise.given.map(cellKey));
  const revealedCount = useCorrectionProgress(exercise.solution.length, animateCorrection && status === 'revealed');
  const solution = new Set(exercise.solution.slice(0, revealedCount).map(cellKey));
  const picked = new Set(coloured.map(cellKey));

  const stateOf = (position: Position): CellState => {
    const key = cellKey(position);
    if (given.has(key)) return 'given';
    if (status === 'revealed') return solution.has(key) ? 'solution' : 'empty';
    if (picked.has(key)) return status === 'correct' ? 'solution' : 'coloured';
    return 'empty';
  };

  const toggle = (position: Position) => {
    const key = cellKey(position);
    setColoured((current) =>
      picked.has(key) ? current.filter((other) => cellKey(other) !== key) : [...current, position],
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.paper}>
        <View testID="grid-board" style={{ width: cols * cell, height: rows * cell }}>
          {Array.from({ length: rows }, (_, row) => (
            <View key={row} style={styles.row}>
              {Array.from({ length: cols }, (__, col) => {
                const position = { col, row };
                const state = stateOf(position);
                return (
                  <Pressable
                    key={col}
                    role="button"
                    aria-label={`Case ${col + 1}, ${row + 1}${LABELS[state]}`}
                    disabled={!interactive || state === 'given'}
                    onPress={() => toggle(position)}
                    style={[styles.cell, { width: cell, height: cell, backgroundColor: CELL_COLORS[state] }]}
                  />
                );
              })}
            </View>
          ))}
          {exercise.mirror === undefined ? null : (
            <MirrorLineView line={exercise.mirror} cell={cell} cols={cols} rows={rows} />
          )}
        </View>
      </View>

      {!(animateCorrection && status === 'revealed') ? (
        <Button
          label="Valider"
          icon={CheckCircle}
          variant="success"
          disabled={!interactive || coloured.length === 0}
          onPress={() => {
            onAnswer({ kind: 'grid', cells: coloured });
          }}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', gap: spacing.lg },
  paper: {
    padding: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    boxShadow: shadows.soft,
  },
  row: { flexDirection: 'row' },
  cell: { borderWidth: 1, borderColor: '#B9C6DD' },
  mirror: { position: 'absolute', borderRadius: LINE_WIDTH, backgroundColor: colors.danger },
});
