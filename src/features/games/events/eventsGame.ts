import type { ExerciseGenerator } from '@/features/catalog/domain/types';
import { buildOptions, textOption } from '@/features/exercises/domain/choice';
import { demoFrame } from '@/features/exercises/domain/code/demonstration';
import type { ChoiceExercise, ChoiceOption, Difficulty, DemonstrationFrame } from '@/features/exercises/domain/types';
import { pick, sample, shuffle, type RandomSource } from '@/shared/lib/random';
import {
  keyword,
  line,
  picture,
  pictureToken,
  program,
  word,
  type EventAction,
  type EventActor,
  type PictureId,
  type ProgramLine,
} from '@/shared/visual/visual';

const ANIMALS = new Map<PictureId, string>([
  ['cat', 'le chat'],
  ['dog', 'le chien'],
  ['frog', 'la grenouille'],
  ['hen', 'la poule'],
  ['cow', 'la vache'],
  ['rabbit', 'le lapin'],
  ['sheep', 'le mouton'],
  ['owl', 'le hibou'],
]);

const ACTIONS: readonly EventAction[] = ['saute', 'tourne', 'chante', 'danse', 'dort', 'court'];

/** "Quand on touche le chat : le chat saute", or, for a chain, "Quand le chat saute : le chien danse". */
interface Rule {
  readonly trigger: { readonly animal: PictureId; readonly action: EventAction | null };
  readonly animal: PictureId;
  readonly action: EventAction;
}

const ruleLines = (rule: Rule): ProgramLine[] => [
  rule.trigger.action === null
    ? line(0, keyword('quand on touche'), pictureToken(rule.trigger.animal))
    : line(0, keyword('quand'), pictureToken(rule.trigger.animal), word(rule.trigger.action)),
  line(1, pictureToken(rule.animal), word(rule.action)),
];

const nameOf = (animal: PictureId): string => ANIMALS.get(animal) ?? animal;
const pronounOf = (animal: PictureId): string => (nameOf(animal).startsWith('la ') ? 'elle' : 'il');

const animalOption = (animal: PictureId): ChoiceOption => ({
  id: animal,
  display: picture(animal),
  accessibilityLabel: nameOf(animal),
});

interface Puzzle {
  readonly trigger: PictureId;
  readonly rules: readonly Rule[];
  readonly instruction: string;
  readonly correct: ChoiceOption;
  readonly distractors: readonly ChoiceOption[];
}

/** Each touched animal does its own action. */
function touchRules(random: RandomSource, count: number): Rule[] {
  const animals = sample(random, [...ANIMALS.keys()], count);
  const actions = sample(random, ACTIONS, count);
  return animals.map((animal, index) => ({
    trigger: { animal, action: null },
    animal,
    action: actions[index] ?? 'saute',
  }));
}

function whatHappens(random: RandomSource, count: number): Puzzle {
  const rules = touchRules(random, count);
  const asked = pick(random, rules);
  return {
    rules,
    trigger: asked.animal,
    instruction: `On touche ${nameOf(asked.animal)}. Que fait-${pronounOf(asked.animal)} ?`,
    correct: textOption(asked.action),
    distractors: [...rules.filter((rule) => rule !== asked).map((rule) => rule.action), ...ACTIONS].map(textOption),
  };
}

function whoWasTouched(random: RandomSource): Puzzle {
  const rules = touchRules(random, 3);
  const asked = pick(random, rules);
  return {
    rules,
    trigger: asked.animal,
    instruction: `Un animal ${asked.action}. Lequel a-t-on touché ?`,
    correct: animalOption(asked.animal),
    distractors: rules.filter((rule) => rule !== asked).map((rule) => animalOption(rule.animal)),
  };
}

/** A touch starts an action that is itself an event for another animal. */
function chain(random: RandomSource, length: number): Puzzle {
  const animals = sample(random, [...ANIMALS.keys()], length + 1);
  const actions = sample(random, ACTIONS, length + 1);
  const first = animals[0] ?? 'cat';
  const rules: Rule[] = animals.map((animal, index) => ({
    trigger:
      index === 0
        ? { animal: first, action: null }
        : { animal: animals[index - 1] ?? first, action: actions[index - 1] ?? 'saute' },
    animal,
    action: actions[index] ?? 'danse',
  }));
  // The decoy: touching the last animal would make it do something else.
  const lastAnimal = animals[length] ?? first;
  const decoy = ACTIONS.find((action) => !actions.includes(action)) ?? 'dort';
  const shown = [...rules, { trigger: { animal: lastAnimal, action: null }, animal: lastAnimal, action: decoy }];
  const end = rules[rules.length - 1];
  return {
    rules: shuffle(random, shown),
    trigger: first,
    instruction: `On touche ${nameOf(first)}. Que fait ${nameOf(lastAnimal)} ?`,
    correct: textOption(end?.action ?? 'danse'),
    distractors: [decoy, ...actions.slice(0, -1)].map(textOption),
  };
}

const LEVELS: Record<Difficulty, (random: RandomSource) => Puzzle> = {
  1: (random) => whatHappens(random, 2),
  2: (random) => whatHappens(random, 3),
  3: whoWasTouched,
  4: (random) => chain(random, 1),
  5: (random) => chain(random, 2),
};

function eventFrames(puzzle: Puzzle): DemonstrationFrame[] {
  const lines = puzzle.rules.flatMap(ruleLines);
  const animals = [...new Set(puzzle.rules.flatMap((rule) => [rule.trigger.animal, rule.animal]))];
  const idle = animals.map((animal): EventActor => ({ picture: animal, action: 'idle', active: false }));
  const capture = (caption: string, activeLine: number, actors: readonly EventActor[]) =>
    demoFrame(caption, { kind: 'program', lines, activeLine }, { kind: 'actors', actors });
  const frames = [
    capture('Les animaux attendent un événement.', -1, idle),
    capture(
      `On touche ${nameOf(puzzle.trigger)}.`,
      -1,
      idle.map((actor) => ({ ...actor, active: actor.picture === puzzle.trigger })),
    ),
  ];
  let trigger: { animal: PictureId; action: EventAction | null } = { animal: puzzle.trigger, action: null };
  for (let count = 0; count < puzzle.rules.length; count++) {
    const rule = puzzle.rules.find(
      (candidate) => candidate.trigger.animal === trigger.animal && candidate.trigger.action === trigger.action,
    );
    if (!rule) break;
    const actors = idle.map((actor): EventActor => ({
      picture: actor.picture,
      action: actor.picture === rule.animal ? rule.action : 'idle',
      active: actor.picture === rule.animal,
    }));
    frames.push(capture(`${nameOf(rule.animal)} ${rule.action}.`, puzzle.rules.indexOf(rule) * 2 + 1, actors));
    trigger = { animal: rule.animal, action: rule.action };
  }
  frames.push(capture('La chaîne des réactions est terminée.', -1, idle));
  return frames;
}

/** ScratchJr's events: a script waits for something to happen, then runs. */
export const eventsGenerator: ExerciseGenerator<ChoiceExercise> = {
  generate(difficulty: Difficulty, random: RandomSource): ChoiceExercise {
    const puzzle = LEVELS[difficulty](random);
    return {
      kind: 'choice',
      instruction: puzzle.instruction,
      prompt: [program(puzzle.rules.flatMap(ruleLines))],
      options: buildOptions(random, puzzle.correct, puzzle.distractors, 3),
      correctOptionId: puzzle.correct.id,
      correction: eventFrames(puzzle),
      subject: JSON.stringify(puzzle.rules),
    };
  },
};
