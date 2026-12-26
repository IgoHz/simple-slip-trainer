'use client';

import { ChangeEvent, useCallback } from 'react';
import { assertValue, useStoreAsync } from '@/shared/lib';
import {
  RATE_COUNTER_AMPLIFIER_VALUE,
  RATE_COUNTER_MIN_VALUE,
  isPlayingSelector,
  rateSelector,
  setRateSelector,
  useSessionStore
} from '@/entities/session';

export interface RateCounterViewModel {
  displayValue: number;
  minValue: number;
  step: number;
  isLoading: boolean;
  isDisabled: boolean;
  isDecrementDisabled: boolean;
  handleInputChange: (event: ChangeEvent<HTMLInputElement>) => void;
  handleInputBlur: () => void;
  decrement: () => void;
  increment: () => void;
}

export function useRateCounterViewModel(): RateCounterViewModel {
  const rate = useStoreAsync(useSessionStore, rateSelector);
  const isPlaying = useSessionStore(isPlayingSelector);
  const setRate = useSessionStore(setRateSelector);

  const isLoading = typeof rate === 'undefined';
  const isDisabled = isPlaying || isLoading;
  const isDecrementDisabled = isDisabled || rate <= RATE_COUNTER_MIN_VALUE;

  const handleInputChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      if (/\D/.test(event.target.value)) {
        return;
      }
      setRate(+event.target.value);
    },
    [setRate]
  );

  const handleInputBlur = useCallback(() => {
    assertValue(rate, 'rate');
    if (rate < RATE_COUNTER_MIN_VALUE) {
      setRate(RATE_COUNTER_MIN_VALUE);
    }
  }, [rate, setRate]);

  const decrement = useCallback(() => {
    assertValue(rate, 'rate');
    setRate(rate - RATE_COUNTER_AMPLIFIER_VALUE);
  }, [rate, setRate]);

  const increment = useCallback(() => {
    assertValue(rate, 'rate');
    setRate(rate + RATE_COUNTER_AMPLIFIER_VALUE);
  }, [rate, setRate]);

  return {
    displayValue: rate ?? RATE_COUNTER_MIN_VALUE,
    minValue: RATE_COUNTER_MIN_VALUE,
    step: RATE_COUNTER_AMPLIFIER_VALUE,
    isLoading,
    isDisabled,
    isDecrementDisabled,
    handleInputChange,
    handleInputBlur,
    decrement,
    increment
  };
}
