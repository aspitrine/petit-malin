import { useEffect, useState } from 'react';
import { Animated, Easing, PanResponder, Pressable, StyleSheet } from 'react-native';

import { NATIVE_DRIVER, quad, useReducedMotion } from '@/shared/ui/motion';
import { useScreenScale } from '@/shared/ui/screenLayout';
import { colors, radius } from '@/shared/ui/theme';
import { WagonDrawing } from '@/shared/visual/drawings/objects';
import type { Tint } from '@/shared/visual/visual';

function glide(value: Animated.Value, toValue: number, reduced: boolean) {
  if (reduced) {
    value.setValue(toValue);
    return undefined;
  }
  const animation = Animated.timing(value, {
    toValue,
    duration: 180,
    easing: Easing.out(quad),
    useNativeDriver: NATIVE_DRIVER,
  });
  animation.start();
  return animation;
}

interface DragConfig {
  readonly number: number;
  readonly index: number;
  readonly count: number;
  readonly cell: number;
  readonly scale: number;
  readonly reduced: boolean;
  readonly disabled: boolean;
  readonly onStart: () => void;
  readonly onHover: (number: number, destination: number) => void;
  readonly onEnd: () => void;
  readonly onCancel: () => void;
  readonly onTap: (number: number) => void;
}

/** Keep one responder for the whole gesture, even as neighbouring wagons change slots. */
function createDrag(
  initial: DragConfig,
  position: Animated.Value,
  lift: Animated.Value,
  setDragging: (value: boolean) => void,
) {
  let config = initial;
  let active = false;
  let origin = initial.index * initial.cell;
  let originIndex = initial.index;
  const destination = (dx: number) => {
    const x = Math.min((config.count - 1) * config.cell, Math.max(0, origin + dx / config.scale));
    return { x, slot: Math.round(x / config.cell) };
  };
  const responder = PanResponder.create({
    onStartShouldSetPanResponderCapture: () => !config.disabled,
    onStartShouldSetPanResponder: () => !config.disabled,
    onPanResponderGrant: () => {
      active = true;
      originIndex = config.index;
      origin = config.index * config.cell;
      position.stopAnimation((value) => {
        origin = value;
      });
      setDragging(true);
      glide(lift, 1, config.reduced);
      config.onStart();
    },
    onPanResponderMove: (_event, gesture) => {
      const { x, slot } = destination(gesture.dx);
      position.setValue(x);
      if (Math.abs(gesture.dx) >= 5) config.onHover(config.number, slot);
    },
    onPanResponderRelease: (_event, gesture) => {
      const tapped = Math.abs(gesture.dx) < 5;
      const slot = tapped ? originIndex : destination(gesture.dx).slot;
      active = false;
      setDragging(false);
      glide(lift, 0, config.reduced);
      glide(position, slot * config.cell, config.reduced);
      if (tapped) config.onTap(config.number);
      else config.onHover(config.number, slot);
      config.onEnd();
    },
    onPanResponderTerminate: () => {
      active = false;
      setDragging(false);
      glide(lift, 0, config.reduced);
      glide(position, originIndex * config.cell, config.reduced);
      config.onCancel();
    },
  });
  return {
    responder,
    update(next: DragConfig) {
      config = next;
    },
    align(index: number, cell: number, reduced: boolean) {
      if (active) return undefined;
      return glide(position, index * cell, reduced);
    },
  };
}

/** Follow the finger; neighbours glide to their new slots before the finger is released. */
export function DraggableWagon({
  number,
  index,
  count,
  cell,
  tint,
  selected,
  disabled,
  onStart,
  onHover,
  onEnd,
  onCancel,
  onTap,
}: Omit<DragConfig, 'scale' | 'reduced'> & { readonly tint: Tint; readonly selected: boolean }) {
  const scale = useScreenScale();
  const reduced = useReducedMotion();
  const [position] = useState(() => new Animated.Value(index * cell));
  const [lift] = useState(() => new Animated.Value(0));
  const [dragging, setDragging] = useState(false);
  const [drag] = useState(() =>
    createDrag(
      { number, index, count, cell, scale, reduced, disabled, onStart, onHover, onEnd, onCancel, onTap },
      position,
      lift,
      setDragging,
    ),
  );
  useEffect(() => {
    drag.update({ number, index, count, cell, scale, reduced, disabled, onStart, onHover, onEnd, onCancel, onTap });
  });
  useEffect(() => {
    const animation = drag.align(index, cell, reduced);
    return () => animation?.stop();
  }, [drag, index, cell, reduced]);
  useEffect(
    () => () => {
      position.stopAnimation();
      lift.stopAnimation();
    },
    [position, lift],
  );
  const translateY = lift.interpolate({ inputRange: [0, 1], outputRange: [0, -14] });
  return (
    <Animated.View
      {...drag.responder.panHandlers}
      style={[styles.wagon, { zIndex: dragging ? 5 : 1, transform: [{ translateX: position }, { translateY }] }]}
    >
      <Pressable
        role="button"
        aria-label={`Wagon ${number}`}
        aria-pressed={selected || dragging}
        aria-disabled={disabled}
        disabled={disabled}
        testID={`wagon-${number}`}
        onPress={() => onTap(number)}
        style={[styles.car, { width: cell }, (selected || dragging) && styles.selected]}
      >
        <WagonDrawing width={cell - 4} label={String(number)} tint={tint} />
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wagon: { position: 'absolute', left: 0, top: 0 },
  car: {
    paddingVertical: 4,
    borderRadius: radius.sm,
    borderWidth: 2,
    borderColor: 'transparent',
    alignItems: 'center',
    touchAction: 'none',
  },
  selected: { borderColor: colors.warning, backgroundColor: colors.warningSoft },
});
