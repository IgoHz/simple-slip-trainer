import { generateCombinationId } from '../model/store';
import { PunchCombination } from '../model/types';
import {
  COMBINATION_LIMITS,
  getCombinationValidationIssues,
  isPlainObject,
  normalizeCombination
} from './validation';

export const COMBINATIONS_EXPORT_FORMAT = 'boxing-slip-trainer-combos' as const;
export const COMBINATIONS_EXPORT_VERSION = 1 as const;

export interface CombinationsExportV1 {
  format: typeof COMBINATIONS_EXPORT_FORMAT;
  version: typeof COMBINATIONS_EXPORT_VERSION;
  exportedAt: string;
  combinations: PunchCombination[];
}

export type CombinationsExport = CombinationsExportV1;

export type ImportStrategy = 'merge' | 'replace';

export interface InvalidCombinationEntry {
  index: number;
  id?: string;
  name?: string;
  reasons: string[];
}

export interface ParsedCombinationsImport {
  ok: boolean;
  fileError?: string;
  format?: string;
  version?: number;
  exportedAt?: string;
  totalCount: number;
  validCombinations: PunchCombination[];
  invalidEntries: InvalidCombinationEntry[];
  warnings: string[];
}

export interface ImportIdConflict {
  originalId: string;
  newId: string;
  name: string;
}

export interface ImportNameConflict {
  id: string;
  name: string;
}

export interface ImportPlan {
  strategy: ImportStrategy;
  nextCombinations: PunchCombination[];
  idConflicts: ImportIdConflict[];
  nameConflicts: ImportNameConflict[];
  addedCount: number;
  removedCount: number;
  isNoOp: boolean;
}

export function createExportFilename(date: Date = new Date()): string {
  const datePart = date.toISOString().slice(0, 10);
  return `boxing-combos-${datePart}.json`;
}

export function buildCombinationsExport(
  combinations: readonly PunchCombination[],
  exportedAt: Date = new Date()
): CombinationsExportV1 {
  return {
    format: COMBINATIONS_EXPORT_FORMAT,
    version: COMBINATIONS_EXPORT_VERSION,
    exportedAt: exportedAt.toISOString(),
    combinations: combinations.map(normalizeCombination)
  };
}

export function serializeCombinationsExport(
  combinations: readonly PunchCombination[],
  exportedAt: Date = new Date()
): string {
  return JSON.stringify(
    buildCombinationsExport(combinations, exportedAt),
    null,
    2
  );
}

type SchemaParser = (raw: Record<string, unknown>) => ParsedCombinationsImport;

function extractOptionalLabel(
  entry: unknown,
  key: 'id' | 'name'
): string | undefined {
  if (!isPlainObject(entry)) {
    return undefined;
  }
  const value = entry[key];
  return typeof value === 'string' && value.trim() !== ''
    ? value.trim()
    : undefined;
}

function parseV1Export(raw: Record<string, unknown>): ParsedCombinationsImport {
  const warnings: string[] = [];

  if (raw.exportedAt !== undefined && typeof raw.exportedAt !== 'string') {
    return {
      ok: false,
      fileError: 'Invalid configuration: "exportedAt" must be a string.',
      format: COMBINATIONS_EXPORT_FORMAT,
      version: COMBINATIONS_EXPORT_VERSION,
      totalCount: 0,
      validCombinations: [],
      invalidEntries: [],
      warnings
    };
  }

  if (!Array.isArray(raw.combinations)) {
    return {
      ok: false,
      fileError: 'Invalid configuration: "combinations" must be an array.',
      format: COMBINATIONS_EXPORT_FORMAT,
      version: COMBINATIONS_EXPORT_VERSION,
      exportedAt: raw.exportedAt as string | undefined,
      totalCount: 0,
      validCombinations: [],
      invalidEntries: [],
      warnings
    };
  }

  if (
    raw.combinations.length > COMBINATION_LIMITS.MAX_IMPORT_COMBINATIONS_COUNT
  ) {
    return {
      ok: false,
      fileError: `Too many combinations (${raw.combinations.length}). Maximum supported is ${COMBINATION_LIMITS.MAX_IMPORT_COMBINATIONS_COUNT}.`,
      format: COMBINATIONS_EXPORT_FORMAT,
      version: COMBINATIONS_EXPORT_VERSION,
      exportedAt: raw.exportedAt as string | undefined,
      totalCount: raw.combinations.length,
      validCombinations: [],
      invalidEntries: [],
      warnings
    };
  }

  const validCombinations: PunchCombination[] = [];
  const invalidEntries: InvalidCombinationEntry[] = [];
  const seenIds = new Set<string>();
  const seenNames = new Set<string>();
  let duplicateNameCount = 0;

  raw.combinations.forEach((entry, index) => {
    const issues = getCombinationValidationIssues(entry);

    if (issues.length > 0) {
      invalidEntries.push({
        index,
        id: extractOptionalLabel(entry, 'id'),
        name: extractOptionalLabel(entry, 'name'),
        reasons: issues
      });
      return;
    }

    const normalized = normalizeCombination(entry as PunchCombination);

    if (seenIds.has(normalized.id)) {
      invalidEntries.push({
        index,
        id: normalized.id,
        name: normalized.name,
        reasons: [`Duplicate combination ID "${normalized.id}" in import file.`]
      });
      return;
    }

    seenIds.add(normalized.id);

    const lowerName = normalized.name.toLowerCase();
    if (seenNames.has(lowerName)) {
      duplicateNameCount += 1;
    } else {
      seenNames.add(lowerName);
    }

    validCombinations.push(normalized);
  });

  if (duplicateNameCount > 0) {
    warnings.push(
      `${duplicateNameCount} combination${duplicateNameCount === 1 ? ' shares' : 's share'} a name with another entry in this file.`
    );
  }

  return {
    ok: invalidEntries.length === 0,
    format: COMBINATIONS_EXPORT_FORMAT,
    version: COMBINATIONS_EXPORT_VERSION,
    exportedAt: raw.exportedAt as string | undefined,
    totalCount: raw.combinations.length,
    validCombinations,
    invalidEntries,
    warnings
  };
}

