import { BLANK } from '@/shared/lib/text';
import { picture, type Visual } from '@/shared/visual/visual';

import { demoFrame } from './code/demonstration';
import type { ChoiceExercise, DemonstrationFrame, Exercise } from './types';

/** Add a worked visual correction to an independent example, using only its actual data. */
export function animateExample(exercise: Exercise): Exercise {
  if (exercise.kind !== 'choice' || exercise.demonstration !== undefined) return exercise;
  if (exercise.correction !== undefined) return { ...exercise, demonstration: exercise.correction };
  const frames = choiceFrames(exercise);
  return frames.length > 0 ? { ...exercise, demonstration: frames } : exercise;
}

function progressive(length: number, build: (count: number) => DemonstrationFrame): DemonstrationFrame[] {
  const stride = Math.max(1, Math.ceil(length / 8));
  const counts = Array.from({ length: Math.ceil(length / stride) }, (_, index) =>
    Math.min(length, (index + 1) * stride),
  );
  return counts.map(build);
}

function choiceFrames(exercise: ChoiceExercise): DemonstrationFrame[] {
  const answer = exercise.options.find((option) => option.id === exercise.correctOptionId);
  if (!answer) return [];
  const display = answer.display;
  const drawing =
    display.kind === 'turtle' || display.kind === 'squares' || display.kind === 'binary'
      ? display
      : exercise.prompt.find(
          (visual) =>
            visual.kind === 'fraction' ||
            visual.kind === 'groups' ||
            visual.kind === 'numberLine' ||
            visual.kind === 'binary' ||
            (visual.kind === 'picture' && (visual.count ?? 1) > 1),
        );
  const initial = demoFrame('On regarde cet exercice, puis on suit la correction.', ...exercise.prompt);
  const result = demoFrame(`La réponse de cet exemple est « ${answer.accessibilityLabel} ».`, ...exercise.prompt);
  if (drawing) {
    const shown = (visual: Visual): Visual[] =>
      exercise.prompt.includes(drawing)
        ? exercise.prompt.map((item) => (item === drawing ? visual : item))
        : [...exercise.prompt, visual];
    switch (drawing.kind) {
      case 'picture':
        return [
          initial,
          ...progressive(drawing.count ?? 1, (count) =>
            demoFrame(`On compte ${count} objet${count > 1 ? 's' : ''}.`, ...shown(picture(drawing.picture, count))),
          ),
          result,
        ];
      case 'groups':
        return [
          initial,
          ...progressive(drawing.groups, (count) =>
            demoFrame(
              `${count} groupe${count > 1 ? 's' : ''} de ${drawing.perGroup} : ${count * drawing.perGroup} objets en tout.`,
              ...shown({ ...drawing, groups: count }),
            ),
          ),
          result,
        ];
      case 'fraction':
        return [
          initial,
          ...progressive(drawing.shaded, (count) =>
            demoFrame(
              `${count} part${count > 1 ? 's' : ''} colorée${count > 1 ? 's' : ''} sur ${drawing.parts} parts égales.`,
              ...shown({ ...drawing, shaded: count }),
            ),
          ),
          result,
        ];
      case 'numberLine': {
        const steps = Math.round((drawing.marked - drawing.min) / drawing.step);
        return [
          initial,
          ...progressive(steps, (count) =>
            demoFrame(
              `Chaque intervalle vaut ${drawing.step}. Après ${count} saut${count > 1 ? 's' : ''} : ${drawing.min + count * drawing.step}.`,
              ...shown({ ...drawing, marked: drawing.min + count * drawing.step }),
            ),
          ),
          result,
        ];
      }
      case 'turtle':
        return [
          initial,
          ...progressive(drawing.points.length, (count) =>
            demoFrame(
              'La tortue trace le segment suivant du programme.',
              ...shown({ ...drawing, points: drawing.points.slice(0, count) }),
            ),
          ),
          result,
        ];
      case 'squares':
        return [
          initial,
          ...progressive(drawing.cells.length, (count) =>
            demoFrame(
              'On colorie les cases indiquées, une étape après l’autre.',
              ...shown({ ...drawing, cells: drawing.cells.slice(0, count) }),
            ),
          ),
          result,
        ];
      case 'binary':
        return [
          initial,
          ...progressive(drawing.bits.length, (count) =>
            demoFrame(
              'On lit les cartes de gauche à droite : visible = 1, cachée = 0.',
              ...shown({ ...drawing, bits: drawing.bits.map((bit, index) => index < count && bit) }),
            ),
          ),
          result,
        ];
      case 'text':
      case 'scene':
      case 'shape':
      case 'symbol':
      case 'graphemes':
      case 'clock':
      case 'baseTen':
      case 'money':
      case 'drawing':
      case 'angle':
      case 'solid':
      case 'coordinates':
      case 'board':
      case 'program':
      case 'graph':
      case 'network':
      case 'stacks':
      case 'actors':
      case 'variables':
        break;
    }
  }
  if (display.kind === 'text' && exercise.caption?.includes(BLANK) === true)
    return [
      { ...initial, sentence: exercise.caption },
      {
        ...demoFrame(`On complète avec « ${display.text} ».`, ...exercise.prompt),
        sentence: exercise.caption.replace(BLANK, display.text),
      },
      { ...result, sentence: exercise.caption.replace(BLANK, display.text) },
    ];
  return [
    initial,
    demoFrame('On applique la règle, puis on choisit la réponse indiquée en vert.', ...exercise.prompt),
    result,
  ];
}
