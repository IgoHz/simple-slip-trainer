import {
  createDefaultModeSequenceDelays,
  DEFAULT_MODE_SEQUENCE_DELAYS,
  MAX_ADAPTIVE_MULTIPLIER,
  MAX_SEQUENCE_DELAY_MS,
  MIN_ADAPTIVE_MULTIPLIER,
  MIN_SEQUENCE_DELAY_MS
} from '../config/delay';
import {
  DelayStrategy,
  ModeSequenceDelays,
  SequenceDelayConfig,
  TrainingMode
} from '../model/types';
import { getBaseTempoIntervalMs } from './rate';

const VALID_STRATEGIES: ReadonlySet<DelayStrategy> = new Set([
  'fixed',
  'adaptive'
]);

export function clampSequenceDelayMs(delayMs: number): number {
  if (!Number.isFinite(delayMs)) {
    return MIN_SEQUENCE_DELAY_MS;
  }
  return Math.min(
    MAX_SEQUENCE_DELAY_MS,
    Math.max(MIN_SEQUENCE_DELAY_MS, Math.round(delayMs))
  );
}

export function clampAdaptiveMultiplier(multiplier: number): number {
  if (!Number.isFinite(multiplier)) {
    return 1;
  }
  const clamped = Math.min(
    MAX_ADAPTIVE_MULTIPLIER,
    Math.max(MIN_ADAPTIVE_MULTIPLIER, multiplier)
  );
  return Math.round(clamped * 100) / 100;
}

export function normalizeSequenceDelayConfig(
  raw: unknown,
  fallback: SequenceDelayConfig
): SequenceDelayConfig {
  if (!raw || typeof raw !== 'object') {
    return { ...fallback };
  }

  const candidate = raw as Record<string, unknown>;

  const strategy: DelayStrategy =
    typeof candidate.strategy === 'string' &&
    VALID_STRATEGIES.has(candidate.strategy as DelayStrategy)
      ? (candidate.strategy as DelayStrategy)
      : fallback.strategy;

  const fixedDelayMs =
    typeof candidate.fixedDelayMs === 'number' &&
    Number.isFinite(candidate.fixedDelayMs)
      ? clampSequenceDelayMs(candidate.fixedDelayMs)
      : fallback.fixedDelayMs;

  const adaptiveMultiplier =
    typeof candidate.adaptiveMultiplier === 'number' &&
    Number.isFinite(candidate.adaptiveMultiplier)
      ? clampAdaptiveMultiplier(candidate.adaptiveMultiplier)
      : fallback.adaptiveMultiplier;

  return {
    strategy,
    fixedDelayMs,
    adaptiveMultiplier
  };
}

export function normalizeModeSequenceDelays(raw: unknown): ModeSequenceDelays {
  const defaults = createDefaultModeSequenceDelays();
  if (!raw || typeof raw !== 'object') {
    return defaults;
  }

  const candidate = raw as Record<string, unknown>;
  return {
    [TrainingMode.RANDOM_SINGLES]: normalizeSequenceDelayConfig(
      candidate[TrainingMode.RANDOM_SINGLES],
      DEFAULT_MODE_SEQUENCE_DELAYS[TrainingMode.RANDOM_SINGLES]
    ),
    [TrainingMode.COMBINATIONS]: normalizeSequenceDelayConfig(
      candidate[TrainingMode.COMBINATIONS],
      DEFAULT_MODE_SEQUENCE_DELAYS[TrainingMode.COMBINATIONS]
    ),
    [TrainingMode.MIXED]: normalizeSequenceDelayConfig(
      candidate[TrainingMode.MIXED],
      DEFAULT_MODE_SEQUENCE_DELAYS[TrainingMode.MIXED]
    )
  };
}

/**
 * Calculates the effective inter-sequence delay in milliseconds for the given
 * training rate and delay configuration.
 */
export function calculateInterSequenceDelayMs(
  rate: number | undefined,
  config: SequenceDelayConfig
): number {
  if (config.strategy === 'fixed') {
    return clampSequenceDelayMs(config.fixedDelayMs);
  }

  const baseIntervalMs = getBaseTempoIntervalMs(rate);
  const multiplier = clampAdaptiveMultiplier(config.adaptiveMultiplier);
  return clampSequenceDelayMs(baseIntervalMs * multiplier);
}