// Registry keyed by schema version so future versions can add parsers or migrations cleanly.
const SCHEMA_PARSERS: Record<number, SchemaParser> = {
  [COMBINATIONS_EXPORT_VERSION]: parseV1Export
};

function makeFileError(fileError: string): ParsedCombinationsImport {
  return {
    ok: false,
    fileError,
    totalCount: 0,
    validCombinations: [],
    invalidEntries: [],
    warnings: []
  };
}

function getUtf8ByteLength(value: string): number {
  if (typeof TextEncoder !== 'undefined') {
    return new TextEncoder().encode(value).byteLength;
  }
  return value.length;
}

export function parseCombinationsImport(
  rawText: string,
  options?: { fileSizeBytes?: number }
): ParsedCombinationsImport {
  const byteSize = options?.fileSizeBytes ?? getUtf8ByteLength(rawText);
  if (byteSize > COMBINATION_LIMITS.MAX_IMPORT_FILE_SIZE_BYTES) {
    return makeFileError('File is too large. Maximum supported size is 1 MB.');
  }

  if (rawText.trim() === '') {
    return makeFileError('The selected file is empty.');
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return makeFileError(
      'Invalid JSON file. Please select a valid exported JSON file.'
    );
  }

  if (!isPlainObject(parsed)) {
    return makeFileError(
      'Invalid configuration structure. Expected a JSON object.'
    );
  }

  if (parsed.format !== COMBINATIONS_EXPORT_FORMAT) {
    return {
      ...makeFileError(
        `Unsupported configuration format. Expected "${COMBINATIONS_EXPORT_FORMAT}".`
      ),
      format: typeof parsed.format === 'string' ? parsed.format : undefined
    };
  }

  if (typeof parsed.version !== 'number' || !Number.isInteger(parsed.version)) {
    return {
      ...makeFileError(
        `Unsupported configuration version. Supported version: ${COMBINATIONS_EXPORT_VERSION}.`
      ),
      format: COMBINATIONS_EXPORT_FORMAT
    };
  }

  const parser = SCHEMA_PARSERS[parsed.version];
  if (!parser) {
    return {
      ...makeFileError(
        `Unsupported configuration version (${parsed.version}). Supported version: ${COMBINATIONS_EXPORT_VERSION}.`
      ),
      format: COMBINATIONS_EXPORT_FORMAT,
      version: parsed.version
    };
  }

  return parser(parsed);
}

function generateUniqueId(
  usedIds: Set<string>,
  generateId: () => string
): string {
  for (let attempt = 0; attempt < 10; attempt += 1) {
    const candidate = generateId().trim();
    if (candidate !== '' && !usedIds.has(candidate)) {
      return candidate;
    }
  }

  let counter = 1;
  while (usedIds.has(`combo-import-${counter}`)) {
    counter += 1;
  }
  return `combo-import-${counter}`;
}

export function planCombinationImport(
  existing: readonly PunchCombination[],
  incoming: readonly PunchCombination[],
  strategy: ImportStrategy,
  generateId: () => string = generateCombinationId
): ImportPlan {
  if (strategy === 'replace') {
    const nextCombinations = incoming.map(normalizeCombination);
    return {
      strategy,
      nextCombinations,
      idConflicts: [],
      nameConflicts: [],
      addedCount: nextCombinations.length,
      removedCount: existing.length,
      isNoOp: existing.length === 0 && nextCombinations.length === 0
    };
  }

  // Merge strategy: never overwrite or mutate existing entries
  if (incoming.length === 0) {
    return {
      strategy,
      nextCombinations: existing.map(normalizeCombination),
      idConflicts: [],
      nameConflicts: [],
      addedCount: 0,
      removedCount: 0,
      isNoOp: true
    };
  }

  const nextCombinations = existing.map(normalizeCombination);
  const usedIds = new Set(nextCombinations.map((combo) => combo.id));
  const existingNames = new Set(
    nextCombinations.map((combo) => combo.name.toLowerCase())
  );
  const idConflicts: ImportIdConflict[] = [];
  const nameConflicts: ImportNameConflict[] = [];

  for (const rawCombo of incoming) {
    const combo = normalizeCombination(rawCombo);
    let assignedId = combo.id;

    if (usedIds.has(assignedId)) {
      assignedId = generateUniqueId(usedIds, generateId);
      idConflicts.push({
        originalId: combo.id,
        newId: assignedId,
        name: combo.name
      });
    }

    usedIds.add(assignedId);

    if (existingNames.has(combo.name.toLowerCase())) {
      nameConflicts.push({
        id: assignedId,
        name: combo.name
      });
    }

    nextCombinations.push({
      ...combo,
      id: assignedId
    });
  }

  return {
    strategy,
    nextCombinations,
    idConflicts,
    nameConflicts,
    addedCount: incoming.length,
    removedCount: 0,
    isNoOp: false
  };
}
