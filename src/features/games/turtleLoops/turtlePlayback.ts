import { demoFrame } from '@/features/exercises/domain/code/demonstration';
import type { DemonstrationFrame } from '@/features/exercises/domain/types';
import { at } from '@/shared/lib/collections';
import type { Heading, ProgramLine, Square, TurtleCanvas } from '@/shared/visual/visual';

import type { TurtleCommand } from './turtleLoopsGame';

const DIRECTIONS: readonly { readonly delta: Square; readonly name: Heading }[] = [
  { delta: { col: 1, row: 0 }, name: 'right' },
  { delta: { col: 0, row: 1 }, name: 'down' },
  { delta: { col: -1, row: 0 }, name: 'left' },
  { delta: { col: 0, row: -1 }, name: 'up' },
];

/** Unit steps and turns, with a fixed full-path canvas throughout the execution. */
export function turtleFrames(
  commands: readonly TurtleCommand[],
  lines: readonly ProgramLine[],
  canvas?: TurtleCanvas,
): DemonstrationFrame[] {
  const points: Square[] = [{ col: 0, row: 0 }];
  let heading = 0;
  const steps = [
    {
      point: 0,
      heading: at(DIRECTIONS, heading).name,
      line: -1,
      caption: 'La tortue commence au point vert, tournée vers la droite.',
    },
  ];
  const run = (list: readonly TurtleCommand[], firstLine: number): number => {
    let nextLine = firstLine;
    for (const command of list) {
      const line = nextLine++;
      switch (command.op) {
        case 'forward':
          for (let count = 0; count < command.steps; count++) {
            const from = at(points, points.length - 1);
            const direction = at(DIRECTIONS, heading);
            points.push({ col: from.col + direction.delta.col, row: from.row + direction.delta.row });
            steps.push({
              point: points.length - 1,
              heading: direction.name,
              line,
              caption: `La tortue avance : pas ${count + 1} sur ${command.steps}.`,
            });
          }
          break;
        case 'turn':
          heading = (heading + (command.side === 'right' ? 1 : 3)) % 4;
          steps.push({
            point: points.length - 1,
            heading: at(DIRECTIONS, heading).name,
            line,
            caption: command.side === 'right' ? 'La tortue tourne à droite.' : 'La tortue tourne à gauche.',
          });
          break;
        case 'repeat':
          for (let count = 0; count < command.times; count++) nextLine = run(command.body, line + 1);
          break;
      }
    }
    return nextLine;
  };
  run(commands, 0);
  const final = at(steps, steps.length - 1);
  steps.push({ ...final, line: -1, caption: 'La tortue a terminé. Le trait montre tout le chemin parcouru.' });
  return steps.map((state) =>
    demoFrame(
      state.caption,
      { kind: 'program', lines, activeLine: state.line },
      {
        kind: 'turtle',
        points,
        ...(canvas === undefined ? {} : { canvas }),
        playback: { point: state.point, heading: state.heading },
      },
    ),
  );
}
