import { CheckCircle } from 'phosphor-react-native';
import { useEffect, useRef, useState } from 'react';
import { PanResponder, Pressable, StyleSheet, View, type HostInstance } from 'react-native';

import { Button } from '@/shared/ui/Button';
import { colors, radius, shadows, spacing, tintPalette } from '@/shared/ui/theme';

import { cellKey } from '../domain/grid';
import type { GridExercise, MirrorLine, Position } from '../domain/types';
import { GESTURE_CLICK_MS, measure, type Point, type Rect } from './DraggableItem';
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

/** The cell under `point` (window coordinates) on a board drawn in `rect`, if any. */
export function cellAt(rect: Rect, cols: number, rows: number, point: Point): Position | null {
  const col = Math.floor(((point.x - rect.x) / rect.width) * cols);
  const row = Math.floor(((point.y - rect.y) / rect.height) * rows);
  return col >= 0 && col < cols && row >= 0 && row < rows ? { col, row } : null;
}

interface PaintConfig {
  readonly disabled: boolean;
  readonly cols: number;
  readonly rows: number;
  readonly isLocked: (position: Position) => boolean;
  readonly isColoured: (position: Position) => boolean;
  readonly paint: (position: Position, coloured: boolean) => void;
}

/**
 * Colours every cell the finger slides over. The first cell decides: if it was coloured the gesture
 * erases, otherwise it colours. A plain tap therefore toggles one cell.
 */
function createPainter(initial: PaintConfig) {
  let config = initial;
  let host: HostInstance | null = null;
  let board: Rect | null = null;
  let mode: boolean | null = null;
  let pending: Point[] = [];
  let gestureEndedAt: number | null = null;

  const paintAt = (point: Point) => {
    if (board === null) {
      pending.push(point);
      return;
    }
    const position = cellAt(board, config.cols, config.rows, point);
    if (position === null || config.isLocked(position)) return;
    mode ??= !config.isColoured(position);
    config.paint(position, mode);
  };

  const responder = PanResponder.create({
    onStartShouldSetPanResponderCapture: () => !config.disabled,
    onStartShouldSetPanResponder: () => !config.disabled,
    onPanResponderTerminationRequest: () => false,
    onPanResponderGrant: (_event, gesture) => {
      board = null;
      mode = null;
      pending = [];
      paintAt({ x: gesture.x0, y: gesture.y0 });
      measure(host, (rect) => {
        board = rect;
        const queued = pending;
        pending = [];
        queued.forEach(paintAt);
      });
    },
    onPanResponderMove: (_event, gesture) => paintAt({ x: gesture.moveX, y: gesture.moveY }),
    onPanResponderRelease: () => {
      gestureEndedAt = Date.now();
    },
    onPanResponderTerminate: () => {
      gestureEndedAt = Date.now();
    },
  });

  return {
    responder,
    /** A press that does not come from the finger: keyboard, screen reader. */
    press(position: Position) {
      const fromGesture = gestureEndedAt !== null && Date.now() - gestureEndedAt < GESTURE_CLICK_MS;
      gestureEndedAt = null;
      if (!fromGesture) config.paint(position, !config.isColoured(position));
    },
    update(next: PaintConfig) {
      config = next;
    },
    attach(view: HostInstance | null) {
      host = view;
    },
  };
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

  const paintConfig: PaintConfig = {
    disabled: !interactive,
    cols,
    rows,
    isLocked: (position) => given.has(cellKey(position)),
    isColoured: (position) => picked.has(cellKey(position)),
    paint: (position, colour) => {
      const key = cellKey(position);
      setColoured((current) => {
        const has = current.some((other) => cellKey(other) === key);
        if (colour === has) return current;
        return colour ? [...current, position] : current.filter((other) => cellKey(other) !== key);
      });
    },
  };
  const [painter] = useState(() => createPainter(paintConfig));
  const board = useRef<HostInstance>(null);
  useEffect(() => {
    painter.update(paintConfig);
    painter.attach(board.current);
  });

  return (
    <View style={styles.container}>
      <View style={styles.paper}>
        <View
          ref={board}
          testID="grid-board"
          {...painter.responder.panHandlers}
          style={[styles.board, { width: cols * cell, height: rows * cell }]}
        >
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
                    onPress={() => painter.press(position)}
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
  board: { touchAction: 'none' },
  row: { flexDirection: 'row' },
  cell: { borderWidth: 1, borderColor: '#B9C6DD' },
  mirror: { position: 'absolute', borderRadius: LINE_WIDTH, backgroundColor: colors.danger },
});
