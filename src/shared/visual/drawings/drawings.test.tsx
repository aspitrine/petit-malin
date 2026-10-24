import { act, fireEvent, render, screen } from '@testing-library/react';
import { AccessibilityInfo } from 'react-native';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { angle, coordinates, DRAWINGS, drawing, solid, SOLIDS } from '../visual';
import { VisualView } from '../VisualView';
import { BeaverDrawing, type BeaverPose, ChestDrawing, HouseDrawing, ParcelDrawing, WagonDrawing } from './objects';
import { OwlMascot } from './OwlMascot';
import { RobotDrawing, type RobotPose } from './RobotDrawing';
import { VehicleDrawing } from './VehicleDrawing';

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('drawings', () => {
  it.each(DRAWINGS)('draws the %s cover', (id) => {
    const { container } = render(<VisualView visual={drawing(id)} size={80} />);
    expect(container.querySelector('svg')).not.toBeNull();
  });
  it.each<RobotPose>(['idle', 'hop', 'clap', 'left', 'right', 'turn'])('draws the robot pose %s', (pose) => {
    render(<RobotDrawing size={60} pose={pose} mood="sad" />);
    expect(screen.getByTestId(`robot-${pose}`)).toBeTruthy();
  });
  it.each<BeaverPose>(['idle', 'carry', 'cheer'])('draws the beaver pose %s', (pose) => {
    render(<BeaverDrawing size={60} pose={pose} />);
    expect(screen.getByTestId(`beaver-${pose}`)).toBeTruthy();
  });
  it('draws cars and trucks, lying or standing, worried or happy', () => {
    render(
      <>
        <VehicleDrawing length={2} tint="blue" width={80} height={40} />
        <VehicleDrawing length={3} tint="green" width={40} height={120} vertical mood="happy" />
      </>,
    );
    expect(screen.getByTestId('car-blue')).toBeTruthy();
    expect(screen.getByTestId('truck-green')).toBeTruthy();
  });
  it('draws the props with their labels', () => {
    render(
      <>
        <ParcelDrawing shape="square" tint="blue" size={40} />
        <ParcelDrawing shape="circle" tint="yellow" size={40} />
        <WagonDrawing width={60} label="12" tint="green" />
        <HouseDrawing size={60} label="7" tint="red" />
        <ChestDrawing size={60} />
      </>,
    );
    expect(screen.getByTestId('parcel-square-blue')).toBeTruthy();
    expect(screen.getByText('12')).toBeTruthy();
    expect(screen.getByText('7')).toBeTruthy();
    expect(screen.getByTestId('chest')).toBeTruthy();
  });
});

describe('OwlMascot', () => {
  it('lives on its own and waves when touched', () => {
    vi.useFakeTimers();
    render(<OwlMascot size={120} />);
    act(() => {
      vi.advanceTimersByTime(8000);
    });
    expect(screen.getAllByTestId('owl-eyelid')).toHaveLength(2);
    fireEvent.click(screen.getByRole('img', { name: 'Le hibou Petit Malin' }));
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(screen.getByTestId('owl-wing')).toBeTruthy();
  });
  it('stays still when motion is reduced', async () => {
    vi.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(true);
    render(<OwlMascot size={120} />);
    await act(async () => {
      await Promise.resolve();
    });
    fireEvent.click(screen.getByRole('img', { name: 'Le hibou Petit Malin' }));
    expect(screen.getByTestId('owl')).toBeTruthy();
  });
});

describe('geometry visuals', () => {
  it.each(SOLIDS)('draws the %s', (kind) => {
    render(<VisualView visual={solid(kind)} size={80} />);
    expect(screen.getByTestId(`solid-${kind}`)).toBeTruthy();
  });

  it('draws angles, marking the right angle with a square', () => {
    render(
      <>
        <VisualView visual={angle(90, 30)} size={80} />
        <VisualView visual={angle(130, 0, 0.5)} size={80} />
      </>,
    );
    expect(screen.getByTestId('angle-90')).toBeTruthy();
    expect(screen.getByTestId('angle-130')).toBeTruthy();
  });

  it('draws a lettered grid with cells, boats and shots', () => {
    render(
      <VisualView
        visual={coordinates(4, 3, [
          { col: 0, row: 0, mark: 'cell' },
          { col: 1, row: 1, mark: 'boat' },
          { col: 2, row: 2, mark: 'shot' },
        ])}
        size={80}
      />,
    );
    expect(screen.getByText('D')).toBeTruthy();
    expect(screen.getByText('3')).toBeTruthy();
  });
});
