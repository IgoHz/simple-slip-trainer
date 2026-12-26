'use client';

import { memo } from 'react';
import clsx from 'clsx';
import { Button, Icon, Input, Slider } from '@/shared/ui';
import { useSequenceDelayViewModel } from '../model/use-sequence-delay-view-model';
import styles from './sequence-delay-control.module.css';

export interface SequenceDelayControlProps {
  className?: string;
}

export function SequenceDelayControl({ className }: SequenceDelayControlProps) {
  const {
    panelId,
    triggerRef,
    panelRef,
    isOpen,
    popoverStyle,
    modeLabel,
    strategy,
    summaryLabel,
    baseIntervalMs,
    calculatedDelayMs,
    fixedInputValue,
    adaptiveMultiplier,
    isAtMinFixed,
    isAtMaxFixed,
    limits,
    togglePopover,
    closePopover,
    setStrategy,
    decrementFixedDelay,
    incrementFixedDelay,
    handleFixedInputChange,
    commitFixedDraft,
    handleFixedInputKeyDown,
    handleMultiplierChange
  } = useSequenceDelayViewModel();

  return (
    <div
      className={clsx(styles.delayRoot, className)}
      role="group"
      aria-label="Inter-sequence delay"
    >
      <div className={styles.triggerRow}>
        <span className="text-sm whitespace-nowrap">Delay:</span>
        <Button
          ref={triggerRef}
          className={clsx(
            'min-h-control gap-1.5 !px-1.5 !py-1 !text-xs !leading-4 whitespace-nowrap',
            isOpen && '!border-border-strong'
          )}
          aria-label={`Configure inter-sequence delay for ${modeLabel} mode`}
          aria-expanded={isOpen}
          aria-controls={panelId}
          icon={<Icon iconName={isOpen ? 'collapse' : 'expand'} />}
          label={summaryLabel}
          onClick={togglePopover}
        />
      </div>

      <div
        id={panelId}
        ref={panelRef}
        data-open={isOpen}
        style={popoverStyle}
        role="region"
        aria-label="Inter-sequence delay settings"
        className={styles.panel}
      >
        <div className={styles.panelHeader}>
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="text-xs font-bold uppercase tracking-wider truncate">
              Delay
            </span>
            <span
              className="text-xs text-text-secondary uppercase"
              data-testid="delay-active-mode"
            >
              ({modeLabel})
            </span>
          </div>
          <Button
            className={clsx(styles.closeButton, '!p-0.5 !text-xs')}
            icon={<Icon iconName="close" />}
            aria-label="Close delay settings"
            onClick={closePopover}
          />
        </div>

        <div
          className="flex items-center justify-between gap-2"
          role="group"
          aria-label="Delay strategy"
        >
          <span className="text-xs text-text-secondary">Strategy:</span>
          <div className="flex items-center gap-1">
            <Button
              className={clsx(
                'min-h-control',
                '!px-2 !py-1',
                '!text-xs !leading-4',
                'aria-[pressed=true]:!bg-control-active',
                'aria-[pressed=true]:!border-control-active',
                'aria-[pressed=true]:!text-control-active-text'
              )}
              aria-label="Adaptive delay strategy"
              aria-pressed={strategy === 'adaptive'}
              label="Adaptive"
              onClick={() => setStrategy('adaptive')}
            />
            <Button
              className={clsx(
                'min-h-control',
                '!px-2 !py-1',
                '!text-xs !leading-4',
                'aria-[pressed=true]:!bg-control-active',
                'aria-[pressed=true]:!border-control-active',
                'aria-[pressed=true]:!text-control-active-text'
              )}
              aria-label="Fixed delay strategy"
              aria-pressed={strategy === 'fixed'}
              label="Fixed"
              onClick={() => setStrategy('fixed')}
            />
          </div>
        </div>

        {strategy === 'fixed' ? (
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs text-text-secondary">Recovery:</span>
              <div className="flex flex-nowrap items-center gap-1">
                <Button
                  className="min-h-control min-w-control !text-xs"
                  label={`-${limits.fixedStepMs}`}
                  aria-label="Decrease fixed delay"
                  disabled={isAtMinFixed}
                  onClick={decrementFixedDelay}
                />
                <Input
                  className="w-16 min-w-0 text-center"
                  aria-label="Fixed delay in milliseconds"
                  inputMode="numeric"
                  min={limits.minFixedMs}
                  max={limits.maxFixedMs}
                  value={fixedInputValue}
                  onChange={handleFixedInputChange}
                  onBlur={commitFixedDraft}
                  onKeyDown={handleFixedInputKeyDown}
                />
                <Button
                  className="min-h-control min-w-control !text-xs"
                  label={`+${limits.fixedStepMs}`}
                  aria-label="Increase fixed delay"
                  disabled={isAtMaxFixed}
                  onClick={incrementFixedDelay}
                />
                <span className="text-xs text-text-secondary">ms</span>
              </div>
            </div>
            <span className="text-xs text-text-secondary">
              Fixed wait ({limits.minFixedMs}–{limits.maxFixedMs} ms)
            </span>
          </div>
        ) : (
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs text-text-secondary">Multiplier:</span>
              <div className={styles.sliderWrap}>
                <Slider
                  min={limits.minMultiplier}
                  max={limits.maxMultiplier}
                  step={limits.multiplierStep}
                  value={adaptiveMultiplier}
                  aria-label="Adaptive delay multiplier"
                  onChange={handleMultiplierChange}
                  className={styles.mobileSlider}
                />
                <span
                  className="text-xs font-bold w-10 text-right whitespace-nowrap"
                  data-testid="adaptive-multiplier-value"
                >
                  ×{adaptiveMultiplier}
                </span>
              </div>
            </div>
            <div
              className="text-xs text-text-secondary"
              data-testid="adaptive-delay-preview"
            >
              Tempo: {baseIntervalMs} ms · Recovery: {calculatedDelayMs} ms
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default memo(SequenceDelayControl);
