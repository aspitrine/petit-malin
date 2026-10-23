import { View } from 'react-native';

import { PictureView } from '@/shared/visual/PictureView';
import type { PictureId, Tint } from '@/shared/visual/visual';

const CAR_PICTURES: Record<Tint, PictureId> = {
  red: 'parking-car-red',
  blue: 'parking-car-blue',
  green: 'parking-car-green',
  yellow: 'parking-car-yellow',
  purple: 'parking-car-purple',
  orange: 'parking-car-orange',
  pink: 'parking-car-pink',
};

const TRUCK_PICTURES: Record<Tint, PictureId> = {
  red: 'parking-truck-red',
  blue: 'parking-truck-blue',
  green: 'parking-truck-green',
  yellow: 'parking-truck-yellow',
  purple: 'parking-truck-purple',
  orange: 'parking-truck-orange',
  pink: 'parking-truck-pink',
};

interface VehicleSpriteProps {
  readonly length: number;
  readonly tint: Tint;
  readonly horizontal: boolean;
  readonly cell: number;
  readonly long: number;
}

/** The rectangular render is centred in a square so rotation preserves its proportions. */
export function VehicleSprite({ length, tint, horizontal, cell, long }: VehicleSpriteProps) {
  const pictures = length === 3 ? TRUCK_PICTURES : CAR_PICTURES;
  return (
    <View
      pointerEvents="none"
      style={{
        position: 'absolute',
        width: long,
        height: long,
        left: horizontal ? 0 : (cell - long) / 2,
        top: horizontal ? (cell - long) / 2 : 0,
        transform: [{ rotate: horizontal ? '0deg' : '90deg' }],
      }}
    >
      <PictureView picture={pictures[tint]} size={long} />
    </View>
  );
}
