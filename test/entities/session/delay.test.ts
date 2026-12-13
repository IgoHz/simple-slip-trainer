import {
  calculateInterSequenceDelayMs,
  clampAdaptiveMultiplier,
  clampSequenceDelayMs,
  DEFAULT_MODE_SEQUENCE_DELAYS,
  MAX_ADAPTIVE_MULTIPLIER,
  MAX_SEQUENCE_DELAY_MS,
  MIN_ADAPTIVE_MULTIPLIER,
  MIN_SEQUENCE_DELAY_MS,
  normalizeModeSequenceDelays,
  normalizeSequenceDelayConfig,
  SequenceDelayConfig,
  TrainingMode
} from '@/entities/session';

describe('inter-sequence delay calculation', () => {
  it('returns exact fixed delay regardless of training tempo', () => {
    const config: SequenceDelayConfig = {
      strategy: 'fixed',
      fixedDelayMs: 1200,
      adaptiveMultiplier: 1.5
    };

    expect(calculateInterSequenceDelayMs(60, config)).toBe(1200);
    expect(calculateInterSequenceDelayMs(120, config)).toBe(1200);
    expect(calculateInterSequenceDelayMs(240, config)).toBe(1200);
  });

  it('increases adaptive delay when tempo slows and decreases when tempo speeds up', () => {
    const config: SequenceDelayConfig = {
      strategy: 'adaptive',
      fixedDelayMs: 1200,
      adaptiveMultiplier: 1
    };

    const slowDelay = calculateInterSequenceDelayMs(60, config); // 2000ms
    const normalDelay = calculateInterSequenceDelayMs(120, config); // 1000ms
    const fastDelay = calculateInterSequenceDelayMs(240, config); // 500ms

    expect(slowDelay).toBe(2000);
    expect(normalDelay).toBe(1000);
    expect(fastDelay).toBe(500);
    expect(slowDelay).toBeGreaterThan(normalDelay);
    expect(normalDelay).toBeGreaterThan(fastDelay);
  });

  it('scales adaptive delay using adaptiveMultiplier', () => {
    const config: SequenceDelayConfig = {
      strategy: 'adaptive',
      fixedDelayMs: 1000,
      adaptiveMultiplier: 1.5
    };

    // rate 150 => baseIntervalMs = 800ms => 800 * 1.5 = 1200ms
    expect(calculateInterSequenceDelayMs(150, config)).toBe(1200);

    // rate 150 with 0.5 multiplier => 400ms
    expect(
      calculateInterSequenceDelayMs(150, {
        ...config,
        adaptiveMultiplier: 0.5
      })
    ).toBe(400);
  });

  it('clamps fixed and adaptive delays to valid min/max bounds', () => {
    expect(
      calculateInterSequenceDelayMs(60, {
        strategy: 'fixed',
        fixedDelayMs: 10,
        adaptiveMultiplier: 1
      })
    ).toBe(MIN_SEQUENCE_DELAY_MS);

    expect(
      calculateInterSequenceDelayMs(60, {
        strategy: 'fixed',
        fixedDelayMs: 999999,
        adaptiveMultiplier: 1
      })
    ).toBe(MAX_SEQUENCE_DELAY_MS);

    // Very fast tempo clamped to min delay
    expect(
      calculateInterSequenceDelayMs(10000, {
        strategy: 'adaptive',
        fixedDelayMs: 1000,
        adaptiveMultiplier: 0.25
      })
    ).toBe(MIN_SEQUENCE_DELAY_MS);

    // Slow tempo with max multiplier still respects MAX_SEQUENCE_DELAY_MS
    expect(
      calculateInterSequenceDelayMs(10, {
        strategy: 'adaptive',
        fixedDelayMs: 1000,
        adaptiveMultiplier: MAX_ADAPTIVE_MULTIPLIER
      })
    ).toBe(MAX_SEQUENCE_DELAY_MS);
  });

  it('clamps invalid or non-finite delay and multiplier inputs safely', () => {
    expect(clampSequenceDelayMs(Number.NaN)).toBe(MIN_SEQUENCE_DELAY_MS);
    expect(clampSequenceDelayMs(-100)).toBe(MIN_SEQUENCE_DELAY_MS);
    expect(clampSequenceDelayMs(50000)).toBe(MAX_SEQUENCE_DELAY_MS);

    expect(clampAdaptiveMultiplier(Number.NaN)).toBe(1);
    expect(clampAdaptiveMultiplier(0.01)).toBe(MIN_ADAPTIVE_MULTIPLIER);
    expect(clampAdaptiveMultiplier(10)).toBe(MAX_ADAPTIVE_MULTIPLIER);
  });

  it('normalizes malformed individual and mode-level delay configurations', () => {
    const fallback = DEFAULT_MODE_SEQUENCE_DELAYS[TrainingMode.COMBINATIONS];
    expect(normalizeSequenceDelayConfig(null, fallback)).toEqual(fallback);
    expect(
      normalizeSequenceDelayConfig(
        {
          strategy: 'invalid',
          fixedDelayMs: 'not-a-number',
          adaptiveMultiplier: 99
        },
        fallback
      )
    ).toEqual({
      strategy: fallback.strategy,
      fixedDelayMs: fallback.fixedDelayMs,
      adaptiveMultiplier: MAX_ADAPTIVE_MULTIPLIER
    });

    const normalized = normalizeModeSequenceDelays({
      [TrainingMode.RANDOM_SINGLES]: {
        strategy: 'fixed',
        fixedDelayMs: 750,
        adaptiveMultiplier: 0.75
      },
      [TrainingMode.MIXED]: 'corrupted'
    });

    expect(normalized[TrainingMode.RANDOM_SINGLES]).toEqual({
      strategy: 'fixed',
      fixedDelayMs: 750,
      adaptiveMultiplier: 0.75
    });
    expect(normalized[TrainingMode.COMBINATIONS]).toEqual(
      DEFAULT_MODE_SEQUENCE_DELAYS[TrainingMode.COMBINATIONS]
    );
    expect(normalized[TrainingMode.MIXED]).toEqual(
      DEFAULT_MODE_SEQUENCE_DELAYS[TrainingMode.MIXED]
    );
  });
});
