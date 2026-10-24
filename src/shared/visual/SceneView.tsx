import { StyleSheet, View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';

import { INK } from './drawings/palette';
import { PictureView } from './PictureView';
import type { PictureId, Place } from './visual';

const TABLE_PLACES: ReadonlySet<Place> = new Set<Place>(['on', 'under', 'beside']);

function Table({ width }: { readonly width: number }) {
  return (
    <Svg width={width} height={width * 0.6} viewBox="0 0 100 60" testID="scene-table">
      <Rect x={6} y={6} width={88} height={10} rx={3} fill="#C98A52" stroke={INK} strokeWidth={2.5} />
      <Rect x={14} y={16} width={8} height={42} fill="#A9643A" stroke={INK} strokeWidth={2.5} />
      <Rect x={78} y={16} width={8} height={42} fill="#A9643A" stroke={INK} strokeWidth={2.5} />
    </Svg>
  );
}

function Box({ width, part }: { readonly width: number; readonly part: 'back' | 'front' }) {
  return (
    <Svg width={width} height={width * 0.7} viewBox="0 0 100 70" testID={`scene-box-${part}`}>
      {part === 'back' ? (
        <Path d="M10 22 L22 6 L78 6 L90 22 Z" fill="#B27A47" stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
      ) : (
        <>
          <Rect x={10} y={22} width={80} height={46} rx={3} fill="#D9A066" stroke={INK} strokeWidth={2.5} />
          <Path d="M10 22 L2 10 M90 22 L98 10" stroke={INK} strokeWidth={2.5} strokeLinecap="round" />
        </>
      )}
    </Svg>
  );
}

/**
 * An animal and a piece of furniture: "le chat est sous la table", "dans la boîte"…
 * Layers are stacked so that "behind" and "in" really hide part of the animal.
 */
export function SceneView({
  subject,
  place,
  size,
}: {
  readonly subject: PictureId;
  readonly place: Place;
  readonly size: number;
}) {
  const width = size * 1.7;
  const height = size * 1.5;
  const animal = size * 0.62;
  const furniture = width * 0.62;
  const left = (width - furniture) / 2;
  const onTable = TABLE_PLACES.has(place);
  const ground = height - 4;
  const furnitureTop = ground - (onTable ? furniture * 0.6 : furniture * 0.7);
  const animalAt: Record<Place, { x: number; y: number }> = {
    on: { x: (width - animal) / 2, y: furnitureTop - animal + furniture * 0.06 },
    under: { x: (width - animal) / 2, y: ground - animal },
    beside: { x: left + furniture - animal * 0.1, y: ground - animal },
    in: { x: (width - animal) / 2, y: furnitureTop - animal * 0.45 },
    behind: { x: (width - animal) / 2 + furniture * 0.12, y: furnitureTop - animal * 0.55 },
    front: { x: (width - animal) / 2 - furniture * 0.1, y: ground - animal * 0.9 },
  };
  const hidden = place === 'in' || place === 'behind';
  const creature = (
    <View style={[styles.layer, { left: animalAt[place].x, top: animalAt[place].y }]}>
      <PictureView picture={subject} size={animal} />
    </View>
  );
  return (
    <View testID={`scene-${place}`} style={{ width, height }}>
      {onTable ? null : (
        <View style={[styles.layer, { left, top: furnitureTop }]}>
          <Box width={furniture} part="back" />
        </View>
      )}
      {hidden ? creature : null}
      <View style={[styles.layer, { left, top: furnitureTop }]}>
        {onTable ? <Table width={furniture} /> : <Box width={furniture} part="front" />}
      </View>
      {hidden ? null : creature}
    </View>
  );
}

const styles = StyleSheet.create({
  layer: { position: 'absolute' },
});
