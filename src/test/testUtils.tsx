import { render } from '@testing-library/react';
import type { ReactElement } from 'react';
import { vi } from 'vitest';

import type { AppDependencies } from '@/core/AppDependencies';
import { createAppDependencies } from '@/core/createAppDependencies';
import { DependenciesProvider } from '@/core/DependenciesContext';
import type { GameDefinition } from '@/features/catalog/domain/types';
import type { ChoiceExercise } from '@/features/exercises/domain/types';
import type { ProgressRepository } from '@/features/progress/application/ProgressRepository';
import { InMemoryProgressRepository } from '@/features/progress/infrastructure/InMemoryProgressRepository';
import { createSeededRandom } from '@/shared/lib/random';
import { picture, text } from '@/shared/visual/visual';

export function choiceExercise(overrides: Partial<ChoiceExercise> = {}): ChoiceExercise {
  return {
    kind: 'choice',
    instruction: 'Choisis A',
    prompt: [picture('cat')],
    options: [
      { id: 'a', display: text('A'), accessibilityLabel: 'réponse A' },
      { id: 'b', display: text('B'), accessibilityLabel: 'réponse B' },
    ],
    correctOptionId: 'a',
    ...overrides,
  };
}

/** Deterministic game: round n asks "Question n", answer is always "a". */
export function createTestGame(overrides: Partial<GameDefinition> = {}): GameDefinition {
  let counter = 0;
  return {
    minAge: 7,
    id: 'test-game',
    title: 'Jeu test',
    description: 'Un jeu pour les tests',
    cover: picture('robot'),
    category: 'logic',
    generator: { generate: () => choiceExercise({ instruction: `Question ${++counter}` }) },
    ...overrides,
  };
}

export function createSpeechSpy() {
  return { speak: vi.fn<(text: string) => void>(), stop: vi.fn<() => void>() };
}

interface TestDependencyOptions {
  readonly games?: readonly GameDefinition[];
  readonly repository?: ProgressRepository;
  readonly roundsPerSession?: number;
}

export function createTestDependencies(options: TestDependencyOptions = {}) {
  const speech = createSpeechSpy();
  const repository = options.repository ?? new InMemoryProgressRepository();
  const dependencies: AppDependencies = createAppDependencies({
    games: options.games ?? [createTestGame()],
    random: createSeededRandom(42),
    repository,
    speech,
    roundsPerSession: options.roundsPerSession ?? 2,
  });
  return { dependencies, speech, repository };
}

export function renderWithDependencies(ui: ReactElement, dependencies: AppDependencies) {
  return render(<DependenciesProvider value={dependencies}>{ui}</DependenciesProvider>);
}
