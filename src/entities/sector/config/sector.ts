import { PunchType, SectorPosition } from '../model/types';

export const config: SectorPosition[] = [
  SectorPosition.LEFT_UPPER,
  SectorPosition.RIGHT_UPPER,
  SectorPosition.LEFT_LOWER,
  SectorPosition.RIGHT_LOWER,
  SectorPosition.UPPER_LEFT_STRAIGHT,
  SectorPosition.UPPER_RIGHT_STRAIGHT,
  SectorPosition.LOWER_LEFT_STRAIGHT,
  SectorPosition.LOWER_RIGHT_STRAIGHT
];

export const PUNCH_TYPE_TO_POSITIONS: Record<
  PunchType,
  readonly SectorPosition[]
> = {
  [PunchType.LEFT_HOOK]: [SectorPosition.LEFT_UPPER, SectorPosition.LEFT_LOWER],
  [PunchType.RIGHT_HOOK]: [
    SectorPosition.RIGHT_UPPER,
    SectorPosition.RIGHT_LOWER
  ],
  [PunchType.LEFT_STRAIGHT]: [
    SectorPosition.UPPER_LEFT_STRAIGHT,
    SectorPosition.LOWER_LEFT_STRAIGHT
  ],
  [PunchType.RIGHT_STRAIGHT]: [
    SectorPosition.UPPER_RIGHT_STRAIGHT,
    SectorPosition.LOWER_RIGHT_STRAIGHT
  ]
};
