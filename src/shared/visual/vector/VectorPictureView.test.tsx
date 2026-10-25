import { render, screen } from '@testing-library/react';
import { Animated } from 'react-native';
import { describe, expect, it, vi } from 'vitest';

import { VECTOR_PICTURES } from '.';
import { PictureView } from '../PictureView';
import { PICTURES } from '../visual';
import { PictureGallery } from './PictureGallery';
import { motionStyle, type Motion } from './VectorPictureView';

const pivot = { x: 50, y: 50 };

describe('VectorPictureView', () => {
  it('draws only known pictures', () => {
    expect(Object.keys(VECTOR_PICTURES).every((id) => PICTURES.some((picture) => picture === id))).toBe(true);
  });

  it('draws every picture', () => {
    expect(PICTURES.filter((picture) => VECTOR_PICTURES[picture] === undefined)).toEqual([]);
  });

  it.each(Object.keys(VECTOR_PICTURES))('draws %s in colour and as a shadow', (id) => {
    const known = PICTURES.find((picture) => picture === id) ?? 'cat';
    // React warnings (duplicate keys…) mean a drawing is wrong.
    const warnings = vi.spyOn(console, 'error');
    render(<PictureView picture={known} size={80} />);
    render(<PictureView picture={known} size={80} silhouette />);
    expect(warnings).not.toHaveBeenCalled();
    warnings.mockRestore();
    expect(screen.getByTestId(`picture-${known}`).querySelectorAll('svg').length).toBeGreaterThan(0);
    const fills = [...screen.getByTestId(`silhouette-${known}`).querySelectorAll('[fill]')].map((node) =>
      node.getAttribute('fill'),
    );
    expect(fills.filter((fill) => fill !== 'none' && fill !== '#2E2A45')).toEqual([]);
  });

  it.each<Motion>([
    { kind: 'swing', pivot, degrees: 10, ms: 1000 },
    { kind: 'blink', pivot, ms: 1000 },
    { kind: 'spin', pivot, ms: 1000 },
    { kind: 'pulse', pivot, amount: 0.1, ms: 1000 },
    { kind: 'hop', height: 5, ms: 1000 },
    { kind: 'flap', pivot, amount: 0.4, ms: 1000 },
  ])('rests at the start of the $kind loop', (motion) => {
    const style = motionStyle(motion, new Animated.Value(0), 100);
    expect(style.transform).toHaveLength(1);
  });

  it('compares the rendered and the drawn pictures in a gallery', () => {
    render(<PictureGallery />);
    expect(screen.getAllByTestId('picture-cat')).toHaveLength(2);
    expect(screen.getByTestId('silhouette-cat')).toBeTruthy();
  });
});
