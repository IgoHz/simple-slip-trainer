import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useCombinationStore } from '@/entities/combination';
import { SectorPosition } from '@/entities/sector';
import { useCombinationManagerViewModel } from '@/features/manage-combinations';

describe('useCombinationManagerViewModel', () => {
  beforeEach(() => {
    localStorage.clear();
    useCombinationStore.getState().setCombinations([
      {
        id: 'combo-1',
        name: 'Jab–Cross',
        punches: [
          SectorPosition.UPPER_LEFT_STRAIGHT,
          SectorPosition.UPPER_RIGHT_STRAIGHT
        ]
      }
    ]);
  });

  it('transitions between list, create, and edit views with matching titles', () => {
    const onClose = vi.fn();
    const { result } = renderHook(() =>
      useCombinationManagerViewModel({ isOpen: true, onClose })
    );

    expect(result.current.view).toBe('list');
    expect(result.current.title).toBe('Punch Combinations');

    act(() => {
      result.current.startCreate();
    });
    expect(result.current.view).toBe('create');
    expect(result.current.title).toBe('New Combination');
    expect(result.current.editingCombo).toBeNull();

    act(() => {
      result.current.cancelForm();
    });
    expect(result.current.view).toBe('list');

    act(() => {
      result.current.startEdit(result.current.combinations[0]);
    });
    expect(result.current.view).toBe('edit');
    expect(result.current.title).toBe('Edit Combination');
    expect(result.current.editingCombo?.id).toBe('combo-1');
  });

  it('saves new and updated combinations to store and returns to list', () => {
    const { result } = renderHook(() =>
      useCombinationManagerViewModel({ isOpen: true, onClose: vi.fn() })
    );

    act(() => {
      result.current.startCreate();
    });
    act(() => {
      result.current.saveForm({
        name: 'Double Jab',
        punches: [
          SectorPosition.UPPER_LEFT_STRAIGHT,
          SectorPosition.UPPER_LEFT_STRAIGHT
        ]
      });
    });

    expect(result.current.view).toBe('list');
    expect(useCombinationStore.getState().combinations).toHaveLength(2);

    const created = useCombinationStore.getState().combinations[1];
    act(() => {
      result.current.startEdit(created);
    });
    act(() => {
      result.current.saveForm({
        name: 'Double Jab Updated',
        punches: [SectorPosition.UPPER_LEFT_STRAIGHT]
      });
    });

    expect(result.current.view).toBe('list');
    expect(useCombinationStore.getState().combinations[1].name).toBe(
      'Double Jab Updated'
    );
  });

  it('resets view state when closed', () => {
    const { result, rerender } = renderHook(
      ({ isOpen }) =>
        useCombinationManagerViewModel({ isOpen, onClose: vi.fn() }),
      { initialProps: { isOpen: true } }
    );

    act(() => {
      result.current.startCreate();
    });
    expect(result.current.view).toBe('create');

    rerender({ isOpen: false });
    expect(result.current.view).toBe('list');
    expect(result.current.editingCombo).toBeNull();
    expect(result.current.statusNotice).toBeNull();
  });
});
