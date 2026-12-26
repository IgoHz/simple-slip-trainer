import { PunchType, SectorPosition } from '@/entities/sector';

export const ALL_PUNCH_TYPES: readonly PunchType[] = [
  PunchType.LEFT_STRAIGHT,
  PunchType.RIGHT_STRAIGHT,
  PunchType.LEFT_HOOK,
  PunchType.RIGHT_HOOK
];

export const PUNCH_LABELS: Record<PunchType, string> = {
  [PunchType.LEFT_STRAIGHT]: 'Left Straight',
  [PunchType.RIGHT_STRAIGHT]: 'Right Straight',
  [PunchType.LEFT_HOOK]: 'Left Hook',
  [PunchType.RIGHT_HOOK]: 'Right Hook'
};

export const PUNCH_SHORT_LABELS: Record<PunchType, string> = {
  [PunchType.LEFT_STRAIGHT]: 'LS',
  [PunchType.RIGHT_STRAIGHT]: 'RS',
  [PunchType.LEFT_HOOK]: 'LH',
  [PunchType.RIGHT_HOOK]: 'RH'
};

export const HIGH_PUNCH_POSITIONS: readonly SectorPosition[] = [
  SectorPosition.UPPER_LEFT_STRAIGHT,
  SectorPosition.UPPER_RIGHT_STRAIGHT,
  SectorPosition.LEFT_UPPER,
  SectorPosition.RIGHT_UPPER
];

export const LOW_PUNCH_POSITIONS: readonly SectorPosition[] = [
  SectorPosition.LOWER_LEFT_STRAIGHT,
  SectorPosition.LOWER_RIGHT_STRAIGHT,
  SectorPosition.LEFT_LOWER,
  SectorPosition.RIGHT_LOWER
];

export const ALL_PUNCH_POSITIONS: readonly SectorPosition[] = [
  ...HIGH_PUNCH_POSITIONS,
  ...LOW_PUNCH_POSITIONS
];

export const PUNCH_POSITION_LABELS: Record<SectorPosition, string> = {
  [SectorPosition.UPPER_LEFT_STRAIGHT]: 'Upper Left Straight',
  [SectorPosition.UPPER_RIGHT_STRAIGHT]: 'Upper Right Straight',
  [SectorPosition.LEFT_UPPER]: 'Upper Left Hook',
  [SectorPosition.RIGHT_UPPER]: 'Upper Right Hook',
  [SectorPosition.LOWER_LEFT_STRAIGHT]: 'Lower Left Straight',
  [SectorPosition.LOWER_RIGHT_STRAIGHT]: 'Lower Right Straight',
  [SectorPosition.LEFT_LOWER]: 'Lower Left Hook',
  [SectorPosition.RIGHT_LOWER]: 'Lower Right Hook'
};
