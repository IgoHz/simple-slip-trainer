import { PunchType, SectorPosition } from '@/entities/sector';
import { CombinationPunch, PunchCombination } from '../model/types';

export const COMBINATION_LIMITS = {
  MAX_ID_LENGTH: 100,
  MAX_NAME_LENGTH: 100,
  MAX_DESCRIPTION_LENGTH: 200,
  MAX_PUNCHES_LENGTH: 50,
  MAX_INTERVAL_MS: 60_000,
  MAX_IMPORT_FILE_SIZE_BYTES: 1024 * 1024, // 1 MB
  MAX_IMPORT_COMBINATIONS_COUNT: 200
} as const;

const VALID_SECTOR_VALUES = new Set<string>(Object.values(SectorPosition));
const VALID_PUNCH_TYPE_VALUES = new Set<string>(Object.values(PunchType));

export function isPlainObject(
  value: unknown
): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

export function isValidCombinationPunch(
  punch: unknown
): punch is CombinationPunch {
  return (
    typeof punch === 'string' &&
    (VALID_SECTOR_VALUES.has(punch) || VALID_PUNCH_TYPE_VALUES.has(punch))
  );
}

export function getCombinationValidationIssues(combo: unknown): string[] {
  if (!isPlainObject(combo)) {
    return ['Entry must be a JSON object.'];
  }

  const issues: string[] = [];

  if (typeof combo.id !== 'string') {
    issues.push('Missing or invalid "id" (must be a non-empty string).');
  } else {
    const trimmedId = combo.id.trim();
    if (trimmedId === '') {
      issues.push('Combination ID cannot be empty.');
    } else if (trimmedId.length > COMBINATION_LIMITS.MAX_ID_LENGTH) {
      issues.push(
        `Combination ID exceeds maximum length (${COMBINATION_LIMITS.MAX_ID_LENGTH}).`
      );
    }
  }

  if (typeof combo.name !== 'string') {
    issues.push('Missing or invalid "name" (must be a non-empty string).');
  } else {
    const trimmedName = combo.name.trim();
    if (trimmedName === '') {
      issues.push('Combination name is required.');
    } else if (trimmedName.length > COMBINATION_LIMITS.MAX_NAME_LENGTH) {
      issues.push(
        `Combination name exceeds maximum length (${COMBINATION_LIMITS.MAX_NAME_LENGTH}).`
      );
    }
  }

  if (!Array.isArray(combo.punches)) {
    issues.push('Missing or invalid "punches" (must be a non-empty array).');
  } else if (combo.punches.length === 0) {
    issues.push('Punch sequence cannot be empty.');
  } else {
    if (combo.punches.length > COMBINATION_LIMITS.MAX_PUNCHES_LENGTH) {
      issues.push(
        `Punch sequence exceeds maximum length (${COMBINATION_LIMITS.MAX_PUNCHES_LENGTH}).`
      );
    }

    combo.punches.forEach((punch, index) => {
      if (!isValidCombinationPunch(punch)) {
        const label =
          typeof punch === 'string'
            ? `"${punch}"`
            : `${punch === null ? 'null' : typeof punch}`;
        issues.push(`Punch #${index + 1} (${label}) is an unknown punch type.`);
      }
    });
  }

  if (combo.description !== undefined) {
    if (typeof combo.description !== 'string') {
      issues.push('Optional "description" must be a string.');
    } else if (
      combo.description.trim().length >
      COMBINATION_LIMITS.MAX_DESCRIPTION_LENGTH
    ) {
      issues.push(
        `Description exceeds maximum length (${COMBINATION_LIMITS.MAX_DESCRIPTION_LENGTH}).`
      );
    }
  }

  if (combo.intervalMs !== undefined) {
    if (
      typeof combo.intervalMs !== 'number' ||
      !Number.isFinite(combo.intervalMs) ||
      combo.intervalMs <= 0 ||
      combo.intervalMs > COMBINATION_LIMITS.MAX_INTERVAL_MS
    ) {
      issues.push(
        `Optional "intervalMs" must be a finite number between 1 and ${COMBINATION_LIMITS.MAX_INTERVAL_MS}.`
      );
    }
  }

  return issues;
}

export function validateCombination(combo: unknown): combo is PunchCombination {
  return getCombinationValidationIssues(combo).length === 0;
}

export function normalizeCombination(
  combo: PunchCombination
): PunchCombination {
  const normalized: PunchCombination = {
    id: combo.id.trim(),
    name: combo.name.trim(),
    punches: [...combo.punches]
  };

  if (combo.description !== undefined && combo.description.trim() !== '') {
    normalized.description = combo.description.trim();
  }

  if (combo.intervalMs !== undefined) {
    normalized.intervalMs = combo.intervalMs;
  }

  return normalized;
}
