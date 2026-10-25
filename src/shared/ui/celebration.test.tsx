import { act, render, screen } from '@testing-library/react';
import { AccessibilityInfo, Text } from 'react-native';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { Confetti, confettiPieces, PopIn } from './celebration';

const settle = () =>
  act(async () => {
    await Promise.resolve();
  });

afterEach(() => {
  vi.restoreAllMocks();
});

describe('confettiPieces', () => {
  it('throws every piece upwards, in a fan, with varied colours', () => {
    const pieces = confettiPieces(10, 100);
    expect(pieces).toHaveLength(10);
    expect(pieces.every((piece) => piece.dy < 0)).toBe(true);
    expect(pieces.some((piece) => piece.dx < 0) && pieces.some((piece) => piece.dx > 0)).toBe(true);
    expect(new Set(pieces.map((piece) => piece.color)).size).toBeGreaterThan(3);
    expect(confettiPieces(1, 100)).toHaveLength(1);
  });
});

describe('Confetti', () => {
  it('bursts, then hides when motion is reduced', async () => {
    const { unmount } = render(<Confetti count={6} />);
    expect(screen.getByTestId('confetti')).toBeTruthy();
    unmount();
    vi.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(true);
    render(<Confetti />);
    await settle();
    expect(screen.queryByTestId('confetti')).toBeNull();
  });
});

describe('PopIn', () => {
  it('shows its content, animated or not', async () => {
    const { unmount } = render(
      <PopIn delay={100}>
        <Text>coucou</Text>
      </PopIn>,
    );
    expect(screen.getByText('coucou')).toBeTruthy();
    unmount();
    vi.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(true);
    render(
      <PopIn>
        <Text>salut</Text>
      </PopIn>,
    );
    await settle();
    expect(screen.getByText('salut')).toBeTruthy();
  });
});
