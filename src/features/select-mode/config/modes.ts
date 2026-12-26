import { TrainingMode } from '@/entities/session';

export const MODE_DEFINITIONS: ReadonlyArray<{
  mode: TrainingMode;
  ariaLabel: string;
}> = [
  { mode: TrainingMode.RANDOM_SINGLES, ariaLabel: 'Random singles mode' },
  { mode: TrainingMode.COMBINATIONS, ariaLabel: 'Combinations mode' },
  { mode: TrainingMode.MIXED, ariaLabel: 'Mixed mode' }
];
