import { describe, expect, it } from 'vitest';
import { PunchType, SectorPosition } from '@/entities/sector';
import {
  PunchLevel,
  appendPunch,
  movePunch,
  removePunchAt,
  togglePunchLevelAt,
  updatePunchAt
} from '@/features/manage-combinations';

describe('punch sequence mutation helpers', () => {
  it('appends, updates, toggles level, moves, and removes punches immutably', () => {
    const initial = [
      SectorPosition.UPPER_LEFT_STRAIGHT,
      SectorPosition.UPPER_RIGHT_STRAIGHT
    ];

    const appended = appendPunch(
      initial,
      PunchType.LEFT_HOOK,
      PunchLevel.LOWER
    );
    expect(appended).toEqual([
      SectorPosition.UPPER_LEFT_STRAIGHT,
      SectorPosition.UPPER_RIGHT_STRAIGHT,
      SectorPosition.LEFT_LOWER
    ]);
    expect(initial).toHaveLength(2);

    const updated = updatePunchAt(appended, 1, SectorPosition.RIGHT_UPPER);
    expect(updated[1]).toBe(SectorPosition.RIGHT_UPPER);

    const toggled = togglePunchLevelAt(updated, 2);
    expect(toggled[2]).toBe(SectorPosition.LEFT_UPPER);

    const moved = movePunch(toggled, 2, 0);
    expect(moved).toEqual([
      SectorPosition.LEFT_UPPER,
      SectorPosition.UPPER_LEFT_STRAIGHT,
      SectorPosition.RIGHT_UPPER
    ]);

    // Out-of-bounds move returns shallow copy without reordering
    expect(movePunch(moved, 0, -1)).toEqual(moved);
    expect(movePunch(moved, 0, 10)).toEqual(moved);

    const removed = removePunchAt(moved, 1);
    expect(removed).toEqual([
      SectorPosition.LEFT_UPPER,
      SectorPosition.RIGHT_UPPER
    ]);
  });
});
