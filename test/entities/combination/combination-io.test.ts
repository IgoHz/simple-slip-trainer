import { describe, expect, it } from 'vitest';
import {
  buildCombinationsExport,
  COMBINATION_LIMITS,
  COMBINATIONS_EXPORT_FORMAT,
  COMBINATIONS_EXPORT_VERSION,
  createExportFilename,
  parseCombinationsImport,
  planCombinationImport,
  PunchCombination,
  selectSequence,
  serializeCombinationsExport
} from '@/entities/combination';
import { PunchType, SectorPosition } from '@/entities/sector';
import { TrainingMode } from '@/entities/session';

describe('combination-io', () => {
  const fixedDate = new Date('2026-12-20T12:00:00.000Z');

  const sampleCombinations: PunchCombination[] = [
    {
      id: 'combo-1',
      name: 'Jab–Cross–Body Hook',
      punches: [
        SectorPosition.UPPER_LEFT_STRAIGHT,
        SectorPosition.UPPER_RIGHT_STRAIGHT,
        SectorPosition.RIGHT_LOWER
      ],
      description: 'Head-head-body sequence',
      intervalMs: 450
    },
    {
      id: 'combo-2',
      name: 'Legacy Straight-Hook',
      punches: [PunchType.LEFT_STRAIGHT, PunchType.RIGHT_HOOK]
    }
  ];

  describe('export', () => {
    it('creates a descriptive filename using the provided date', () => {
      expect(createExportFilename(fixedDate)).toBe(
        'boxing-combos-2026-12-20.json'
      );
    });

    it('builds the versioned export schema with exact punch order and optional fields', () => {
      const payload = buildCombinationsExport(sampleCombinations, fixedDate);

      expect(payload).toEqual({
        format: COMBINATIONS_EXPORT_FORMAT,
        version: COMBINATIONS_EXPORT_VERSION,
        exportedAt: '2026-12-20T12:00:00.000Z',
        combinations: [
          {
            id: 'combo-1',
            name: 'Jab–Cross–Body Hook',
            punches: [
              SectorPosition.UPPER_LEFT_STRAIGHT,
              SectorPosition.UPPER_RIGHT_STRAIGHT,
              SectorPosition.RIGHT_LOWER
            ],
            description: 'Head-head-body sequence',
            intervalMs: 450
          },
          {
            id: 'combo-2',
            name: 'Legacy Straight-Hook',
            punches: [PunchType.LEFT_STRAIGHT, PunchType.RIGHT_HOOK]
          }
        ]
      });
    });

    it('serializes to pretty-printed JSON and strips unknown extra properties', () => {
      const comboWithExtra = {
        ...sampleCombinations[0],
        unexpectedField: 'should-not-export'
      } as PunchCombination;

      const json = serializeCombinationsExport([comboWithExtra], fixedDate);
      expect(json).toContain('\n  "format": "boxing-slip-trainer-combos"');
      expect(json).not.toContain('unexpectedField');
    });

    it('exports an empty combination collection cleanly', () => {
      const json = serializeCombinationsExport([], fixedDate);
      const parsed = JSON.parse(json);

      expect(parsed).toEqual({
        format: COMBINATIONS_EXPORT_FORMAT,
        version: COMBINATIONS_EXPORT_VERSION,
        exportedAt: '2026-12-20T12:00:00.000Z',
        combinations: []
      });
    });
  });

  describe('parseCombinationsImport', () => {
    it('accepts a valid exported configuration', () => {
      const json = serializeCombinationsExport(sampleCombinations, fixedDate);
      const result = parseCombinationsImport(json);

      expect(result.ok).toBe(true);
      expect(result.fileError).toBeUndefined();
      expect(result.totalCount).toBe(2);
      expect(result.invalidEntries).toHaveLength(0);
      expect(result.validCombinations).toEqual(sampleCombinations);
    });

    it('accepts a valid empty exported configuration', () => {
      const json = serializeCombinationsExport([], fixedDate);
      const result = parseCombinationsImport(json);

      expect(result.ok).toBe(true);
      expect(result.totalCount).toBe(0);
      expect(result.validCombinations).toEqual([]);
      expect(result.invalidEntries).toHaveLength(0);
    });

    it('rejects empty files', () => {
      const result = parseCombinationsImport('   \n  ');
      expect(result.ok).toBe(false);
      expect(result.fileError).toMatch(/empty/i);
    });

    it('rejects invalid JSON', () => {
      const result = parseCombinationsImport('{not valid json');
      expect(result.ok).toBe(false);
      expect(result.fileError).toMatch(/invalid json/i);
    });

    it('rejects non-object JSON roots', () => {
      const result = parseCombinationsImport('[]');
      expect(result.ok).toBe(false);
      expect(result.fileError).toMatch(/expected a json object/i);
    });

    it('rejects unsupported format identifiers', () => {
      const result = parseCombinationsImport(
        JSON.stringify({
          format: 'some-other-app',
          version: 1,
          combinations: []
        })
      );
      expect(result.ok).toBe(false);
      expect(result.fileError).toMatch(/unsupported configuration format/i);
    });

    it('rejects unsupported schema versions', () => {
      const result = parseCombinationsImport(
        JSON.stringify({
          format: COMBINATIONS_EXPORT_FORMAT,
          version: 99,
          combinations: []
        })
      );
      expect(result.ok).toBe(false);
      expect(result.fileError).toMatch(/unsupported configuration version/i);
      expect(result.version).toBe(99);
    });

    it('rejects non-array combinations property', () => {
      const result = parseCombinationsImport(
        JSON.stringify({
          format: COMBINATIONS_EXPORT_FORMAT,
          version: 1,
          combinations: {}
        })
      );
      expect(result.ok).toBe(false);
      expect(result.fileError).toMatch(/must be an array/i);
    });

    it('rejects oversized files', () => {
      const result = parseCombinationsImport('{}', {
        fileSizeBytes: COMBINATION_LIMITS.MAX_IMPORT_FILE_SIZE_BYTES + 1
      });
      expect(result.ok).toBe(false);
      expect(result.fileError).toMatch(/too large/i);
    });

    it('rejects collections exceeding the maximum combination count', () => {
      const oversized = Array.from(
        { length: COMBINATION_LIMITS.MAX_IMPORT_COMBINATIONS_COUNT + 1 },
        (_, i) => ({
          id: `c-${i}`,
          name: `Combo ${i}`,
          punches: [PunchType.LEFT_STRAIGHT]
        })
      );
      const result = parseCombinationsImport(
        JSON.stringify({
          format: COMBINATIONS_EXPORT_FORMAT,
          version: 1,
          combinations: oversized
        })
      );
      expect(result.ok).toBe(false);
      expect(result.fileError).toMatch(/too many combinations/i);
    });

    it('reports invalid punch types with the affected combination and reason', () => {
      const result = parseCombinationsImport(
        JSON.stringify({
          format: COMBINATIONS_EXPORT_FORMAT,
          version: 1,
          combinations: [
            sampleCombinations[0],
            {
              id: 'bad-punch',
              name: 'Illegal Move',
              punches: [PunchType.LEFT_STRAIGHT, 'uppercut']
            }
          ]
        })
      );

      expect(result.ok).toBe(false);
      expect(result.totalCount).toBe(2);
      expect(result.validCombinations).toHaveLength(1);
      expect(result.invalidEntries).toHaveLength(1);
      expect(result.invalidEntries[0].name).toBe('Illegal Move');
      expect(result.invalidEntries[0].reasons[0]).toMatch(/uppercut/);
    });

    it('reports missing required fields and empty punch sequences', () => {
      const result = parseCombinationsImport(
        JSON.stringify({
          format: COMBINATIONS_EXPORT_FORMAT,
          version: 1,
          combinations: [
            {
              id: '',
              name: '   ',
              punches: []
            }
          ]
        })
      );

      expect(result.ok).toBe(false);
      expect(result.invalidEntries).toHaveLength(1);
      expect(result.invalidEntries[0].reasons.length).toBeGreaterThanOrEqual(3);
    });

    it('rejects duplicate combination IDs inside the same import file', () => {
      const result = parseCombinationsImport(
        JSON.stringify({
          format: COMBINATIONS_EXPORT_FORMAT,
          version: 1,
          combinations: [
            {
              id: 'dup-id',
              name: 'First',
              punches: [PunchType.LEFT_STRAIGHT]
            },
            {
              id: 'dup-id',
              name: 'Second',
              punches: [PunchType.RIGHT_STRAIGHT]
            }
          ]
        })
      );

      expect(result.ok).toBe(false);
      expect(result.validCombinations).toHaveLength(1);
      expect(result.invalidEntries).toHaveLength(1);
      expect(result.invalidEntries[0].reasons[0]).toMatch(/duplicate/i);
    });

    it('rejects invalid optional property types', () => {
      const result = parseCombinationsImport(
        JSON.stringify({
          format: COMBINATIONS_EXPORT_FORMAT,
          version: 1,
          combinations: [
            {
              id: 'bad-opts',
              name: 'Bad Optional Fields',
              punches: [PunchType.LEFT_STRAIGHT],
              description: 123,
              intervalMs: -50
            }
          ]
        })
      );

      expect(result.ok).toBe(false);
      expect(result.invalidEntries[0].reasons).toHaveLength(2);
    });
  });

  describe('planCombinationImport', () => {
    it('replaces existing combinations and preserves imported IDs', () => {
      const plan = planCombinationImport(
        sampleCombinations,
        [
          {
            id: 'imported-1',
            name: 'New Only',
            punches: [PunchType.LEFT_HOOK],
            intervalMs: 300
          }
        ],
        'replace'
      );

      expect(plan.isNoOp).toBe(false);
      expect(plan.removedCount).toBe(2);
      expect(plan.addedCount).toBe(1);
      expect(plan.nextCombinations).toEqual([
        {
          id: 'imported-1',
          name: 'New Only',
          punches: [PunchType.LEFT_HOOK],
          intervalMs: 300
        }
      ]);
    });

    it('merges imported combinations without overwriting existing entries', () => {
      const incoming: PunchCombination[] = [
        {
          id: 'combo-3',
          name: 'Body Rip',
          punches: [SectorPosition.LEFT_LOWER, SectorPosition.RIGHT_LOWER]
        }
      ];

      const plan = planCombinationImport(sampleCombinations, incoming, 'merge');

      expect(plan.isNoOp).toBe(false);
      expect(plan.idConflicts).toHaveLength(0);
      expect(plan.nameConflicts).toHaveLength(0);
      expect(plan.nextCombinations).toHaveLength(3);
      expect(plan.nextCombinations.slice(0, 2)).toEqual(sampleCombinations);
      expect(plan.nextCombinations[2]).toEqual(incoming[0]);
    });

    it('assigns unique new IDs when merging entries with conflicting IDs', () => {
      let counter = 0;
      const deterministicId = () => `generated-${++counter}`;

      const incoming: PunchCombination[] = [
        {
          id: 'combo-1',
          name: 'Jab–Cross–Body Hook',
          punches: [PunchType.LEFT_HOOK, PunchType.RIGHT_HOOK],
          intervalMs: 500
        }
      ];

      const plan = planCombinationImport(
        sampleCombinations,
        incoming,
        'merge',
        deterministicId
      );

      expect(plan.idConflicts).toEqual([
        {
          originalId: 'combo-1',
          newId: 'generated-1',
          name: 'Jab–Cross–Body Hook'
        }
      ]);
      expect(plan.nameConflicts).toEqual([
        {
          id: 'generated-1',
          name: 'Jab–Cross–Body Hook'
        }
      ]);
      expect(plan.nextCombinations).toHaveLength(3);
      // Original entry untouched
      expect(plan.nextCombinations[0]).toEqual(sampleCombinations[0]);
      // Conflicting entry added with new ID and preserved punches/intervalMs
      expect(plan.nextCombinations[2]).toEqual({
        id: 'generated-1',
        name: 'Jab–Cross–Body Hook',
        punches: [PunchType.LEFT_HOOK, PunchType.RIGHT_HOOK],
        intervalMs: 500
      });
    });

    it('treats merging an empty collection as a no-op', () => {
      const plan = planCombinationImport(sampleCombinations, [], 'merge');
      expect(plan.isNoOp).toBe(true);
      expect(plan.nextCombinations).toEqual(sampleCombinations);
    });

    it('produces combinations immediately usable by the playback selector', () => {
      const json = serializeCombinationsExport(sampleCombinations, fixedDate);
      const parsed = parseCombinationsImport(json);
      const plan = planCombinationImport(
        [],
        parsed.validCombinations,
        'replace'
      );

      const result = selectSequence(
        {
          mode: TrainingMode.COMBINATIONS,
          rateCadence: 1000,
          combinations: plan.nextCombinations
        },
        () => 0
      );

      expect(result.sequence.type).toBe('combination');
      expect(result.sequence.combinationId).toBe('combo-1');
      expect(result.sequence.steps.map((s) => s.position)).toEqual(
        sampleCombinations[0].punches
      );
      expect(result.sequence.steps[0].durationMs).toBe(450);
    });
  });
});
