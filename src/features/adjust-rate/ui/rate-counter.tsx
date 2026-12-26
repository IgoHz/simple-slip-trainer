'use client';

import clsx from 'clsx';
import { Button, Input } from '@/shared/ui';
import { useRateCounterViewModel } from '../model/use-rate-counter-view-model';

export interface RateCounterProps {
  className?: string;
}

export default function RateCounter({ className }: RateCounterProps) {
  const {
    displayValue,
    minValue,
    step,
    isLoading,
    isDisabled,
    isDecrementDisabled,
    handleInputChange,
    handleInputBlur,
    decrement,
    increment
  } = useRateCounterViewModel();

  return (
    <div
      className={clsx('flex flex-nowrap items-center gap-1', className)}
      role="group"
      aria-label="Training rate"
    >
      <span className="text-sm">Rate:</span>
      <Button
        className="min-h-control min-w-control"
        label={`-${step}`}
        disabled={isDecrementDisabled}
        onClick={decrement}
      />
      <Input
        className="w-16 min-w-0 text-center"
        aria-label="Rate counter input"
        min={minValue}
        value={displayValue}
        disabled={isDisabled}
        isLoading={isLoading}
        onChange={handleInputChange}
        onBlur={handleInputBlur}
      />
      <Button
        className="min-h-control min-w-control"
        label={`+${step}`}
        disabled={isDisabled}
        onClick={increment}
      />
    </div>
  );
}
