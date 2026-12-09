import { ArrowRight, HandTap, Play, Plus, Trash } from 'phosphor-react-native';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/shared/ui/Button';
import { IconButton } from '@/shared/ui/IconButton';
import { ModalCard } from '@/shared/ui/ModalCard';
import { colors, fonts, fontSize, radius, spacing } from '@/shared/ui/theme';
import { ActorsView } from '@/shared/visual/code/ActorsView';
import { PictureView } from '@/shared/visual/PictureView';
import type { EventActor, PictureId } from '@/shared/visual/visual';

import { runEvents, sameEventEffects } from '../domain/events';
import type { EventEffect, EventGoal, EventRule, EventSignal, EventsExercise } from '../domain/types';
import { usePlayback } from './logic/usePlayback';
import { isInteractive, type ExerciseViewProps } from './types';

const NAMES = new Map<PictureId, string>([
  ['cat', 'le chat'],
  ['dog', 'le chien'],
  ['frog', 'la grenouille'],
  ['hen', 'la poule'],
  ['cow', 'la vache'],
  ['rabbit', 'le lapin'],
  ['sheep', 'le mouton'],
  ['owl', 'le hibou'],
]);
const nameOf = (actor: PictureId): string => NAMES.get(actor) ?? actor;
const signalLabel = (signal: EventSignal): string =>
  signal.action === null ? `on touche ${nameOf(signal.actor)}` : `${nameOf(signal.actor)} ${signal.action}`;
const effectLabel = (effect: EventEffect): string => `${nameOf(effect.actor)} ${effect.action}`;
export const EVENT_STEP_MS = 650;

interface DraftRule {
  readonly trigger: EventSignal | null;
  readonly effect: EventEffect | null;
}
interface Frame {
  readonly touch: PictureId;
  readonly effect: EventEffect | null;
  readonly caption: string;
  readonly rule: number | null;
}

function framesOf(rules: readonly EventRule[], goals: readonly EventGoal[]): Frame[] {
  let passed = 0;
  const allFrames = goals.flatMap((goal) => {
    const run = runEvents(rules, goal.touch);
    const frames: Frame[] = [
      { touch: goal.touch, effect: null, caption: `On touche ${nameOf(goal.touch)}.`, rule: null },
    ];
    for (const [index, effect] of run.effects.entries()) {
      const previous = run.effects[index - 1];
      const signal = previous ?? { actor: goal.touch, action: null };
      const rule = rules.findIndex(
        (candidate) =>
          candidate.trigger.actor === signal.actor &&
          candidate.trigger.action === signal.action &&
          candidate.effect.actor === effect.actor &&
          candidate.effect.action === effect.action,
      );
      frames.push({
        touch: goal.touch,
        effect,
        caption: `${index + 1}. ${effectLabel(effect)}`,
        rule: rule < 0 ? null : rule,
      });
    }
    const correct = !run.looped && sameEventEffects(run.effects, goal.effects);
    if (correct) passed++;
    frames.push({
      touch: goal.touch,
      effect: null,
      caption: run.looped
        ? 'Une boucle sans fin ! Change le déclencheur d’une règle.'
        : correct
          ? 'Mission réussie !'
          : run.effects.length === 0
            ? 'Personne ne réagit. Vérifie tes déclencheurs.'
            : 'Ces réactions ne correspondent pas à la mission. Modifie tes règles.',
      rule: null,
    });
    return frames;
  });
  const last = goals[goals.length - 1];
  if (goals.length > 1 && last)
    allFrames.push({
      touch: last.touch,
      effect: null,
      rule: null,
      caption:
        passed === goals.length
          ? 'Toutes les missions sont réussies !'
          : `${passed}/${goals.length} missions réussies. Corrige les réactions qui ne correspondent pas.`,
    });
  return allFrames;
}

function EffectPicture({ effect }: { readonly effect: EventEffect }) {
  return (
    <View style={styles.effect}>
      <PictureView picture={effect.actor} size={38} />
      <Text style={styles.small}>{effect.action}</Text>
    </View>
  );
}

