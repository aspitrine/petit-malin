import { act, render, screen } from '@testing-library/react';
import { AccessibilityInfo } from 'react-native';
import type * as ReactNative from 'react-native';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { defined } from '@/shared/test/assert';
import { ActorsView } from '@/shared/visual/code/ActorsView';
import { BinaryView } from '@/shared/visual/code/BinaryView';
import { StacksView } from '@/shared/visual/code/StacksView';
import { TurtleView } from '@/shared/visual/code/TurtleView';
import { VariablesView } from '@/shared/visual/code/VariablesView';

import { ExerciseView } from '../ExerciseView';

// RN Web deliberately replaces animations with instant mocks in tests. Exercise its real animation engine here.
vi.mock('react-native', async (importOriginal) => {
  const original = await importOriginal<typeof ReactNative>();
  const implementation = await vi.importActual<{ default: typeof original.Animated }>(
    'react-native-web/dist/vendor/react-native/Animated/AnimatedImplementation',
  );
  return { ...original, Animated: { ...original.Animated, ...implementation.default } };
});

beforeEach(() => {
  vi.useFakeTimers();
  vi.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(false);
});
afterEach(() => vi.useRealTimers());
const advance = (ms: number) =>
  act(() => {
    vi.advanceTimersByTime(ms);
  });

describe('continuous motion between explanation steps', () => {
  it('moves the same robot element between two grid cells', () => {
    render(
      <ExerciseView
        exercise={{
          kind: 'path',
          instruction: '',
          cols: 3,
          rows: 1,
          start: { col: 0, row: 0 },
          target: { col: 2, row: 0 },
          obstacles: [],
          maxMoves: 2,
        }}
        status="revealed"
        animateCorrection
        onAnswer={vi.fn()}
      />,
    );
    const robot = screen.getByTestId('robot');
    const initial = robot.style.transform;
    advance(420);
    advance(180);
    const halfway = robot.style.transform;
    expect(halfway).not.toBe(initial);
    advance(230);
    expect(robot.style.transform).not.toBe(halfway);
    expect(screen.getByTestId('robot')).toBe(robot);
  });

  it('carries a crate continuously rather than replacing its picture', () => {
    const first = { id: 0, tint: 'red', column: 0, height: 5 } satisfies {
      id: number;
      tint: 'red';
      column: number;
      height: number;
    };
    const view = render(
      <StacksView stacks={[[], [], []]} crane={0} size={96} playback={{ held: 0, hookHeight: 5, crates: [first] }} />,
    );
    const crate = defined(screen.getByTestId('moving-crate-0').parentElement);
    const initial = crate.style.transform;
    view.rerender(
      <StacksView
        stacks={[[], [], []]}
        crane={1}
        size={96}
        playback={{ held: 0, hookHeight: 5, crates: [{ ...first, column: 1 }] }}
      />,
    );
    advance(200);
    const halfway = crate.style.transform;
    expect(halfway).not.toBe(initial);
    advance(250);
    expect(crate.style.transform).not.toBe(halfway);
    expect(screen.getByTestId('moving-crate-0').parentElement).toBe(crate);
  });

  it('moves the turtle and its drawing endpoint together', () => {
    const points = [
      { col: 0, row: 0 },
      { col: 2, row: 0 },
    ];
    const view = render(<TurtleView points={points} size={96} playback={{ point: 0, heading: 'right' }} />);
    const turtle = screen.getByTestId('turtle-cursor');
    const initial = turtle.style.transform;
    view.rerender(<TurtleView points={points} size={96} playback={{ point: 1, heading: 'right' }} />);
    advance(200);
    const halfway = turtle.style.transform;
    expect(halfway).not.toBe(initial);
    advance(250);
    expect(turtle.style.transform).not.toBe(halfway);
    expect(screen.getByTestId('turtle-cursor')).toBe(turtle);
  });

  it('makes the animal jump and land', () => {
    const view = render(<ActorsView actors={[{ picture: 'cat', action: 'idle', active: false }]} size={96} />);
    const actor = screen.getByTestId('actor-motion-cat');
    const resting = actor.style.transform;
    view.rerender(<ActorsView actors={[{ picture: 'cat', action: 'saute', active: true }]} size={96} />);
    advance(145);
    expect(actor.style.transform).not.toBe(resting);
    advance(500);
    expect(actor.style.transform).toBe(resting);
  });

  it('lets a marble physically enter its variable box', () => {
    const view = render(
      <VariablesView
        boxes={[{ name: 'billes', value: 0 }]}
        marbles={[{ id: '0', box: 0, index: 0, status: 'reserve' }]}
        size={96}
      />,
    );
    const marble = defined(screen.getByTestId('marble-0-reserve').parentElement);
    const initial = marble.style.transform;
    view.rerender(
      <VariablesView
        boxes={[{ name: 'billes', value: 1 }]}
        marbles={[{ id: '0', box: 0, index: 0, status: 'inside' }]}
        size={96}
      />,
    );
    advance(200);
    const halfway = marble.style.transform;
    expect(halfway).not.toBe(initial);
    advance(250);
    expect(marble.style.transform).not.toBe(halfway);
  });

  it('turns the binary card over in three dimensions', () => {
    const view = render(<BinaryView bits={[false]} size={96} />);
    const card = screen.getByTestId('binary-card-motion-1');
    const initial = card.style.transform;
    view.rerender(<BinaryView bits={[true]} size={96} />);
    advance(200);
    const halfway = card.style.transform;
    expect(halfway).not.toBe(initial);
    advance(250);
    expect(card.style.transform).not.toBe(halfway);
  });
});
