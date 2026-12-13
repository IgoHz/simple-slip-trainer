import {
  calcRateCoeficient,
  getBaseTempoIntervalMs,
  RATE_COUNTER_MIN_VALUE
} from '@/entities/session';

describe('calcRateCoeficient', () => {
  it('returns 1 when rate is undefined', () => {
    expect(calcRateCoeficient(undefined)).toBe(1);
  });

  it('returns 1 when rate is RATE_COUNTER_MIN_VALUE', () => {
    expect(calcRateCoeficient(RATE_COUNTER_MIN_VALUE)).toBe(1);
  });

  it('calculates correct coefficient for other rates', () => {
    expect(calcRateCoeficient(RATE_COUNTER_MIN_VALUE * 2)).toBe(0.5);
    expect(calcRateCoeficient(RATE_COUNTER_MIN_VALUE / 2)).toBe(2);
  });
});

describe('getBaseTempoIntervalMs', () => {
  it('returns 2000ms for default/minimum rate (60)', () => {
    expect(getBaseTempoIntervalMs(60)).toBe(2000);
    expect(getBaseTempoIntervalMs(undefined)).toBe(2000);
  });

  it('falls back to default rate for non-positive or non-finite values', () => {
    expect(getBaseTempoIntervalMs(0)).toBe(2000);
    expect(getBaseTempoIntervalMs(-10)).toBe(2000);
    expect(getBaseTempoIntervalMs(Number.NaN)).toBe(2000);
  });

  it('scales inversely with training rate and respects 50ms minimum', () => {
    expect(getBaseTempoIntervalMs(120)).toBe(1000);
    expect(getBaseTempoIntervalMs(150)).toBe(800);
    expect(getBaseTempoIntervalMs(10000)).toBe(50);
  });
});
