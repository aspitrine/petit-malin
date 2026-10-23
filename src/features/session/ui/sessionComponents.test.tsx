import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import type { SessionStatus } from '../application/GameSessionService';
import { FeedbackBanner } from './FeedbackBanner';
import { RoundProgress } from './RoundProgress';

describe('RoundProgress', () => {
  it('draws one segment per round', () => {
    render(<RoundProgress played={2} total={5} color="#123456" />);
    expect(screen.getAllByTestId('round-dot-done')).toHaveLength(2);
    expect(screen.getAllByTestId('round-dot-todo')).toHaveLength(3);
  });

  it('uses the default colour', () => {
    render(<RoundProgress played={1} total={1} />);
    expect(screen.getAllByTestId('round-dot-done')).toHaveLength(1);
  });
});

describe('FeedbackBanner', () => {
  it.each<readonly [SessionStatus, string]>([
    ['correct', 'Bravo !'],
    ['retry', 'Presque ! Essaie encore.'],
    ['revealed', 'Regarde, voici la bonne réponse.'],
  ])('shows a message for %s', (status, text) => {
    render(<FeedbackBanner status={status} />);
    expect(screen.getByText(text)).toBeTruthy();
  });

  it('renders nothing while answering', () => {
    const { container } = render(<FeedbackBanner status="answering" />);
    expect(container.textContent).toBe('');
  });
});
