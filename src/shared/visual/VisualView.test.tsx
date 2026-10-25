import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { defined } from '@/shared/test/assert';

import { handAngles } from './ClockView';
import { slicePath } from './FractionView';
import { FALLBACK_ICONS } from './illustrations/fallbackIcons';
import { moneyLabel } from './MoneyView';
import { positionOf } from './NumberLineView';
import { PictureView } from './PictureView';
import { outline } from './SquaresView';
import {
  PICTURES,
  SHAPE_KINDS,
  TINTS,
  baseTen,
  clock,
  fraction,
  money,
  numberLine,
  graphemes,
  groups,
  picture,
  shape,
  squares,
  symbol,
  text,
  type Operator,
  hole,
  PLACES,
  scaled,
  scene,
  silhouette,
} from './visual';
import { copySize, VisualView } from './VisualView';

describe('PictureView', () => {
  it('renders a rendered illustration when available', () => {
    render(<PictureView picture="cat" size={80} illustrations={{ cat: { uri: 'cat.png' } }} vectors={{}} />);
    expect(screen.getByTestId('picture-cat').tagName).not.toBe('svg');
    expect(screen.getByTestId('picture-cat').querySelector('svg')).toBeNull();
  });

  it('falls back to a vector icon otherwise', () => {
    render(<PictureView picture="cat" size={80} illustrations={{}} vectors={{}} />);
    expect(screen.getByTestId('picture-cat').querySelector('svg')).toBeTruthy();
  });

  it('uses a generic icon for pictures without a close match', () => {
    const withoutIcon = defined(PICTURES.find((id) => !FALLBACK_ICONS[id]));
    render(<PictureView picture={withoutIcon} size={80} illustrations={{}} vectors={{}} />);
    expect(screen.getByTestId(`picture-${withoutIcon}`).querySelector('svg')).toBeTruthy();
  });

  it('paints a shadow, illustrated or not', () => {
    render(<PictureView picture="cat" size={80} silhouette illustrations={{ cat: { uri: 'cat.png' } }} vectors={{}} />);
    render(<PictureView picture="dog" size={80} silhouette illustrations={{}} vectors={{}} />);
    expect(screen.getByTestId('silhouette-cat')).toBeTruthy();
    expect(screen.getByTestId('silhouette-dog').querySelector('svg')).toBeTruthy();
  });

  it('uses the bundled illustrations by default', () => {
    render(<PictureView picture="dog" size={80} />);
    expect(screen.getByTestId('picture-dog')).toBeTruthy();
  });
});

describe('VisualView', () => {
  it.each(PLACES)('places an animal %s the furniture', (place) => {
    render(<VisualView visual={scene('cat', place)} size={80} />);
    expect(screen.getByTestId(`scene-${place}`)).toBeTruthy();
    expect(screen.getByTestId('picture-cat')).toBeTruthy();
  });

  it('draws scaled pictures, shadows and shape holes', () => {
    render(<VisualView visual={scaled('cat', 0.5)} size={80} />);
    render(<VisualView visual={silhouette('dog', 0.8)} size={80} />);
    render(<VisualView visual={hole('star')} size={80} />);
    expect(screen.getByTestId('picture-cat')).toBeTruthy();
    expect(screen.getByTestId('silhouette-dog')).toBeTruthy();
    expect(screen.getByTestId('hole-star')).toBeTruthy();
    expect(silhouette('dog')).toEqual({ kind: 'picture', picture: 'dog', silhouette: true });
  });

  it('renders a single picture', () => {
    render(<VisualView visual={picture('cat')} size={80} />);
    expect(screen.getAllByTestId('picture-cat')).toHaveLength(1);
  });

  it('repeats a picture `count` times', () => {
    render(<VisualView visual={picture('apple', 7)} size={80} />);
    expect(screen.getAllByTestId('picture-apple')).toHaveLength(7);
  });

  it.each(SHAPE_KINDS)('draws a %s', (kind) => {
    render(<VisualView visual={shape(kind, 'red')} size={80} />);
    expect(screen.getByTestId(`shape-${kind}-red`)).toBeTruthy();
  });

  it.each(TINTS)('supports the %s tint', (tint) => {
    render(<VisualView visual={shape('circle', tint)} size={80} />);
    expect(screen.getByTestId(`shape-circle-${tint}`)).toBeTruthy();
  });

  it('writes text with the reading font', () => {
    render(<VisualView visual={text('Ch')} size={80} />);
    expect(screen.getByText('Ch')).toBeTruthy();
  });

  it.each<Operator>(['plus', 'minus', 'times', 'divide', 'equals', 'unknown'])('draws the %s symbol', (operator) => {
    render(<VisualView visual={symbol(operator)} size={80} />);
    expect(screen.getByTestId(`symbol-${operator}`).querySelector('svg')).toBeTruthy();
  });

  it('draws groups as trays of pictures', () => {
    render(<VisualView visual={groups('strawberry', 3, 2)} size={80} />);
    expect(screen.getAllByTestId('group')).toHaveLength(3);
    expect(screen.getAllByTestId('picture-strawberry')).toHaveLength(6);
  });
});