export function EventsExerciseView({
  exercise,
  status,
  onAnswer,
  animateCorrection = false,
}: ExerciseViewProps<EventsExercise>) {
  const correcting = status === 'revealed' && animateCorrection;
  const [drafts, setDrafts] = useState<readonly DraftRule[]>([{ trigger: null, effect: null }]);
  const [editing, setEditing] = useState<{ readonly index: number; readonly field: 'trigger' | 'effect' } | null>(null);
  const [test, setTest] = useState<{
    readonly rules: readonly EventRule[];
    readonly goals: readonly EventGoal[];
    readonly submit: boolean;
  } | null>(() => (correcting ? { rules: exercise.solution, goals: exercise.goals, submit: false } : null));
  const frames = useMemo(() => (test ? framesOf(test.rules, test.goals) : []), [test]);
  const playback = usePlayback(
    frames.length,
    () => {
      if (test?.submit === true && isInteractive(status)) onAnswer({ kind: 'events', rules: test.rules });
    },
    EVENT_STEP_MS,
    correcting,
  );
  const frame = frames[Math.min(playback.index, frames.length - 1)];
  const interactive = isInteractive(status) && !playback.busy;
  const program = drafts.flatMap((rule): EventRule[] =>
    rule.trigger && rule.effect ? [{ trigger: rule.trigger, effect: rule.effect }] : [],
  );
  const ready = program.length === drafts.length;
  const shown = correcting ? exercise.solution : drafts;
  const actors = exercise.actors.map((actor): EventActor => ({
    picture: actor,
    action: frame?.effect?.actor === actor ? frame.effect.action : 'idle',
    active: frame?.effect ? frame.effect.actor === actor : frame?.touch === actor,
  }));
  const effects: readonly EventEffect[] = exercise.actors.flatMap((actor) =>
    exercise.actions.map((action) => ({ actor, action })),
  );
  const triggers: readonly EventSignal[] = [
    ...exercise.actors.map((actor) => ({ actor, action: null })),
    ...(exercise.goals.some((goal) => goal.effects.length > 1) ? effects : []),
  ];
  const clearTest = () => {
    setTest(null);
    playback.reset();
  };
  const change = (signal: EventSignal) => {
    if (!editing) return;
    const { index, field } = editing;
    setDrafts((previous) =>
      previous.map((rule, row) =>
        row !== index
          ? rule
          : field === 'trigger'
            ? { ...rule, trigger: signal }
            : signal.action === null
              ? rule
              : { ...rule, effect: { actor: signal.actor, action: signal.action } },
      ),
    );
    setEditing(null);
    clearTest();
  };
  const start = (goals: readonly EventGoal[], submit: boolean) => {
    setTest({ rules: program, goals, submit });
    playback.start();
  };

  return (
    <View style={styles.root}>
      <Text style={styles.heading}>Les missions</Text>
      {exercise.goals.map((goal, index) => (
        <View
          key={goal.touch}
          role="group"
          aria-label={`Mission ${index + 1} : toucher ${nameOf(goal.touch)}. ${goal.effects.length === 0 ? 'Personne ne réagit.' : goal.effects.map(effectLabel).join(', puis ')}`}
          style={styles.goal}
        >
          <Text style={styles.small}>Touche</Text>
          <PictureView picture={goal.touch} size={38} />
          <ArrowRight size={20} color={colors.inkSoft} />
          <View style={styles.effects}>
            {goal.effects.length === 0 ? (
              <Text style={styles.small}>Personne ne réagit</Text>
            ) : (
              goal.effects.map((effect, step) => (
                <View key={step} style={styles.goalStep}>
                  <Text style={styles.small}>{step + 1}.</Text>
                  <EffectPicture effect={effect} />
                </View>
              ))
            )}
          </View>
          <Text style={styles.missionNumber}>Mission {index + 1}</Text>
        </View>
      ))}
      <Text style={styles.heading}>
        Mon programme · {shown.length}/{exercise.maxRules} règles
      </Text>
      {shown.map((rule, index) => (
        <View
          key={index}
          testID={frame?.rule === index ? 'event-rule-active' : 'event-rule'}
          style={[styles.rule, frame?.rule === index && styles.active]}
        >
          <Text style={styles.small}>Quand</Text>
          <Pressable
            role="button"
            aria-label={`Déclencheur règle ${index + 1}`}
            disabled={!interactive}
            onPress={() => setEditing({ index, field: 'trigger' })}
            style={styles.block}
          >
            {rule.trigger ? (
              <>
                <PictureView picture={rule.trigger.actor} size={38} />
                <Text style={styles.small}>{rule.trigger.action ?? 'au toucher'}</Text>
              </>
            ) : (
              <Text style={styles.small}>Événement ?</Text>
            )}
          </Pressable>
          <Text style={styles.small}>alors</Text>
          <Pressable
            role="button"
            aria-label={`Réaction règle ${index + 1}`}
            disabled={!interactive}
            onPress={() => setEditing({ index, field: 'effect' })}
            style={styles.block}
          >
            {rule.effect ? <EffectPicture effect={rule.effect} /> : <Text style={styles.small}>Réaction ?</Text>}
          </Pressable>
          {interactive ? (
            <IconButton
              label={`Supprimer règle ${index + 1}`}
              icon={Trash}
              size={44}
              onPress={() => {
                setDrafts((previous) => previous.filter((_, row) => row !== index));
                clearTest();
              }}
            />
          ) : null}
        </View>
      ))}
      {isInteractive(status) ? (
        <Button
          label="Ajouter une règle"
          icon={Plus}
          variant="neutral"
          disabled={!interactive || drafts.length >= exercise.maxRules}
          onPress={() => {
            setDrafts((previous) => [...previous, { trigger: null, effect: null }]);
            clearTest();
          }}
        />
      ) : null}
      <View style={styles.stage}>
        <ActorsView key={`${playback.index}`} actors={actors} size={150} />
        <Text accessibilityLiveRegion="polite" testID="event-execution" style={styles.small}>
          {frame?.caption ?? 'Touche un animal pour essayer ton programme.'}
        </Text>
      </View>
      <View style={styles.tryButtons}>
        {exercise.goals.map((goal) => (
          <Button
            key={goal.touch}
            label={`Toucher ${nameOf(goal.touch)}`}
            icon={HandTap}
            variant="neutral"
            disabled={!interactive || !ready}
            onPress={() => start([goal], false)}
          />
        ))}
      </View>
      <Button
        label="Tester toutes les missions"
        icon={Play}
        disabled={!interactive || !ready || program.length === 0}
        onPress={() => start(exercise.goals, true)}
      />
      <Text style={styles.small}>Les essais sont illimités. Une action peut déclencher une autre règle.</Text>
      <ModalCard
        label={editing?.field === 'trigger' ? 'Choisir un événement' : 'Choisir une réaction'}
        visible={editing !== null}
        onClose={() => setEditing(null)}
      >
        <View style={styles.options}>
          {(editing?.field === 'trigger' ? triggers : effects).map((signal) => (
            <Pressable
              key={`${signal.actor}-${signal.action ?? 'touch'}`}
              role="button"
              aria-label={editing?.field === 'trigger' ? `Quand ${signalLabel(signal)}` : signalLabel(signal)}
              onPress={() => change(signal)}
              style={styles.option}
            >
              <PictureView picture={signal.actor} size={44} />
              <Text style={styles.small}>{signal.action ?? 'au toucher'}</Text>
            </Pressable>
          ))}
        </View>
      </ModalCard>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: spacing.sm },
  heading: { fontFamily: fonts.displayMedium, color: colors.ink, fontSize: fontSize.body },
  small: { fontFamily: fonts.body, color: colors.inkSoft, fontSize: fontSize.caption, textAlign: 'center' },
  goal: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.xs,
    backgroundColor: colors.surface,
    padding: spacing.sm,
    borderRadius: radius.sm,
  },
  effects: { flexDirection: 'row', flexWrap: 'wrap', flex: 1, alignItems: 'center', gap: spacing.xs },
  goalStep: { flexDirection: 'row', alignItems: 'center' },
  effect: { alignItems: 'center', gap: 2 },
  missionNumber: { fontFamily: fonts.body, fontSize: 12, color: colors.inkSoft },
  rule: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    padding: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radius.sm,
    borderWidth: 2,
    borderColor: colors.line,
  },
  active: { borderColor: colors.primary, backgroundColor: colors.warningSoft },
  block: {
    flex: 1,
    minHeight: 64,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xs,
    backgroundColor: colors.surfaceSunken,
    borderRadius: radius.sm,
  },
  stage: { alignItems: 'center', backgroundColor: colors.surface, padding: spacing.sm, borderRadius: radius.md },
  tryButtons: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: spacing.sm },
  options: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: spacing.sm },
  option: {
    width: 82,
    minHeight: 80,
    padding: spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceSunken,
  },
});
