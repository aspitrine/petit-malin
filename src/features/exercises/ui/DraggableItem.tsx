import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  Animated,
  Easing,
  PanResponder,
  Pressable,
  StyleSheet,
  View,
  type HostInstance,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { NATIVE_DRIVER, quad, useReducedMotion } from '@/shared/ui/motion';
import { useScreenScale } from '@/shared/ui/screenLayout';
import { colors, radius } from '@/shared/ui/theme';

export interface Point {
  readonly x: number;
  readonly y: number;
}

export interface Rect {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

/** Below this distance (in pixels) a touch is a tap, not a drag. */
export const TAP_DISTANCE = 6;

export const contains = (rect: Rect, point: Point): boolean =>
  point.x >= rect.x && point.x <= rect.x + rect.width && point.y >= rect.y && point.y <= rect.y + rect.height;

/** Window rectangle of a view; react-native-web measures on the next tick, hence the callback. */
export function measure(view: HostInstance | null, done: (rect: Rect) => void): void {
  view?.measureInWindow((x, y, width, height) => done({ x, y, width, height }));
}

export interface DropZones<K> {
  /** Ref callback of the zone `key`. */
  readonly register: (key: K) => (view: HostInstance | null) => void;
  /** Measures every zone; call it when a drag starts (the layout may have changed since). */
  readonly measureAll: () => void;
  /** The zone under `point`, if any. */
  readonly zoneAt: (point: Point) => K | null;
}

function createDropZones<K>(): DropZones<K> {
  const views = new Map<K, HostInstance>();
  const rects = new Map<K, Rect>();
  return {
    register: (key) => (view) => {
      if (view === null) views.delete(key);
      else views.set(key, view);
    },
    measureAll: () => {
      rects.clear();
      for (const [key, view] of views) measure(view, (rect) => rects.set(key, rect));
    },
    zoneAt: (point) => [...rects].find(([, rect]) => contains(rect, point))?.[0] ?? null,
  };
}

/** Places where draggable items can be dropped, found by hit-testing their window rectangles. */
export function useDropZones<K>(): DropZones<K> {
  return useState(() => createDropZones<K>())[0];
}

export interface DragHandlers {
  /** The drag begins: a good time to measure the drop zones. */
  readonly onStart: () => void;
  /** The finger moved; `point` is in window coordinates. */
  readonly onMove: (point: Point) => void;
  /** The finger is lifted away from where it started. */
  readonly onDrop: (point: Point) => void;
  readonly onTap: () => void;
}

interface DragConfig extends DragHandlers {
  readonly disabled: boolean;
  readonly scale: number;
  readonly reduced: boolean;
}

function settle(value: Animated.ValueXY, reduced: boolean) {
  if (reduced) {
    value.setValue({ x: 0, y: 0 });
    return;
  }
  Animated.timing(value, {
    toValue: { x: 0, y: 0 },
    duration: 180,
    easing: Easing.out(quad),
    useNativeDriver: NATIVE_DRIVER,
  }).start();
}

/** On the web a `click` follows the end of every pointer gesture, already handled by the responder. */
export const GESTURE_CLICK_MS = 600;

/** One responder for the whole gesture; the latest props are read through `update`. */
function createDrag(initial: DragConfig, offset: Animated.ValueXY, setDragging: (value: boolean) => void) {
  let config = initial;
  let gestureEndedAt: number | null = null;
  const endGesture = () => {
    gestureEndedAt = Date.now();
  };
  let centre: Point = { x: 0, y: 0 };
  let host: HostInstance | null = null;
  const pointAt = (dx: number, dy: number): Point => ({ x: centre.x + dx, y: centre.y + dy });
  const responder = PanResponder.create({
    onStartShouldSetPanResponderCapture: () => !config.disabled,
    onStartShouldSetPanResponder: () => !config.disabled,
    onPanResponderGrant: () => {
      setDragging(true);
      measure(host, (rect) => {
        centre = { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
      });
      config.onStart();
    },
    onPanResponderMove: (_event, gesture) => {
      offset.setValue({ x: gesture.dx / config.scale, y: gesture.dy / config.scale });
      config.onMove(pointAt(gesture.dx, gesture.dy));
    },
    onPanResponderRelease: (_event, gesture) => {
      endGesture();
      setDragging(false);
      settle(offset, config.reduced);
      if (Math.hypot(gesture.dx, gesture.dy) < TAP_DISTANCE) config.onTap();
      else config.onDrop(pointAt(gesture.dx, gesture.dy));
    },
    onPanResponderTerminate: () => {
      endGesture();
      setDragging(false);
      settle(offset, config.reduced);
    },
  });
  return {
    responder,
    /** A press that does not come from a pointer gesture: keyboard, screen reader. */
    press() {
      const fromGesture = gestureEndedAt !== null && Date.now() - gestureEndedAt < GESTURE_CLICK_MS;
      gestureEndedAt = null;
      if (!fromGesture) config.onTap();
    },
    update(next: DragConfig) {
      config = next;
    },
    attach(view: HostInstance | null) {
      host = view;
    },
  };
}

/** Follows the finger and reports where it is dropped; a plain tap still works (and keeps it accessible). */
export function DraggableItem({
  label,
  testID,
  disabled,
  selected,
  children,
  onStart,
  onMove,
  onDrop,
  onTap,
  style,
}: DragHandlers & {
  readonly style?: StyleProp<ViewStyle>;
  readonly label: string;
  readonly testID: string;
  readonly disabled: boolean;
  readonly selected: boolean;
  readonly children: ReactNode;
}) {
  const scale = useScreenScale();
  const reduced = useReducedMotion();
  const [offset] = useState(() => new Animated.ValueXY({ x: 0, y: 0 }));
  const [dragging, setDragging] = useState(false);
  const config: DragConfig = { disabled, scale, reduced, onStart, onMove, onDrop, onTap };
  const [drag] = useState(() => createDrag(config, offset, setDragging));
  const host = useRef<HostInstance>(null);
  useEffect(() => {
    drag.update(config);
    drag.attach(host.current);
  });
  useEffect(() => () => offset.stopAnimation(), [offset]);
  return (
    <Animated.View
      ref={host}
      {...drag.responder.panHandlers}
      style={[
        styles.item,
        style,
        dragging && styles.dragging,
        { transform: [...offset.getTranslateTransform(), { scale: dragging ? 1.15 : 1 }] },
      ]}
    >
      <Pressable
        role="button"
        aria-label={label}
        aria-disabled={disabled}
        disabled={disabled}
        testID={testID}
        onPress={() => drag.press()}
        style={styles.press}
      >
        {children}
      </Pressable>
      {selected ? <View pointerEvents="none" style={styles.selected} /> : null}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  item: { zIndex: 1 },
  dragging: { zIndex: 50 },
  press: { touchAction: 'none', cursor: 'grab' },
  selected: {
    position: 'absolute',
    top: -4,
    left: -4,
    right: -4,
    bottom: -4,
    borderRadius: radius.md,
    borderWidth: 4,
    borderColor: colors.primary,
  },
});
