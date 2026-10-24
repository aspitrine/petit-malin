import type { DrawingId } from '../visual';
import { BonnetDrawing, BootsDrawing, CapDrawing, ScarfDrawing, SunglassesDrawing, SwimsuitDrawing } from './clothes';
import { FlowerDrawing } from './garden';
import { BeaverDrawing, ChestDrawing, LocomotiveDrawing, ParcelDrawing } from './objects';
import { RobotDrawing } from './RobotDrawing';
import { VehicleDrawing } from './VehicleDrawing';

/** Exhaustive switch: a new drawing fails compilation until it is drawn here. */
export function DrawingView({ drawing, size }: { readonly drawing: DrawingId; readonly size: number }) {
  switch (drawing) {
    case 'robot':
      return <RobotDrawing size={size} />;
    case 'dancer':
      return <RobotDrawing size={size} pose="hop" mood="happy" tint="#9B6BE8" />;
    case 'beaver':
      return <BeaverDrawing size={size} />;
    case 'parcel':
      return <ParcelDrawing shape="triangle" tint="red" size={size} />;
    case 'train':
      return <LocomotiveDrawing width={size} />;
    case 'chest':
      return <ChestDrawing size={size} open />;
    case 'flower':
      return <FlowerDrawing size={size} />;
    case 'sunglasses':
      return <SunglassesDrawing size={size} />;
    case 'cap':
      return <CapDrawing size={size} />;
    case 'bonnet':
      return <BonnetDrawing size={size} />;
    case 'boots':
      return <BootsDrawing size={size} />;
    case 'scarf':
      return <ScarfDrawing size={size} />;
    case 'swimsuit':
      return <SwimsuitDrawing size={size} />;
    case 'car':
      return <VehicleDrawing length={2} tint="red" width={size} height={size / 2} mood="happy" />;
  }
}
