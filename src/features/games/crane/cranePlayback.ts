import { demoFrame } from '@/features/exercises/domain/code/demonstration';
import type { DemonstrationFrame } from '@/features/exercises/domain/types';
import type { ProgramLine, Tint } from '@/shared/visual/visual';

import type { CraneCommand, Yard } from './craneGame';

interface Crate {
  readonly id: number;
  readonly tint: Tint;
  column: number;
  height: number;
}
interface Step {
  readonly command: Exclude<CraneCommand, { readonly op: 'repeat' }>;
  readonly line: number;
}
function unroll(commands: readonly CraneCommand[], firstLine = 0): { steps: Step[]; nextLine: number } {
  let nextLine = firstLine;
  const steps: Step[] = [];
  for (const command of commands) {
    const line = nextLine++;
    if (command.op === 'repeat') {
      const body = unroll(command.body, nextLine);
      nextLine = body.nextLine;
      for (let count = 0; count < command.times; count++) steps.push(...body.steps);
    } else steps.push({ command, line });
  }
  return { steps, nextLine };
}

/** One interpreter supplies both the answer and the physical pickup/carry/drop sequence. */
export function executeCrane(
  yard: Yard,
  commands: readonly CraneCommand[],
  lines: readonly ProgramLine[],
): { yard: Yard; frames: DemonstrationFrame[] } | null {
  let serial = 0;
  const columns = yard.stacks.map((column, columnIndex) =>
    column.map((tint, level): Crate => ({ id: serial++, tint, column: columnIndex, height: level + 1 })),
  );
  let crane = yard.crane;
  let hookHeight = 5;
  let held: Crate | null = null;
  const frames: DemonstrationFrame[] = [];
  const capture = (caption: string, activeLine: number) => {
    const crates = [...columns.flat(), ...(held ? [held] : [])].map((crate) => ({
      id: crate.id,
      tint: crate.tint,
      column: crate.column,
      height: crate.height,
    }));
    frames.push(
      demoFrame(
        caption,
        { kind: 'program', lines, activeLine },
        {
          kind: 'stacks',
          stacks: columns.map((column) => column.map((crate) => crate.tint)),
          crane,
          playback: { crates, held: held?.id ?? null, hookHeight },
        },
      ),
    );
  };
  capture('La grue commence au-dessus de cette pile. On suit le programme.', -1);
  for (const { command, line } of unroll(commands).steps) {
    const column = columns[crane];
    switch (command.op) {
      case 'take': {
        if (held || !column || column.length === 0) return null;
        hookHeight = column.length;
        capture('Le crochet descend vers la caisse du dessus.', line);
        held = column.pop() ?? null;
        if (!held) return null;
        held.height = 5;
        hookHeight = 5;
        capture('La grue saisit la caisse et la soulève.', line);
        break;
      }
      case 'move':
        crane += command.side === 'right' ? 1 : -1;
        if (crane < 0 || crane >= columns.length) return null;
        if (held) held.column = crane;
        capture(command.side === 'right' ? 'La grue se déplace à droite.' : 'La grue se déplace à gauche.', line);
        break;
      case 'drop':
        if (!held || !column || column.length >= 4) return null;
        hookHeight = column.length + 1;
        held.height = hookHeight;
        capture('Le crochet descend avec la caisse vers la nouvelle pile.', line);
        column.push(held);
        held = null;
        hookHeight = 5;
        capture('La caisse est posée. Le crochet remonte sans elle.', line);
        break;
    }
  }
  if (held) return null;
  capture('Le programme est terminé : voici les piles obtenues.', -1);
  return { yard: { stacks: columns.map((column) => column.map((crate) => crate.tint)), crane }, frames };
}
