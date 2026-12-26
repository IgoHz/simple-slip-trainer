import { describe, expect, it } from 'vitest';
import { SectorPosition } from '@/entities/sector';
import {
  COMBINATION_FORM_MAX_NAME_LENGTH,
  isCombinationFormDirty,
  validateCombinationForm
} from '@/features/manage-combinations';

describe('combination-form model', () => {
  it('validates empty name, max name length, and empty punch sequence', () => {
    expect(validateCombinationForm('   ', [])).toEqual({
      name: 'Combination name is required.',
      punches: 'Sequence must have at least one punch.'
    });

    const tooLongName = 'a'.repeat(COMBINATION_FORM_MAX_NAME_LENGTH + 1);
    expect(
      validateCombinationForm(tooLongName, [SectorPosition.UPPER_LEFT_STRAIGHT])
    ).toEqual({
      name: `Name must be ${COMBINATION_FORM_MAX_NAME_LENGTH} characters or less.`
    });

    expect(
      validateCombinationForm('Jab–Cross', [SectorPosition.UPPER_LEFT_STRAIGHT])
    ).toEqual({});
  });

  it('detects dirty state when name or punches change', () => {
    const basePunches = [
      SectorPosition.UPPER_LEFT_STRAIGHT,
      SectorPosition.UPPER_RIGHT_STRAIGHT
    ];

    expect(
      isCombinationFormDirty('Jab–Cross', 'Jab–Cross', basePunches, basePunches)
    ).toBe(false);

    expect(
      isCombinationFormDirty('Changed', 'Jab–Cross', basePunches, basePunches)
    ).toBe(true);

    expect(
      isCombinationFormDirty(
        'Jab–Cross',
        'Jab–Cross',
        [SectorPosition.UPPER_LEFT_STRAIGHT],
        basePunches
      )
    ).toBe(true);

    expect(
      isCombinationFormDirty(
        'Jab–Cross',
        'Jab–Cross',
        [
          SectorPosition.UPPER_RIGHT_STRAIGHT,
          SectorPosition.UPPER_LEFT_STRAIGHT
        ],
        basePunches
      )
    ).toBe(true);
  });
});
