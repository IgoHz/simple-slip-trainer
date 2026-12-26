'use client';

import {
  ChangeEvent,
  CSSProperties,
  KeyboardEvent,
  RefObject,
  useCallback,
  useId,
  useState
} from 'react';
import { usePopover, useStoreAsync } from '@/shared/lib';
import {
  calculateInterSequenceDelayMs,
  clampAdaptiveMultiplier,
  clampSequenceDelayMs,
  DEFAULT_MODE_SEQUENCE_DELAYS,
  DelayStrategy,
  getBaseTempoIntervalMs,
  MAX_SEQUENCE_DELAY_MS,
  MIN_SEQUENCE_DELAY_MS,
  modeSelector,
  rateSelector,
  SEQUENCE_DELAY_STEP_MS,
  sequenceDelaysSelector,
  setSequenceDelaySelector,
  TRAINING_MODE_LABELS,
  TrainingMode,
  useSessionStore
} from '@/entities/session';
import { SEQUENCE_DELAY_LIMITS, SequenceDelayLimits } from '../config/delay';
import { calculateDelayPopoverCoords } from '../lib/popover-position';

export type { SequenceDelayLimits };

export interface SequenceDelayViewModel {
  panelId: string;
  triggerRef: RefObject<HTMLButtonElement | null>;
  panelRef: RefObject<HTMLDivElement | null>;
  isOpen: boolean;
  popoverStyle: CSSProperties | undefined;
  modeLabel: string;
  strategy: DelayStrategy;
  summaryLabel: string;
  baseIntervalMs: number;
  calculatedDelayMs: number;
  fixedDelayMs: number;
  fixedInputValue: string;
  adaptiveMultiplier: number;
  isAtMinFixed: boolean;
  isAtMaxFixed: boolean;
  limits: SequenceDelayLimits;
  togglePopover: () => void;
  closePopover: () => void;
  setStrategy: (strategy: DelayStrategy) => void;
  decrementFixedDelay: () => void;
  incrementFixedDelay: () => void;
  handleFixedInputChange: (event: ChangeEvent<HTMLInputElement>) => void;
  commitFixedDraft: () => void;
  handleFixedInputKeyDown: (event: KeyboardEvent<HTMLInputElement>) => void;
  handleMultiplierChange: (event: ChangeEvent<HTMLInputElement>) => void;
}

export function useSequenceDelayViewModel(): SequenceDelayViewModel {
  const mode =
    useStoreAsync(useSessionStore, modeSelector) ?? TrainingMode.RANDOM_SINGLES;
  const rate = useStoreAsync(useSessionStore, rateSelector);
  const sequenceDelays = useStoreAsync(useSessionStore, sequenceDelaysSelector);
  const setSequenceDelay = useSessionStore(setSequenceDelaySelector);

  const [fixedDraftState, setFixedDraftState] = useState<{
    mode: TrainingMode;
    value: string;
  } | null>(null);

  const panelId = useId();

  const {
    isOpen,
    coords,
    triggerRef,
    panelRef,
    close: closePopover,
    toggle: togglePopover
  } = usePopover<HTMLButtonElement, HTMLDivElement>({
    calculateCoords: calculateDelayPopoverCoords,
    escapeEventTarget: 'document',
    restoreFocusOnEscape: true
  });

  const activeConfig =
    sequenceDelays?.[mode] ?? DEFAULT_MODE_SEQUENCE_DELAYS[mode];
  const baseIntervalMs = getBaseTempoIntervalMs(rate);
  const calculatedDelayMs = calculateInterSequenceDelayMs(rate, activeConfig);

  const fixedInputValue =
    fixedDraftState && fixedDraftState.mode === mode
      ? fixedDraftState.value
      : String(activeConfig.fixedDelayMs);

  const setStrategy = useCallback(
    (strategy: DelayStrategy) => {
      setFixedDraftState(null);
      setSequenceDelay(mode, { strategy });
    },
    [mode, setSequenceDelay]
  );

  const decrementFixedDelay = useCallback(() => {
    setFixedDraftState(null);
    setSequenceDelay(mode, {
      fixedDelayMs: clampSequenceDelayMs(
        activeConfig.fixedDelayMs - SEQUENCE_DELAY_STEP_MS
      )
    });
  }, [activeConfig.fixedDelayMs, mode, setSequenceDelay]);

  const incrementFixedDelay = useCallback(() => {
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

  return {
    panelId,
    triggerRef,
    panelRef,
    isOpen,
    popoverStyle,
    modeLabel: TRAINING_MODE_LABELS[mode],
    strategy: activeConfig.strategy,
    summaryLabel,
    baseIntervalMs,
    calculatedDelayMs,
    fixedDelayMs: activeConfig.fixedDelayMs,
    fixedInputValue,
    adaptiveMultiplier: activeConfig.adaptiveMultiplier,
    isAtMinFixed: activeConfig.fixedDelayMs <= MIN_SEQUENCE_DELAY_MS,
    isAtMaxFixed: activeConfig.fixedDelayMs >= MAX_SEQUENCE_DELAY_MS,
    limits: SEQUENCE_DELAY_LIMITS,
    togglePopover,
    closePopover,
    setStrategy,
    decrementFixedDelay,
    incrementFixedDelay,
    handleFixedInputChange,
    commitFixedDraft,
    handleFixedInputKeyDown,
    handleMultiplierChange
  };
}
