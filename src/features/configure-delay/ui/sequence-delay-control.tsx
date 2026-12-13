'use client';

import {
  ChangeEvent,
  CSSProperties,
  KeyboardEvent,
  memo,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState
} from 'react';
import clsx from 'clsx';
import { Button, Icon, Input, Slider } from '@/shared/ui';
import { useStoreAsync } from '@/shared/lib';
import {
  ADAPTIVE_MULTIPLIER_STEP,
  calculateInterSequenceDelayMs,
  clampAdaptiveMultiplier,
  clampSequenceDelayMs,
  DEFAULT_MODE_SEQUENCE_DELAYS,
  DelayStrategy,
  getBaseTempoIntervalMs,
  MAX_ADAPTIVE_MULTIPLIER,
  MAX_SEQUENCE_DELAY_MS,
  MIN_ADAPTIVE_MULTIPLIER,
  MIN_SEQUENCE_DELAY_MS,
  modeSelector,
  rateSelector,
  SEQUENCE_DELAY_STEP_MS,
  sequenceDelaysSelector,
  setSequenceDelaySelector,
  TrainingMode,
  useSessionStore
} from '@/entities/session';
import styles from './sequence-delay-control.module.css';

export interface SequenceDelayControlProps {
  className?: string;
}

const MODE_LABELS: Record<TrainingMode, string> = {
  [TrainingMode.RANDOM_SINGLES]: 'Singles',
  [TrainingMode.COMBINATIONS]: 'Combos',
  [TrainingMode.MIXED]: 'Mixed'
};

