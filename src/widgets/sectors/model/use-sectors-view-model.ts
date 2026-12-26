'use client';

import { useMemo } from 'react';
import {
  combinationsSelector,
  PRESET_COMBINATIONS,
  useCombinationStore
} from '@/entities/combination';
import {
  SectorDisplayType,
  SectorPosition,
  sectorPositionsConfig
} from '@/entities/sector';
import {
  DEFAULT_MODE_SEQUENCE_DELAYS,
  isPlayingSelector,
  modeSelector,
  rateSelector,
  resetCountSelector,
  sequenceDelaysSelector,
  TrainingMode,
  useSessionStore
} from '@/entities/session';
import { useStoreAsync } from '@/shared/lib';
import { PlaybackState, usePlaybackEngine } from '../lib/use-playback-engine';

export interface SectorViewItem {
  position: SectorPosition;
  displayType: SectorDisplayType;
  animationDuration: string | undefined;
  animationKey: number;
}

export interface SectorsViewModel {
  sectors: SectorViewItem[];
  playbackState: PlaybackState;
  isDelaying: boolean;
}

export function useSectorsViewModel(): SectorsViewModel {
  const rate = useStoreAsync(useSessionStore, rateSelector);
  const isPlaying = useSessionStore(isPlayingSelector);
  const mode =
    useStoreAsync(useSessionStore, modeSelector) ?? TrainingMode.RANDOM_SINGLES;
  const sequenceDelays = useStoreAsync(useSessionStore, sequenceDelaysSelector);
  const resetCount = useSessionStore(resetCountSelector);
  const combinations =
    useStoreAsync(useCombinationStore, combinationsSelector) ??
    PRESET_COMBINATIONS;

  const sequenceDelay =
    sequenceDelays?.[mode] ?? DEFAULT_MODE_SEQUENCE_DELAYS[mode];

  const {
    activeSectorIndex,
    animationDuration,
    animationKey,
    isDelaying,
    playbackState
  } = usePlaybackEngine({
    isPlaying,
    rate,
    mode,
    resetCount,
    combinations,
    sequenceDelay
  });

  const sectors = useMemo<SectorViewItem[]>(
    () =>
      sectorPositionsConfig.map((position, index) => {
        const displayType =
          activeSectorIndex !== index
            ? SectorDisplayType.DEFAULT
            : playbackState === PlaybackState.PAUSED
              ? SectorDisplayType.PAUSED
              : SectorDisplayType.ANIMATED;

        return {
          position,
          displayType,
          animationDuration,
          animationKey
        };
      }),
    [activeSectorIndex, animationDuration, animationKey, playbackState]
  );

  return {
    sectors,
    playbackState,
    isDelaying
  };
}
