import { PunchType, SectorPosition } from '../model/types';

export function getPunchType(position: SectorPosition): PunchType {
  switch (position) {
    case SectorPosition.LEFT_UPPER:
    case SectorPosition.LEFT_LOWER:
      return PunchType.LEFT_HOOK;
    case SectorPosition.RIGHT_UPPER:
    case SectorPosition.RIGHT_LOWER:
      return PunchType.RIGHT_HOOK;
    case SectorPosition.UPPER_LEFT_STRAIGHT:
    case SectorPosition.LOWER_LEFT_STRAIGHT:
      return PunchType.LEFT_STRAIGHT;
    case SectorPosition.UPPER_RIGHT_STRAIGHT:
    case SectorPosition.LOWER_RIGHT_STRAIGHT:
      return PunchType.RIGHT_STRAIGHT;
  }
}

export function toPunchType(punch: SectorPosition | PunchType): PunchType {
  const punchTypes = Object.values(PunchType);
  if (punchTypes.includes(punch as PunchType)) {
    return punch as PunchType;
  }
  return getPunchType(punch as SectorPosition);
}