export function SequenceDelayControl({ className }: SequenceDelayControlProps) {
  const mode =
    useStoreAsync(useSessionStore, modeSelector) ?? TrainingMode.RANDOM_SINGLES;
  const rate = useStoreAsync(useSessionStore, rateSelector);
  const sequenceDelays = useStoreAsync(useSessionStore, sequenceDelaysSelector);
  const setSequenceDelay = useSessionStore(setSequenceDelaySelector);

  const [isOpen, setIsOpen] = useState(false);
  const [coords, setCoords] = useState<{
    top: number;
    left: number;
    width: number;
  } | null>(null);
  const [fixedDraftState, setFixedDraftState] = useState<{
    mode: TrainingMode;
    value: string;
  } | null>(null);

  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const panelId = useId();

  const activeConfig =
    sequenceDelays?.[mode] ?? DEFAULT_MODE_SEQUENCE_DELAYS[mode];
  const baseIntervalMs = getBaseTempoIntervalMs(rate);
  const calculatedDelayMs = calculateInterSequenceDelayMs(rate, activeConfig);

  const fixedInputValue =
    fixedDraftState && fixedDraftState.mode === mode
      ? fixedDraftState.value
      : String(activeConfig.fixedDelayMs);

  const calculateCoords = useCallback(() => {
    if (!triggerRef.current) return null;
    const rect = triggerRef.current.getBoundingClientRect();
    const panelWidth = Math.min(320, window.innerWidth - 16);
    const spaceBelow = window.innerHeight - rect.bottom;
    const estimatedHeight = 200;
    const showAbove = spaceBelow < estimatedHeight && rect.top > spaceBelow;
    const top = showAbove
      ? Math.max(8, rect.top - estimatedHeight - 4)
      : rect.bottom + 4;

    let left = rect.right - panelWidth;
    if (left < 8) {
      left = Math.max(8, rect.left);
    }
    if (left + panelWidth > window.innerWidth - 8) {
      left = Math.max(8, window.innerWidth - panelWidth - 8);
    }

    return { top, left, width: panelWidth };
  }, []);

  const updatePosition = useCallback(() => {
    const nextCoords = calculateCoords();
    if (nextCoords) {
      setCoords(nextCoords);
    }
  }, [calculateCoords]);

  const handleToggle = useCallback(() => {
    setIsOpen((prev) => {
      const next = !prev;
      if (next) {
        setCoords(calculateCoords());
      } else {
        setCoords(null);
      }
      return next;
    });
  }, [calculateCoords]);

  const handleClose = useCallback(() => {
    setIsOpen(false);
    setCoords(null);
  }, []);

  useEffect(() => {
    if (!isOpen) {
      setCoords(null);
      return;
    }

    updatePosition();

    window.addEventListener('scroll', updatePosition, true);
    window.addEventListener('resize', updatePosition);

    const handlePointerDown = (e: MouseEvent | TouchEvent) => {
      const target = e.target as Node;
      if (
        triggerRef.current?.contains(target) ||
        panelRef.current?.contains(target)
      ) {
        return;
      }
      handleClose();
    };

    const handleKeyDown = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        handleClose();
        triggerRef.current?.focus();
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('touchstart', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('scroll', updatePosition, true);
      window.removeEventListener('resize', updatePosition);
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('touchstart', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, updatePosition, handleClose]);

  const handleStrategyChange = useCallback(
    (strategy: DelayStrategy) => {
      setFixedDraftState(null);
      setSequenceDelay(mode, { strategy });
    },
    [mode, setSequenceDelay]
  );

  const handleFixedDecrement = useCallback(() => {
    setFixedDraftState(null);
    setSequenceDelay(mode, {
      fixedDelayMs: clampSequenceDelayMs(
        activeConfig.fixedDelayMs - SEQUENCE_DELAY_STEP_MS
      )
    });
  }, [activeConfig.fixedDelayMs, mode, setSequenceDelay]);

  const handleFixedIncrement = useCallback(() => {
    setFixedDraftState(null);
    setSequenceDelay(mode, {
      fixedDelayMs: clampSequenceDelayMs(
        activeConfig.fixedDelayMs + SEQUENCE_DELAY_STEP_MS
      )
    });
  }, [activeConfig.fixedDelayMs, mode, setSequenceDelay]);

  const handleFixedInputChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      const nextValue = event.target.value;
      if (!/^\d*$/.test(nextValue)) {
        return;
      }
      setFixedDraftState({ mode, value: nextValue });

      if (nextValue !== '') {
        const parsed = Number(nextValue);
        if (
          parsed >= MIN_SEQUENCE_DELAY_MS &&
          parsed <= MAX_SEQUENCE_DELAY_MS
        ) {
          setSequenceDelay(mode, { fixedDelayMs: parsed });
        }
      }
    },
    [mode, setSequenceDelay]
  );

  const commitFixedDraft = useCallback(() => {
    if (!fixedDraftState || fixedDraftState.mode !== mode) {
      return;
    }
    const parsed =
      fixedDraftState.value === ''
        ? activeConfig.fixedDelayMs
        : Number(fixedDraftState.value);
    setSequenceDelay(mode, {
      fixedDelayMs: clampSequenceDelayMs(parsed)
    });
    setFixedDraftState(null);
  }, [activeConfig.fixedDelayMs, fixedDraftState, mode, setSequenceDelay]);

  const handleFixedInputKeyDown = useCallback(
    (event: KeyboardEvent<HTMLInputElement>) => {
      if (event.key === 'Enter') {
        commitFixedDraft();
      }
    },
    [commitFixedDraft]
  );

  const handleMultiplierChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      const parsed = Number(event.target.value);
      setSequenceDelay(mode, {
        adaptiveMultiplier: clampAdaptiveMultiplier(parsed)
      });
    },
    [mode, setSequenceDelay]
  );

  const summaryLabel =
    activeConfig.strategy === 'fixed'
      ? `${activeConfig.fixedDelayMs}ms`
      : `×${activeConfig.adaptiveMultiplier} (${calculatedDelayMs}ms)`;

  const popoverStyle: CSSProperties | undefined =
    isOpen && coords
      ? {
          top: `${coords.top}px`,
          left: `${coords.left}px`,
          width: `${coords.width}px`
        }
      : undefined;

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
          aria-label={`Configure inter-sequence delay for ${MODE_LABELS[mode]} mode`}
          aria-expanded={isOpen}
          aria-controls={panelId}
          icon={<Icon iconName={isOpen ? 'collapse' : 'expand'} />}
          label={summaryLabel}
          onClick={handleToggle}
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
              ({MODE_LABELS[mode]})
            </span>
          </div>
          <Button
            className={clsx(styles.closeButton, '!p-0.5 !text-xs')}
            icon={<Icon iconName="close" />}
            aria-label="Close delay settings"
            onClick={handleClose}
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
              aria-pressed={activeConfig.strategy === 'adaptive'}
              label="Adaptive"
              onClick={() => handleStrategyChange('adaptive')}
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
              aria-pressed={activeConfig.strategy === 'fixed'}
              label="Fixed"
              onClick={() => handleStrategyChange('fixed')}
            />
          </div>
        </div>

        {activeConfig.strategy === 'fixed' ? (
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs text-text-secondary">Recovery:</span>
              <div className="flex flex-nowrap items-center gap-1">
                <Button
                  className="min-h-control min-w-control !text-xs"
                  label={`-${SEQUENCE_DELAY_STEP_MS}`}
                  aria-label="Decrease fixed delay"
                  disabled={activeConfig.fixedDelayMs <= MIN_SEQUENCE_DELAY_MS}
                  onClick={handleFixedDecrement}
                />
                <Input
                  className="w-16 min-w-0 text-center"
                  aria-label="Fixed delay in milliseconds"
                  inputMode="numeric"
                  min={MIN_SEQUENCE_DELAY_MS}
                  max={MAX_SEQUENCE_DELAY_MS}
                  value={fixedInputValue}
                  onChange={handleFixedInputChange}
                  onBlur={commitFixedDraft}
                  onKeyDown={handleFixedInputKeyDown}
                />
                <Button
                  className="min-h-control min-w-control !text-xs"
                  label={`+${SEQUENCE_DELAY_STEP_MS}`}
                  aria-label="Increase fixed delay"
                  disabled={activeConfig.fixedDelayMs >= MAX_SEQUENCE_DELAY_MS}
                  onClick={handleFixedIncrement}
                />
                <span className="text-xs text-text-secondary">ms</span>
              </div>
            </div>
            <span className="text-xs text-text-secondary">
              Fixed wait ({MIN_SEQUENCE_DELAY_MS}–{MAX_SEQUENCE_DELAY_MS} ms)
            </span>
          </div>
        ) : (
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs text-text-secondary">Multiplier:</span>
              <div className={styles.sliderWrap}>
                <Slider
                  min={MIN_ADAPTIVE_MULTIPLIER}
                  max={MAX_ADAPTIVE_MULTIPLIER}
                  step={ADAPTIVE_MULTIPLIER_STEP}
                  value={activeConfig.adaptiveMultiplier}
                  aria-label="Adaptive delay multiplier"
                  onChange={handleMultiplierChange}
                  className={styles.mobileSlider}
                />
                <span
                  className="text-xs font-bold w-10 text-right whitespace-nowrap"
                  data-testid="adaptive-multiplier-value"
                >
                  ×{activeConfig.adaptiveMultiplier}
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
