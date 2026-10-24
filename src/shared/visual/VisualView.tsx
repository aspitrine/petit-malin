import { StyleSheet, Text, View } from 'react-native';

import { colors, fonts, radius, spacing } from '@/shared/ui/theme';

import { AngleView } from './AngleView';
import { BaseTenView } from './BaseTenView';
import { ClockView } from './ClockView';
import { ActorsView } from './code/ActorsView';
import { BinaryView } from './code/BinaryView';
import { BoardView } from './code/BoardView';
import { GraphView } from './code/GraphView';
import { NetworkView } from './code/NetworkView';
import { ProgramView } from './code/ProgramView';
import { StacksView } from './code/StacksView';
import { TurtleView } from './code/TurtleView';
import { VariablesView } from './code/VariablesView';
import { CoordinatesView } from './CoordinatesView';
import { DrawingView } from './drawings/DrawingView';
import { FractionView } from './FractionView';
import { MoneyView } from './MoneyView';
import { NumberLineView } from './NumberLineView';
import { PictureView } from './PictureView';
import { SceneView } from './SceneView';
import { ShapeView } from './ShapeView';
import { SolidView } from './SolidView';
import { SquaresView } from './SquaresView';
import { SymbolView } from './SymbolView';
import type { GraphemeRole, Visual } from './visual';

type PictureVisual = Extract<Visual, { kind: 'picture' }>;

/** Several copies of an illustration get smaller so that up to 15 fit on a phone. */
export function copySize(size: number, count: number): number {
  if (count <= 3) return size * 0.8;
  if (count <= 6) return size * 0.6;
  if (count <= 10) return size * 0.48;
  return size * 0.4;
}

function Copies({ picture, count, size }: { picture: PictureVisual['picture']; count: number; size: number }) {
  const itemSize = copySize(size, count);
  return (
    <View testID="picture-copies" style={[styles.wrap, { maxWidth: itemSize * 5 + spacing.xs * 4 }]}>
      {Array.from({ length: count }, (_, index) => (
        <PictureView key={index} picture={picture} size={itemSize} />
      ))}
    </View>
  );
}

/** Exhaustive switch: adding a visual kind fails compilation until it has a renderer. */
export function VisualView({ visual, size }: { visual: Visual; size: number }) {
  switch (visual.kind) {
    case 'scene':
      return <SceneView subject={visual.subject} place={visual.place} size={size} />;
    case 'picture':
      return visual.count === undefined ? (
        <PictureView
          picture={visual.picture}
          size={size * (visual.scale ?? 1)}
          silhouette={visual.silhouette ?? false}
        />
      ) : (
        <Copies picture={visual.picture} count={visual.count} size={size} />
      );
    case 'shape':
      return <ShapeView shape={visual.shape} tint={visual.tint} size={size} hole={visual.hole ?? false} />;
    case 'text':
      return (
        <Text
          style={[styles.text, { fontSize: size * 0.55, lineHeight: size * 0.75 }]}
          numberOfLines={1}
          adjustsFontSizeToFit
        >
          {visual.text}
        </Text>
      );
    case 'symbol':
      return <SymbolView symbol={visual.symbol} size={size * 0.6} />;
    case 'graphemes':
      return (
        <Text
          style={[styles.text, { fontSize: size * 0.55, lineHeight: size * 0.75 }]}
          numberOfLines={1}
          adjustsFontSizeToFit
        >
          {visual.graphemes.map((grapheme, index) => (
            <Text key={index} testID={`grapheme-${grapheme.role}`} style={{ color: GRAPHEME_COLORS[grapheme.role] }}>
              {grapheme.text}
            </Text>
          ))}
        </Text>
      );
    case 'groups':
      return (
        <View testID="groups" style={styles.groups}>
          {Array.from({ length: visual.groups }, (_, index) => (
            <View key={index} testID="group" style={styles.tray}>
              <Copies picture={visual.picture} count={visual.perGroup} size={size * 0.7} />
            </View>
          ))}
        </View>
      );
    case 'clock':
      return <ClockView hours={visual.hours} minutes={visual.minutes} size={size * 1.6} />;
    case 'baseTen':
      return <BaseTenView places={visual.places} size={size} />;
    case 'numberLine':
      return (
        <NumberLineView
          min={visual.min}
          max={visual.max}
          step={visual.step}
          labels={visual.labels}
          marked={visual.marked}
          size={size}
        />
      );
    case 'fraction':
      return <FractionView shape={visual.shape} parts={visual.parts} shaded={visual.shaded} size={size} />;
    case 'money':
      return <MoneyView values={visual.values} size={size} />;
    case 'squares':
      return <SquaresView cols={visual.cols} rows={visual.rows} cells={visual.cells} size={size} />;
    case 'drawing':
      return <DrawingView drawing={visual.drawing} size={size} />;
    case 'angle':
      return <AngleView degrees={visual.degrees} rotation={visual.rotation} arm={visual.arm} size={size} />;
    case 'solid':
      return <SolidView solid={visual.solid} size={size} />;
    case 'coordinates':
      return <CoordinatesView cols={visual.cols} rows={visual.rows} marks={visual.marks} size={size} />;
    case 'board':
      return (
        <BoardView
          cols={visual.cols}
          rows={visual.rows}
          {...(visual.trail === undefined ? {} : { trail: visual.trail })}
          rocks={visual.rocks}
          paint={visual.paint}
          labels={visual.labels}
          size={size}
          {...(visual.robot ? { robot: visual.robot } : {})}
          {...(visual.star ? { star: visual.star } : {})}
        />
      );
    case 'program':
      return (
        <ProgramView
          lines={visual.lines}
          size={size}
          {...(visual.activeLine === undefined ? {} : { activeLine: visual.activeLine })}
        />
      );
    case 'binary':
      return <BinaryView bits={visual.bits} size={size} />;
    case 'turtle':
      return (
        <TurtleView
          points={visual.points}
          size={size}
          {...(visual.playback === undefined ? {} : { playback: visual.playback })}
          {...(visual.canvas === undefined ? {} : { canvas: visual.canvas })}
        />
      );
    case 'graph':
      return <GraphView nodes={visual.nodes} edges={visual.edges} size={size} />;
    case 'network':
      return (
        <NetworkView
          inputs={visual.inputs}
          comparators={visual.comparators}
          size={size}
          {...(visual.playback === undefined ? {} : { playback: visual.playback })}
        />
      );
    case 'stacks':
      return (
        <StacksView
          stacks={visual.stacks}
          crane={visual.crane}
          size={size}
          {...(visual.playback === undefined ? {} : { playback: visual.playback })}
        />
      );
    case 'actors':
      return <ActorsView actors={visual.actors} size={size} />;
    case 'variables':
      return <VariablesView boxes={visual.boxes} marbles={visual.marbles} size={size} />;
  }
}

const GRAPHEME_COLORS: Record<GraphemeRole, string> = { vowel: colors.vowel, consonant: colors.consonant };

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: spacing.xs },
  text: { fontFamily: fonts.reading, color: colors.ink, textAlign: 'center' },
  groups: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: spacing.sm },
  tray: {
    padding: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 3,
    borderColor: '#D9B98C',
    backgroundColor: '#F6E6CC',
  },
});
