'use client';

import { useCallback, useMemo } from 'react';
import {
  modeSelector,
  setModeSelector,
  TRAINING_MODE_LABELS,
  TrainingMode,
  useSessionStore
} from '@/entities/session';
import { useStoreAsync } from '@/shared/lib';
import { MODE_DEFINITIONS } from '../config/modes';

export interface ModeOptionViewItem {
  mode: TrainingMode;
  label: string;
  ariaLabel: string;
  isActive: boolean;
}

export interface ModeSelectorViewModel {
  currentMode: TrainingMode;
  options: ModeOptionViewItem[];
  selectMode: (mode: TrainingMode) => void;
}

export function useModeSelectorViewModel(): ModeSelectorViewModel {
  const currentMode =
    useStoreAsync(useSessionStore, modeSelector) ?? TrainingMode.RANDOM_SINGLES;
  const setMode = useSessionStore(setModeSelector);

  const selectMode = useCallback(
    (mode: TrainingMode) => {
      setMode(mode);
    },
    [setMode]
  );

  const options = useMemo<ModeOptionViewItem[]>(
    () =>
      MODE_DEFINITIONS.map(({ mode, ariaLabel }) => ({
        mode,
        label: TRAINING_MODE_LABELS[mode],
        ariaLabel,
        isActive: currentMode === mode
      })),
    [currentMode]
  );

  return {
    currentMode,
    options,
    selectMode
  };
}
