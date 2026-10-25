import { fireEvent, render, screen } from '@testing-library/react';
import { Star } from 'phosphor-react-native';
import { Text } from 'react-native';
import { describe, expect, it, vi } from 'vitest';

import { Button, type ButtonVariant } from './Button';
import { IconButton } from './IconButton';
import { Screen } from './Screen';
import { ScreenHeader } from './ScreenHeader';
import { StarRating } from './StarRating';

describe('Button', () => {
  it('calls onPress', () => {
    const onPress = vi.fn();
    render(<Button label="Jouer" onPress={onPress} />);
    fireEvent.click(screen.getByRole('button', { name: 'Jouer' }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it.each<ButtonVariant>(['primary', 'success', 'warning', 'danger', 'neutral'])(
    'renders the %s variant with an icon',
    (variant) => {
      render(<Button label="Go" icon={Star} variant={variant} accessibilityLabel="Lancer" onPress={vi.fn()} />);
      expect(screen.getByRole('button', { name: 'Lancer' }).querySelector('svg')).toBeTruthy();
      expect(screen.getByText('Go')).toBeTruthy();
    },
  );

  it('ignores presses when disabled', () => {
    const onPress = vi.fn();
    render(<Button label="Jouer" disabled onPress={onPress} />);
    fireEvent.click(screen.getByRole('button', { name: 'Jouer' }));
    expect(onPress).not.toHaveBeenCalled();
  });
});

describe('IconButton', () => {
  it('is labelled and pressable', () => {
    const onPress = vi.fn();
    render(<IconButton icon={Star} label="Étoile" onPress={onPress} />);
    fireEvent.click(screen.getByRole('button', { name: 'Étoile' }));
    expect(onPress).toHaveBeenCalled();
  });

  it('ignores presses when disabled', () => {
    const onPress = vi.fn();
    render(<IconButton icon={Star} label="Étoile" disabled onPress={onPress} />);
    fireEvent.click(screen.getByRole('button', { name: 'Étoile' }));
    expect(onPress).not.toHaveBeenCalled();
  });
});

describe('StarRating', () => {
  it('describes and draws the earned stars', () => {
    render(<StarRating stars={2} />);
    expect(screen.getByLabelText('2 étoiles sur 3')).toBeTruthy();
    expect(screen.getAllByTestId('star-earned')).toHaveLength(2);
    expect(screen.getAllByTestId('star-empty')).toHaveLength(1);
  });

  it('hands the earned stars out one after the other', () => {
    render(<StarRating stars={2} animated />);
    expect(screen.getAllByTestId('star-earned')).toHaveLength(2);
    expect(screen.getAllByTestId('star-empty')).toHaveLength(1);
  });

  it('uses singular for one star', () => {
    render(<StarRating stars={1} />);
    expect(screen.getByLabelText('1 étoile sur 3')).toBeTruthy();
  });

  it('clamps out of range values', () => {
    render(
      <>
        <StarRating stars={7} />
        <StarRating stars={-2} max={5} />
      </>,
    );
    expect(screen.getByLabelText('3 étoiles sur 3')).toBeTruthy();
    expect(screen.getByLabelText('0 étoile sur 5')).toBeTruthy();
  });
});

describe('ScreenHeader', () => {
  it('shows a back button when onBack is provided', () => {
    const onBack = vi.fn();
    render(<ScreenHeader title="Titre" onBack={onBack} right={<Text>R</Text>} />);
    fireEvent.click(screen.getByRole('button', { name: 'Retour' }));
    expect(onBack).toHaveBeenCalled();
    expect(screen.getByText('R')).toBeTruthy();
  });

  it('hides the back button otherwise', () => {
    render(<ScreenHeader title="Titre" />);
    expect(screen.queryByRole('button', { name: 'Retour' })).toBeNull();
    expect(screen.getByText('Titre')).toBeTruthy();
  });
});

describe('Screen', () => {
  it('fits its content without scrolling by default', () => {
    render(
      <Screen>
        <Text>Contenu</Text>
      </Screen>,
    );
    expect(screen.getByText('Contenu')).toBeTruthy();
    expect(screen.queryByTestId('screen-scroll')).toBeNull();
  });

  it('scrolls when it lists categories or games', () => {
    render(
      <Screen scrollable>
        <Text>Liste</Text>
      </Screen>,
    );
    expect(screen.getByTestId('screen-scroll')).toBeTruthy();
    expect(screen.getByText('Liste')).toBeTruthy();
  });
});
