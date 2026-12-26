export enum SectorPosition {
  LEFT_UPPER = 'leftUpper',
  LEFT_LOWER = 'leftLower',
  RIGHT_UPPER = 'rightUpper',
  RIGHT_LOWER = 'rightLower',
  UPPER_LEFT_STRAIGHT = 'upperLeftStraight',
  UPPER_RIGHT_STRAIGHT = 'upperRightStraight',
  LOWER_LEFT_STRAIGHT = 'lowerLeftStraight',
  LOWER_RIGHT_STRAIGHT = 'lowerRightStraight'
}

export enum PunchType {
  LEFT_HOOK = 'leftHook',
  RIGHT_HOOK = 'rightHook',
  LEFT_STRAIGHT = 'leftStraight',
  RIGHT_STRAIGHT = 'rightStraight'
}

export enum SectorDisplayType {
  DEFAULT = 'default',
  ANIMATED = 'animated',
  PAUSED = 'paused'
}

export interface ISectorManager {
  readonly index: number;
  readonly repeatCount: number;
}
