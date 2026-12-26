import { CombinationPunch } from '@/entities/combination';
import { COMBINATION_FORM_MAX_NAME_LENGTH } from '../config/combination-form';
import { CombinationFormErrors } from '../model/types';

export function validateCombinationForm(
  name: string,
  punches: readonly CombinationPunch[]
): CombinationFormErrors {
  const trimmed = name.trim();
  const errors: CombinationFormErrors = {};

  if (!trimmed) {
    errors.name = 'Combination name is required.';
  } else if (trimmed.length > COMBINATION_FORM_MAX_NAME_LENGTH) {
    errors.name = `Name must be ${COMBINATION_FORM_MAX_NAME_LENGTH} characters or less.`;
  }

  if (punches.length === 0) {
    errors.punches = 'Sequence must have at least one punch.';
  }

  return errors;
}

export function isCombinationFormDirty(
  name: string,
  initialName: string,
  punches: readonly CombinationPunch[],
  initialPunches: readonly CombinationPunch[]
): boolean {
  if (name !== initialName) return true;
  if (punches.length !== initialPunches.length) return true;
  return punches.some((punch, index) => punch !== initialPunches[index]);
}
