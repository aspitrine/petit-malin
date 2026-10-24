import { MoonStars, MusicNotes } from 'phosphor-react-native';
import { useEffect, useState } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';

import { NATIVE_DRIVER, useReducedMotion } from '@/shared/ui/motion';
import { colors, fonts } from '@/shared/ui/theme';

import { PictureView } from '../PictureView';
import type { EventActor } from '../visual';

/** Every action has its own movement: the pictures execute the script instead of merely being highlighted. */
function Actor({ actor, size }: { readonly actor: EventActor; readonly size: number }) {
  const [beat] = useState(() => new Animated.Value(0));
  const reduced = useReducedMotion();
  useEffect(() => {
    beat.setValue(0);
    if (reduced || actor.action === 'idle') return undefined;
    const animation = Animated.timing(beat, { toValue: 1, duration: 580, useNativeDriver: NATIVE_DRIVER });
    animation.start();
    return () => animation.stop();
  }, [beat, actor.action, reduced]);
  const jump =
    actor.action === 'saute'
      ? -size * 0.45
      : actor.action === 'danse'
        ? -size * 0.15
        : actor.action === 'court'
          ? -size * 0.1
          : 0;
  const translateY = beat.interpolate({ inputRange: [0, 0.25, 0.5, 0.75, 1], outputRange: [0, jump, 0, jump, 0] });
  const travel = actor.action === 'court' ? size * 0.45 : actor.action === 'danse' ? size * 0.12 : 0;
  const translateX = beat.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, travel, 0] });
  const rotate = beat.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange:
      actor.action === 'tourne'
        ? ['0deg', '180deg', '360deg']
        : actor.action === 'danse'
          ? ['-12deg', '12deg', '-12deg']
          : ['0deg', '0deg', '0deg'],
  });
  const scale = beat.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: actor.action === 'chante' ? [1, 1.12, 1] : actor.action === 'dort' ? [1, 0.94, 1] : [1, 1, 1],
  });
  return (
    <View testID={actor.active ? 'event-actor-active' : 'event-actor'} style={[styles.actor, { width: size * 1.35 }]}>
      <View style={{ height: size * 0.4 }}>
        {actor.action === 'chante' ? (
          <MusicNotes size={size * 0.35} color={colors.primary} />
        ) : actor.action === 'dort' ? (
          <MoonStars size={size * 0.35} color={colors.primary} />
        ) : null}
      </View>
      <Animated.View
        testID={`actor-motion-${actor.picture}`}
        style={{ transform: [{ translateX }, { translateY }, { rotate }, { scale }] }}
      >
        <PictureView picture={actor.picture} size={size} />
      </Animated.View>
      <Text style={[styles.label, { fontSize: size * 0.22 }]}>{actor.action === 'idle' ? ' ' : actor.action}</Text>
    </View>
  );
}

export function ActorsView({ actors, size }: { readonly actors: readonly EventActor[]; readonly size: number }) {
  const actorSize = Math.min(64, (size * 2.6) / Math.max(1, actors.length) / 1.35);
  return (
    <View testID="event-stage" style={styles.stage}>
      {actors.map((actor) => (
        <Actor key={actor.picture} actor={actor} size={actorSize} />
      ))}
    </View>
  );
}
const styles = StyleSheet.create({
  stage: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingTop: 12 },
  actor: { alignItems: 'center' },
  label: { fontFamily: fonts.readingRegular, color: colors.ink, textAlign: 'center', minHeight: 22 },
});
