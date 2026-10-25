import { act, fireEvent, screen } from '@testing-library/react';
import { vi } from 'vitest';

/** jsdom has no layout: give an element the box react-native-web will measure. */
export function layOut(element: HTMLElement, left: number, top: number, size: number) {
  element.getBoundingClientRect = () => DOMRect.fromRect({ x: left, y: top, width: size, height: size });
}

/** Mouse drag through react-native-web's responder system; measurements resolve on the next tick. */
export function drag(testID: string, dx: number, dy: number) {
  const at = (x: number, y: number) => ({ clientX: x, clientY: y, pageX: x, pageY: y });
  fireEvent.mouseDown(screen.getByTestId(testID), { ...at(100, 100), buttons: 1 });
  act(() => {
    vi.advanceTimersByTime(1);
  });
  fireEvent.mouseMove(document, { ...at(100 + dx, 100 + dy), buttons: 1 });
  fireEvent.mouseUp(document, at(100 + dx, 100 + dy));
}

/** The draggable wrapper of a pressable found by test id: the element react-native-web measures. */
export const hostOf = (testID: string): HTMLElement => screen.getByTestId(testID).parentElement ?? document.body;
