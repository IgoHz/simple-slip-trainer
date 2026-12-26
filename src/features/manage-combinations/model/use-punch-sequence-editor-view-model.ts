'use client';

import { useCallback, useState } from 'react';
import { CombinationPunch } from '@/entities/combination';
import { PunchType, SectorPosition } from '@/entities/sector';
import {
  appendPunch,
  movePunch,
  removePunchAt,
  togglePunchLevelAt,
  updatePunchAt
} from '../lib/punch-helpers';
import { PunchLevel } from './types';

export interface UsePunchSequenceEditorViewModelOptions {
  punches: CombinationPunch[];
  onChange: (punches: CombinationPunch[]) => void;
}

export interface PunchSequenceEditorViewModel {
  selectedLevel: PunchLevel;
  selectLevel: (level: PunchLevel) => void;
  addPunch: (punchType: PunchType) => void;
  updatePosition: (index: number, position: SectorPosition) => void;
  toggleLevel: (index: number) => void;
  removePunch: (index: number) => void;
  movePunchUp: (index: number) => void;
  movePunchDown: (index: number) => void;
}

export function usePunchSequenceEditorViewModel({
  punches,
  onChange
}: UsePunchSequenceEditorViewModelOptions): PunchSequenceEditorViewModel {
  const [selectedLevel, setSelectedLevel] = useState<PunchLevel>(
    PunchLevel.UPPER
  );

  const addPunch = useCallback(
    (punchType: PunchType) => {
      onChange(appendPunch(punches, punchType, selectedLevel));
    },
    [punches, selectedLevel, onChange]
  );

  const updatePosition = useCallback(
    (index: number, position: SectorPosition) => {
      onChange(updatePunchAt(punches, index, position));
    },
    [punches, onChange]
  );

  const toggleLevel = useCallback(
    (index: number) => {
      onChange(togglePunchLevelAt(punches, index));
    },
    [punches, onChange]
  );

  const removePunch = useCallback(
    (index: number) => {
      onChange(removePunchAt(punches, index));
    },
    [punches, onChange]
  );

  const movePunchUp = useCallback(
    (index: number) => {
      onChange(movePunch(punches, index, index - 1));
    },
    [punches, onChange]
  );

  const movePunchDown = useCallback(
    (index: number) => {
      onChange(movePunch(punches, index, index + 1));
    },
    [punches, onChange]
  );

  return {
    selectedLevel,
    selectLevel: setSelectedLevel,
    addPunch,
    updatePosition,
    toggleLevel,
    removePunch,
    movePunchUp,
    movePunchDown
  };
}
