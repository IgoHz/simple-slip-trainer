import { RATE_COUNTER_MIN_VALUE } from '../config/rate';

export function calcRateCoeficient(rate: number | undefined): number {
  return RATE_COUNTER_MIN_VALUE / (rate ?? RATE_COUNTER_MIN_VALUE);
}

/**
 * Converts the training rate into the base tempo interval in milliseconds
 * used by the playback scheduler and adaptive recovery calculation.
 */
export function getBaseTempoIntervalMs(rate: number | undefined): number {
  const safeRate =
    typeof rate === 'number' && Number.isFinite(rate) && rate > 0
      ? rate
      : RATE_COUNTER_MIN_VALUE;
  return Math.max(50, Math.round(calcRateCoeficient(safeRate) * 2 * 1000));
}
