import { SectorPosition } from '@/entities/sector';

export const COMBINATION_FORM_MAX_NAME_LENGTH = 40;

export const DEFAULT_INITIAL_PUNCHES: readonly SectorPosition[] = [
  SectorPosition.UPPER_LEFT_STRAIGHT,
  SectorPosition.UPPER_RIGHT_STRAIGHT
];
