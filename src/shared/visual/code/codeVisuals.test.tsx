import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import {
  arrow,
  binary,
  board,
  graph,
  keyword,
  line,
  network,
  picturesOf,
  pictureToken,
  program,
  stacks,
  tintToken,
  turtle,
  word,
} from '../visual';
import { VisualView } from '../VisualView';
import { dotPositions } from './BinaryView';
import { starPoints } from './BoardView';
import { tokenLabel } from './ProgramView';

describe('programming visuals', () => {
  it('draws a board with its robot, star, rocks, paint and labels', () => {
    render(
      <VisualView
        visual={board({
          cols: 3,
          rows: 2,
          robot: { col: 0, row: 0 },
          star: { col: 2, row: 1 },
          rocks: [{ col: 1, row: 0 }],
          paint: [{ col: 1, row: 1, tint: 'red' }],
          labels: [{ col: 2, row: 0, label: 'A' }],
        })}
        size={96}
      />,
    );
    expect(screen.getByTestId('board-robot')).toBeTruthy();
    expect(screen.getByTestId('board-star')).toBeTruthy();
    expect(screen.getByTestId('board-rock')).toBeTruthy();
    expect(screen.getByText('A')).toBeTruthy();
  });

  it('draws a board without robot nor star', () => {
    render(<VisualView visual={board({ cols: 2, rows: 2, rocks: [], paint: [], labels: [] })} size={96} />);
    expect(screen.queryByTestId('board-robot')).toBeNull();
    expect(screen.queryByTestId('board-star')).toBeNull();
  });

  it('writes a program as blocks and names them for screen readers', () => {
    const lines = [
      line(0, keyword('répète 2 fois')),
      line(1, arrow('left'), tintToken('red'), word(3), pictureToken('cat')),
    ];
    render(<VisualView visual={program(lines)} size={96} />);
    expect(screen.getByTestId('token-arrow-left')).toBeTruthy();
    expect(screen.getByTestId('token-tint-red')).toBeTruthy();
    expect(screen.getByLabelText('répète 2 fois, gauche red 3 cat')).toBeTruthy();
    expect(picturesOf(program(lines))).toEqual(['cat']);
    expect(tokenLabel(arrow('up'))).toBe('haut');
  });

  it('draws binary cards face up or down', () => {
    render(<VisualView visual={binary([true, false, true])} size={96} />);
    expect(screen.getAllByTestId('binary-card-up')).toHaveLength(2);
    expect(screen.getAllByTestId('binary-card-down')).toHaveLength(1);
    expect(dotPositions(16)).toHaveLength(16);
  });

  it('draws a turtle path, a graph, a network and crates', () => {
    render(
      <>
        <VisualView
          visual={turtle([
            { col: 0, row: 0 },
            { col: 2, row: 0 },
          ])}
          size={96}
        />
        <VisualView
          visual={graph(
            [
              { x: 0, y: 0, label: 'A' },
              { x: 50, y: 50, label: 'B' },
            ],
            [
              { from: 0, to: 1, weight: 4 },
              { from: 0, to: 9, weight: 1 },
            ],
          )}
          size={96}
        />
        <VisualView visual={network([3, 1], [{ top: 0, bottom: 1 }])} size={96} />
        <VisualView visual={stacks([['red', 'blue'], []], 1)} size={96} />
      </>,
    );
    expect(screen.getByTestId('turtle')).toBeTruthy();
    expect(screen.getAllByTestId('graph-road')).toHaveLength(1);
    expect(screen.getAllByTestId('graph-house')).toHaveLength(2);
    expect(screen.getAllByTestId('network-comparator')).toHaveLength(1);
    expect(screen.getByTestId('crate-blue')).toBeTruthy();
    expect(screen.getByTestId('stacks-crane')).toBeTruthy();
  });

  it('draws an empty turtle path', () => {
    render(<VisualView visual={turtle([])} size={96} />);
    expect(screen.getByTestId('turtle')).toBeTruthy();
  });

  it('places the ten points of a star', () => {
    expect(starPoints(10, 10, 8).split(' ')).toHaveLength(10);
  });
});
