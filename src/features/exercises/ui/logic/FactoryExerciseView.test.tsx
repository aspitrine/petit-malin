import { render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { factoryExercise } from '@/test/logicExercises';
import { disabled, press, tick } from '@/test/logicUi';

import { FactoryExerciseView } from './FactoryExerciseView';

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

const parcelsIn = (testId: string) => within(screen.getByTestId(testId)).queryAllByRole('img').length;

function configure() {
  press('Machine 1 : Pas rouges');
  press('Machine 2');
  press('Machine 2 : Ronds');
}

describe('FactoryExerciseView', () => {
  it('needs a rule for every machine, then sorts each parcel into a bin', () => {
    const answer = vi.fn();
    render(<FactoryExerciseView exercise={factoryExercise} status="answering" onAnswer={answer} />);
    expect(screen.getByText('?')).toBeTruthy();
    expect(screen.getAllByTestId('rule-negated').length).toBeGreaterThan(0);
    expect(disabled('Tester')).toBe(true);
    configure();
    press('Tester');
    expect(disabled('Machine 1')).toBe(true);
    expect(parcelsIn('factory-queue')).toBe(1);
    expect(parcelsIn('factory-conveyor')).toBe(1);
    tick();
    expect(screen.getByTestId('rail-no')).toBeTruthy();
    expect(screen.getByText('Bien rangé !')).toBeTruthy();
    // While the first parcel drops into its bin, the second one is already in the machine.
    expect(parcelsIn('factory-conveyor')).toBe(2);
    // The second parcel follows right behind the first one.
    tick();
    expect(screen.getByTestId('rail-yes')).toBeTruthy();
    expect(parcelsIn('factory-deliveries-no')).toBe(1);
    tick(3);
    expect(answer).not.toHaveBeenCalled();
    tick();
    expect(answer).toHaveBeenCalledExactlyOnceWith({
      kind: 'factory',
      rules: ['red', 'circle'],
      leftOnMatch: [false, true],
    });
    expect(parcelsIn('factory-deliveries-yes')).toBe(1);
    expect(parcelsIn('factory-deliveries-no')).toBe(1);
  });
  it('shows a misrouted parcel, then lets the child try again', () => {
    const answer = vi.fn();
    render(<FactoryExerciseView exercise={factoryExercise} status="retry" onAnswer={answer} />);
    press('Machine 1 : Pas carrés');
    press('Machine 2');
    press('Machine 2 : Carrés');
    press('Machine 1');
    press('Tester');
    tick();
    expect(screen.getByText('Oups, pas dans la bonne caisse.')).toBeTruthy();
    tick(5);
    expect(answer).toHaveBeenCalledExactlyOnceWith({
      kind: 'factory',
      rules: ['square', 'square'],
      leftOnMatch: [false, true],
    });
    expect(screen.getByRole('button', { name: 'Machine 2' }).getAttribute('aria-pressed')).toBe('true');
    press('Machine 1');
    configure();
    press('Machine 1');
    press('Tester');
    expect(disabled('Machine 1 : Pas rouges')).toBe(true);
    tick(6);
    expect(answer).toHaveBeenCalledTimes(2);
  });
  it('reveals the rules and replays them without answering', () => {
    const answer = vi.fn();
    render(<FactoryExerciseView exercise={factoryExercise} status="revealed" onAnswer={answer} />);
    expect(screen.getByRole('button', { name: 'Machine 1 : Pas rouges' }).getAttribute('aria-pressed')).toBe('true');
    expect(disabled('Machine 1 : Pas carrés')).toBe(true);
    press('Voir la solution');
    tick(9);
    expect(answer).not.toHaveBeenCalled();
  });
  it('has no machine tabs when there is a single rule', () => {
    render(
      <FactoryExerciseView
        exercise={{ ...factoryExercise, rules: ['circle'], leftOnMatch: [true] }}
        status="answering"
        onAnswer={vi.fn()}
      />,
    );
    expect(screen.queryByRole('button', { name: 'Machine 1' })).toBeNull();
    expect(screen.queryByTestId('rule-negated')).toBeNull();
  });
});
