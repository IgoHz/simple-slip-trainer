import {
  ADAPTIVE_MULTIPLIER_STEP,
  MAX_ADAPTIVE_MULTIPLIER,
  MAX_SEQUENCE_DELAY_MS,
  MIN_ADAPTIVE_MULTIPLIER,
  MIN_SEQUENCE_DELAY_MS,
  SEQUENCE_DELAY_STEP_MS
} from '@/entities/session';

export interface SequenceDelayLimits {
  minFixedMs: number;
  maxFixedMs: number;
  fixedStepMs: number;
  minMultiplier: number;
  maxMultiplier: number;
  multiplierStep: number;
}

export const SEQUENCE_DELAY_LIMITS: SequenceDelayLimits = {
  minFixedMs: MIN_SEQUENCE_DELAY_MS,
  maxFixedMs: MAX_SEQUENCE_DELAY_MS,
  fixedStepMs: SEQUENCE_DELAY_STEP_MS,
  minMultiplier: MIN_ADAPTIVE_MULTIPLIER,
  maxMultiplier: MAX_ADAPTIVE_MULTIPLIER,
  multiplierStep: ADAPTIVE_MULTIPLIER_STEP
};
