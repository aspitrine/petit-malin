import { at } from '@/shared/lib/collections';
import { board, network, type Board, type Comparator, type ProgramLine, type Visual } from '@/shared/visual/visual';

import type { DemonstrationFrame, Position } from '../types';

export const demoFrame = (caption: string, ...visuals: readonly Visual[]): DemonstrationFrame => ({ caption, visuals });

export interface RobotDecision {
  readonly caption: string;
  readonly line: number;
}

/** Read a condition, then move: the colour is checked BEFORE leaving the cell. */
export function robotDemonstration(
  grid: Board,
  trail: readonly Position[],
  lines: readonly ProgramLine[],
  decisions: readonly RobotDecision[],
  showProgram = true,
): DemonstrationFrame[] {
  const shown = (index: number, activeLine: number): Visual[] => [
    ...(showProgram ? [{ kind: 'program', lines, activeLine } satisfies Visual] : []),
    board({ ...grid, robot: at(trail, index), trail: trail.slice(0, index + 1) }),
  ];
  return [
    demoFrame('Le robot commence ici. On lit les instructions dans l’ordre.', ...shown(0, -1)),
    ...decisions.flatMap((decision, index) => [
      demoFrame(decision.caption, ...shown(index, decision.line)),
      demoFrame('Le robot avance d’une case.', ...shown(index + 1, decision.line)),
    ]),
    demoFrame('Voici la case d’arrivée : on a suivi toutes les instructions.', ...shown(trail.length - 1, -1)),
  ];
}

/** Preserve each token's identity so the child can follow an exchange along a comparator. */
export function networkDemonstration(
  inputs: readonly number[],
  comparators: readonly Comparator[],
): DemonstrationFrame[] {
  let tokens = inputs.map((value, id) => ({ id, value, wire: id }));
  const shown = (column: number, activeComparator: number): Visual => ({
    ...network(inputs, comparators),
    kind: 'network',
    inputs,
    comparators,
    playback: { column, activeComparator, tokens },
  });
  const frames = [demoFrame('Les nombres entrent à gauche. On avance barre par barre.', shown(0, -1))];
  for (const [index, comparator] of comparators.entries()) {
    const top = tokens.find((token) => token.wire === comparator.top);
    const bottom = tokens.find((token) => token.wire === comparator.bottom);
    if (!top || !bottom) continue;
    frames.push(
      demoFrame(`On compare ${top.value} et ${bottom.value}. Le plus petit va en haut.`, shown(index + 1, index)),
    );
    const swap = top.value > bottom.value;
    if (swap)
      tokens = tokens.map((token) => ({
        id: token.id,
        value: token.value,
        wire: token.id === top.id ? comparator.bottom : token.id === bottom.id ? comparator.top : token.wire,
      }));
    frames.push(
      demoFrame(
        swap
          ? `${bottom.value} monte et ${top.value} descend.`
          : 'Ils sont déjà dans le bon ordre : chacun garde son fil.',
        shown(index + 1, index),
      ),
    );
  }
  frames.push(
    demoFrame(
      `À la sortie, de haut en bas : ${[...tokens]
        .sort((a, b) => a.wire - b.wire)
        .map((token) => token.value)
        .join(' · ')}.`,
      shown(comparators.length + 1, -1),
    ),
  );
  return frames;
}
