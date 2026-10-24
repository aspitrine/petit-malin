import { useEffect, useState, type ReactNode } from 'react';
import { Animated } from 'react-native';

import { NATIVE_DRIVER, useReducedMotion } from './motion';

/** Move a visual without remounting it; educational steps still play with reduced motion. */
export function AnimatedPosition({
  x,
  y,
  children,
}: {
  readonly x: number;
  readonly y: number;
  readonly children: ReactNode;
}) {
  const [position] = useState(() => new Animated.ValueXY({ x, y }));
  const reduced = useReducedMotion();
  useEffect(() => {
    if (reduced) {
      position.setValue({ x, y });
      return undefined;
    }
    const animation = Animated.timing(position, { toValue: { x, y }, duration: 400, useNativeDriver: NATIVE_DRIVER });
    animation.start();
    return () => animation.stop();
  }, [position, x, y, reduced]);
  return (
    <Animated.View
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        transform: [{ translateX: position.x }, { translateY: position.y }],
      }}
    >
      {children}
    </Animated.View>
  );
}