describe('graphemes', () => {
  it('colours vowel and consonant sounds', () => {
    render(
      <VisualView
        visual={graphemes([
          { text: 'ch', role: 'consonant' },
          { text: 'ou', role: 'vowel' },
        ])}
        size={80}
      />,
    );
    expect(screen.getByText('ch').getAttribute('data-testid')).toBe('grapheme-consonant');
    expect(screen.getByText('ou').getAttribute('data-testid')).toBe('grapheme-vowel');
  });
});

describe('copySize', () => {
  it('shrinks copies as their number grows', () => {
    expect(copySize(100, 2)).toBe(80);
    expect(copySize(100, 5)).toBe(60);
    expect(copySize(100, 9)).toBe(48);
    expect(copySize(100, 15)).toBe(40);
  });
});

describe('clock', () => {
  it('draws a clock face with both hands', () => {
    render(<VisualView visual={clock(3, 45)} size={80} />);
    expect(screen.getByTestId('clock-3-45')).toBeTruthy();
    expect(screen.getByText('12')).toBeTruthy();
  });

  it.each<readonly [number, number, number, number]>([
    [3, 0, 90, 0],
    [3, 30, 105, 180],
    [15, 45, 112.5, 270],
    [12, 15, 7.5, 90],
  ])('places the hands of %i:%i', (hours, minutes, hour, minute) => {
    expect(handAngles(hours, minutes)).toEqual({ hour, minute });
  });
});

describe('baseTen', () => {
  it('draws one piece per thousand, hundred, ten and unit', () => {
    render(<VisualView visual={baseTen({ thousands: 1, hundreds: 2, tens: 3, units: 4 })} size={80} />);
    expect(screen.getAllByTestId('base-ten-thousand')).toHaveLength(1);
    expect(screen.getAllByTestId('base-ten-hundred')).toHaveLength(2);
    expect(screen.getAllByTestId('base-ten-ten')).toHaveLength(3);
    expect(screen.getAllByTestId('base-ten-unit')).toHaveLength(4);
  });

  it('leaves out empty orders', () => {
    render(<VisualView visual={baseTen({ thousands: 0, hundreds: 0, tens: 2, units: 0 })} size={80} />);
    expect(screen.queryByTestId('base-ten-hundred')).toBeNull();
    expect(screen.queryByTestId('base-ten-unit')).toBeNull();
    expect(screen.getAllByTestId('base-ten-ten')).toHaveLength(2);
  });
});

describe('numberLine', () => {
  it('draws the line, its labels and the arrow', () => {
    render(<VisualView visual={numberLine({ min: 0, max: 1000, step: 100 }, [0, 500, 1000], 300)} size={80} />);
    expect(screen.getByTestId('number-line')).toBeTruthy();
    expect(screen.getByTestId('number-line-arrow')).toBeTruthy();
    expect(screen.getByText('500')).toBeTruthy();
  });

  it('places values proportionally', () => {
    expect(positionOf(0, 0, 10)).toBe(18);
    expect(positionOf(10, 0, 10)).toBe(302);
    expect(positionOf(5, 0, 10)).toBe(160);
  });
});

describe('fraction', () => {
  it.each<readonly ['disc' | 'bar', number, number]>([
    ['disc', 4, 3],
    ['disc', 1, 1],
    ['bar', 5, 2],
  ])('draws a %s cut in %i parts', (form, parts, shaded) => {
    render(<VisualView visual={fraction(form, parts, shaded)} size={80} />);
    expect(screen.getByTestId(`fraction-${form}-${shaded}-${parts}`)).toBeTruthy();
  });

  it("starts the first slice at 12 o'clock", () => {
    expect(slicePath(0, 2)).toBe('M50 50 L50 6 A44 44 0 0 1 50 94 Z');
  });
});

describe('money', () => {
  it('draws coins and notes', () => {
    render(<VisualView visual={money([1, 20, 100, 200, 500, 1000, 2000, 5000])} size={80} />);
    expect(screen.getByTestId('coin-1')).toBeTruthy();
    expect(screen.getByTestId('coin-100')).toBeTruthy();
    expect(screen.getByTestId('coin-200')).toBeTruthy();
    expect(screen.getByTestId('note-5000')).toBeTruthy();
  });

  it('labels values in euros or cents', () => {
    expect(moneyLabel(50)).toBe('50 c');
    expect(moneyLabel(200)).toBe('2 €');
    expect(moneyLabel(1000)).toBe('10 €');
  });
});

describe('squares', () => {
  it('colours the cells of the figure on squared paper', () => {
    render(
      <VisualView
        visual={squares(4, 3, [
          { col: 0, row: 0 },
          { col: 1, row: 0 },
        ])}
        size={80}
      />,
    );
    expect(screen.getByTestId('squares')).toBeTruthy();
    expect(screen.getAllByTestId('square')).toHaveLength(2);
  });

  it('outlines only the sides on the border of the figure', () => {
    expect(outline([{ col: 0, row: 0 }])).toHaveLength(4);
    expect(
      outline([
        { col: 0, row: 0 },
        { col: 1, row: 0 },
        { col: 1, row: 1 },
      ]),
    ).toHaveLength(8);
  });
});
