import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import {
  createDefaultModeSequenceDelays,
  DEFAULT_MODE_SEQUENCE_DELAYS
} from '../config/delay';
import { RATE_COUNTER_MIN_VALUE } from '../config/rate';
import {
  normalizeModeSequenceDelays,
  normalizeSequenceDelayConfig
} from '../lib/delay';
import { SequenceDelayPatch, SessionState, TrainingMode } from './types';

const VALID_MODES = new Set<string>(Object.values(TrainingMode));

export const useSessionStore = create<SessionState>()(
  devtools(
    persist(
      (set) => ({
        rate: RATE_COUNTER_MIN_VALUE,
        isPlaying: false,
        mode: TrainingMode.RANDOM_SINGLES,
        resetCount: 0,
        sequenceDelays: createDefaultModeSequenceDelays(),
        setRate: (rate: number) =>
          set({ rate }, undefined, 'controls/set-rate'),
        setIsPlaying: (isPlaying: boolean) =>
          set({ isPlaying }, undefined, 'controls/set-is-playing'),
        setMode: (mode: TrainingMode) =>
          set({ mode }, undefined, 'controls/set-mode'),
        setSequenceDelay: (mode: TrainingMode, updates: SequenceDelayPatch) =>
          set(
            (state) => ({
              sequenceDelays: {
                ...state.sequenceDelays,
                [mode]: normalizeSequenceDelayConfig(
                  { ...state.sequenceDelays[mode], ...updates },
                  DEFAULT_MODE_SEQUENCE_DELAYS[mode]
                )
              }
            }),
            undefined,
            'controls/set-sequence-delay'
          ),
        resetSession: () =>
          set(
            (state) => ({ resetCount: state.resetCount + 1, isPlaying: false }),
            undefined,
            'controls/reset-session'
          )
      }),
      {
        name: 'controls',
        partialize: (state) => ({
          rate: state.rate,
          mode: state.mode,
          sequenceDelays: state.sequenceDelays
        }),
        merge: (persistedState, currentState) => {
          if (!persistedState || typeof persistedState !== 'object') {
            return currentState;
          }
          const persisted = persistedState as Partial<SessionState>;
          const mode =
            typeof persisted.mode === 'string' &&
            VALID_MODES.has(persisted.mode)
              ? (persisted.mode as TrainingMode)
              : currentState.mode;
          const rate =
            typeof persisted.rate === 'number' &&
            Number.isFinite(persisted.rate) &&
            persisted.rate >= RATE_COUNTER_MIN_VALUE
              ? persisted.rate
              : currentState.rate;
          const sequenceDelays = normalizeModeSequenceDelays(
            persisted.sequenceDelays
          );

          return {
            ...currentState,
            rate,
            mode,
            sequenceDelays
          };
        }
      }
    )
  )
);

// Backward compatibility alias
export const useControlsStore = useSessionStore;

export default useSessionStore;
