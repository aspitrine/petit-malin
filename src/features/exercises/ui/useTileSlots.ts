import { useState } from 'react';

import { useDropZones, type DragHandlers, type DropZones } from './DraggableItem';

/** Slot contents: the index of the tile it holds, or `null` when empty. */
export type Slots = readonly (number | null)[];

export const emptySlots = (length: number): Slots => Array.from({ length }, () => null);

/**
 * Moves `tile` into slot `target` (`null`: back to the tray). Two placed tiles swap places;
 * a tile coming from the tray sends the slot's previous tile back to the tray.
 */
export function dropInto(slots: Slots, tile: number, target: number | null): Slots {
  const from = slots.indexOf(tile);
  const previous = target === null ? null : (slots[target] ?? null);
  return slots.map((held, index) => {
    if (index === target) return tile;
    if (index === from) return previous;
    return held;
  });
}

/** A tapped tile goes into the first empty slot; nothing happens when every slot is full. */
export function placeTile(slots: Slots, tile: number): Slots {
  const target = slots.indexOf(null);
  return target === -1 ? slots : dropInto(slots, tile, target);
}

export interface TileSlots {
  readonly slots: Slots;
  /** Slot under the dragged tile. */
  readonly hovered: number | null;
  readonly zones: DropZones<number>;
  readonly handlers: (tile: number) => DragHandlers;
}

/** Tiles dragged (or tapped) into a row of slots, as in the spelling and ordering games. */
export function useTileSlots(length: number): TileSlots {
  const [slots, setSlots] = useState<Slots>(() => emptySlots(length));
  const [hovered, setHovered] = useState<number | null>(null);
  const zones = useDropZones<number>();
  const handlers = (tile: number): DragHandlers => {
    const placed = slots.includes(tile);
    return {
      onStart: zones.measureAll,
      onMove: (point) => setHovered(zones.zoneAt(point)),
      onDrop: (point) => {
        setHovered(null);
        const target = zones.zoneAt(point);
        // Dropped away from the slots: a placed tile goes back to the tray, a free one stays there.
        if (target !== null || placed) setSlots((current) => dropInto(current, tile, target));
      },
      onTap: () => setSlots((current) => (placed ? dropInto(current, tile, null) : placeTile(current, tile))),
    };
  };
  return { slots, hovered, zones, handlers };
}
