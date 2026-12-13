import {
  ModeSequenceDelays,
  SequenceDelayConfig,
  TrainingMode
} from '../model/types';

export const MIN_SEQUENCE_DELAY_MS = 100;
export const MAX_SEQUENCE_DELAY_MS = 10000;
export const SEQUENCE_DELAY_STEP_MS = 100;

export const MIN_ADAPTIVE_MULTIPLIER = 0.25;
export const MAX_ADAPTIVE_MULTIPLIER = 3;
export const ADAPTIVE_MULTIPLIER_STEP = 0.25;

export const DEFAULT_MODE_SEQUENCE_DELAYS: Readonly<ModeSequenceDelays> = {
  [TrainingMode.RANDOM_SINGLES]: {
    strategy: 'adaptive',
    fixedDelayMs: 1000,
    adaptiveMultiplier: 0.5
  },
  [TrainingMode.COMBINATIONS]: {
    strategy: 'adaptive',
    fixedDelayMs: 1500,
    adaptiveMultiplier: 1
  },
  [TrainingMode.MIXED]: {
    strategy: 'adaptive',
    fixedDelayMs: 1200,
    adaptiveMultiplier: 1
  }
};

export function createDefaultModeSequenceDelays(): ModeSequenceDelays {
  return {
    [TrainingMode.RANDOM_SINGLES]: {
      ...DEFAULT_MODE_SEQUENCE_DELAYS[TrainingMode.RANDOM_SINGLES]
    },
    [TrainingMode.COMBINATIONS]: {
      ...DEFAULT_MODE_SEQUENCE_DELAYS[TrainingMode.COMBINATIONS]
    },
    [TrainingMode.MIXED]: {
      ...DEFAULT_MODE_SEQUENCE_DELAYS[TrainingMode.MIXED]
    }
  };
}

export function getDefaultSequenceDelay(
  mode: TrainingMode
): SequenceDelayConfig {
  return { ...DEFAULT_MODE_SEQUENCE_DELAYS[mode] };
}
