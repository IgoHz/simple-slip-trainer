export type {
  CombinationPunch,
  PunchCombination,
  PlaybackStep,
  PlaybackSequence,
  CombinationState
} from './model/types';

export {
  useCombinationStore,
  generateCombinationId,
  createCombinationStorage
} from './model/store';

export {
  combinationsSelector,
  addCombinationSelector,
  updateCombinationSelector,
  deleteCombinationSelector,
  resetToDefaultsSelector,
  setCombinationsSelector
} from './model/selectors';

export {
  PRESET_COMBINATIONS,
  DEFAULT_COMBINATION_INTERVAL_MS,
  DEFAULT_MIXED_COMBINATION_PROBABILITY
} from './config/combinations';

export {
  selectSequence,
  resolveSectorIndexForPunch,
  validateCombination
} from './lib/sequence-selector';
export type {
  SelectSequenceParams,
  SelectSequenceResult
} from './lib/sequence-selector';

export {
  COMBINATION_LIMITS,
  isPlainObject,
  isValidCombinationPunch,
  getCombinationValidationIssues,
  normalizeCombination
} from './lib/validation';

export {
  COMBINATIONS_EXPORT_FORMAT,
  COMBINATIONS_EXPORT_VERSION,
  createExportFilename,
  buildCombinationsExport,
  serializeCombinationsExport,
  parseCombinationsImport,
  planCombinationImport
} from './lib/combination-io';
export type {
  CombinationsExport,
  CombinationsExportV1,
  ImportStrategy,
  InvalidCombinationEntry,
  ParsedCombinationsImport,
  ImportIdConflict,
  ImportNameConflict,
  ImportPlan
} from './lib/combination-io';
