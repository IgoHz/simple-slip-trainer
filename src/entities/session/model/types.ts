export enum TrainingMode {
  RANDOM_SINGLES = 'randomSingles',
  COMBINATIONS = 'combinations',
  MIXED = 'mixed'
}

export type DelayStrategy = 'fixed' | 'adaptive';

export interface SequenceDelayConfig {
  strategy: DelayStrategy;
  fixedDelayMs: number;
  adaptiveMultiplier: number;
}

export type ModeSequenceDelays = Record<TrainingMode, SequenceDelayConfig>;

export type SequenceDelayPatch = Partial<SequenceDelayConfig>;

export interface SessionState {
  rate: number;
  isPlaying: boolean;
  mode: TrainingMode;
  resetCount: number;
  sequenceDelays: ModeSequenceDelays;
  setRate: (rate: number) => void;
  setIsPlaying: (isPlaying: boolean) => void;
  setMode: (mode: TrainingMode) => void;
  setSequenceDelay: (mode: TrainingMode, updates: SequenceDelayPatch) => void;
  resetSession: () => void;
}

// Backward compatibility type alias
export type State = SessionState;
