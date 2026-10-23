import { createContext, useContext } from 'react';

export const ScreenScaleContext = createContext(1);

export const useScreenScale = () => useContext(ScreenScaleContext);

interface Viewport {
  readonly width: number;
  readonly height: number;
}

const contentWidth = (viewport: Viewport): number => Math.max(368, Math.min(960, viewport.width));

/** Scrolling lists: only the width is fitted, the height is free. */
export function fitWidth(viewport: Viewport) {
  const width = contentWidth(viewport);
  return { width, scale: viewport.width > 0 ? Math.min(1, viewport.width / width) : 1 };
}

/** Keep fixed-size boards inside the page, including on narrow phones. */
export function fitScreen(viewport: Viewport, contentHeight: number) {
  const width = contentWidth(viewport);
  const scale =
    viewport.width > 0 && viewport.height > 0 && contentHeight > 0
      ? Math.min(1, viewport.width / width, viewport.height / contentHeight)
      : 1;
  return { width, scale };
}
