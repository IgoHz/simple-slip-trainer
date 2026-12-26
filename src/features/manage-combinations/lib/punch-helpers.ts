import { CombinationPunch } from '@/entities/combination';
import { PunchType, SectorPosition, toPunchType } from '@/entities/sector';
import { PunchLevel } from '../model/types';

export { toPunchType };

export function isStraightPunch(punchType: PunchType): boolean {
  return (
    punchType === PunchType.LEFT_STRAIGHT ||
    punchType === PunchType.RIGHT_STRAIGHT
  );
}

export function getPunchLevel(punch: CombinationPunch): PunchLevel {
  switch (punch) {
    case SectorPosition.LEFT_LOWER:
    case SectorPosition.RIGHT_LOWER:
    case SectorPosition.LOWER_LEFT_STRAIGHT:
    case SectorPosition.LOWER_RIGHT_STRAIGHT:
      return PunchLevel.LOWER;
    case SectorPosition.LEFT_UPPER:
    case SectorPosition.RIGHT_UPPER:
    case SectorPosition.UPPER_LEFT_STRAIGHT:
    case SectorPosition.UPPER_RIGHT_STRAIGHT:
    default:
      return PunchLevel.UPPER;
  }
}

export function getSectorPosition(
  punchType: PunchType,
  level: PunchLevel
): SectorPosition {
  if (level === PunchLevel.UPPER) {
    switch (punchType) {
      case PunchType.LEFT_STRAIGHT:
        return SectorPosition.UPPER_LEFT_STRAIGHT;
      case PunchType.RIGHT_STRAIGHT:
        return SectorPosition.UPPER_RIGHT_STRAIGHT;
      case PunchType.LEFT_HOOK:
        return SectorPosition.LEFT_UPPER;
      case PunchType.RIGHT_HOOK:
        return SectorPosition.RIGHT_UPPER;
    }
  } else {
    switch (punchType) {
      case PunchType.LEFT_STRAIGHT:
        return SectorPosition.LOWER_LEFT_STRAIGHT;
      case PunchType.RIGHT_STRAIGHT:
        return SectorPosition.LOWER_RIGHT_STRAIGHT;
      case PunchType.LEFT_HOOK:
        return SectorPosition.LEFT_LOWER;
      case PunchType.RIGHT_HOOK:
        return SectorPosition.RIGHT_LOWER;
    }
  }
}

export function toSectorPosition(
  punch: CombinationPunch,
  fallbackLevel: PunchLevel = PunchLevel.UPPER
): SectorPosition {
  const validPositions = Object.values(SectorPosition) as string[];
  if (validPositions.includes(punch)) {
    return punch as SectorPosition;
  }
  return getSectorPosition(punch as PunchType, fallbackLevel);
}

export function togglePunchLevel(punch: CombinationPunch): SectorPosition {
  const punchType = toPunchType(punch);
  const currentLevel = getPunchLevel(punch);
  const nextLevel =
    currentLevel === PunchLevel.UPPER ? PunchLevel.LOWER : PunchLevel.UPPER;
  return getSectorPosition(punchType, nextLevel);
}

export function appendPunch(
  punches: readonly CombinationPunch[],
  punchType: PunchType,
  level: PunchLevel
): CombinationPunch[] {
  return [...punches, getSectorPosition(punchType, level)];
}

export function updatePunchAt(
  punches: readonly CombinationPunch[],
  index: number,
  position: SectorPosition
): CombinationPunch[] {
  const updated = [...punches];
  updated[index] = position;
  return updated;
}

export function togglePunchLevelAt(
  punches: readonly CombinationPunch[],
  index: number
): CombinationPunch[] {
  const updated = [...punches];
  updated[index] = togglePunchLevel(updated[index]);
  return updated;
}

export function removePunchAt(
  punches: readonly CombinationPunch[],
  index: number
): CombinationPunch[] {
  return punches.filter((_, i) => i !== index);
}

export function movePunch(
  punches: readonly CombinationPunch[],
  fromIndex: number,
  toIndex: number
): CombinationPunch[] {
  if (
    fromIndex < 0 ||
    fromIndex >= punches.length ||
    toIndex < 0 ||
    toIndex >= punches.length ||
    fromIndex === toIndex
  ) {
    return [...punches];
  }
  const updated = [...punches];
  const [item] = updated.splice(fromIndex, 1);
  updated.splice(toIndex, 0, item);
  return updated;
}
