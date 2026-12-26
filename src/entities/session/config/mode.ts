import { TrainingMode } from '../model/types';

export const TRAINING_MODE_LABELS: Record<TrainingMode, string> = {
  [TrainingMode.RANDOM_SINGLES]: 'Singles',
  [TrainingMode.COMBINATIONS]: 'Combos',
  [TrainingMode.MIXED]: 'Mixed'
};
