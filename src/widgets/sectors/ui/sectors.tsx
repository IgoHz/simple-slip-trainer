'use client';

import clsx from 'clsx';
import {
  combinationsSelector,
  PRESET_COMBINATIONS,
  useCombinationStore
} from '@/entities/combination';
import {
  Sector,
  SectorDisplayType,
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
import { PaddingWrapper } from '@/shared/ui';
import { useStoreAsync } from '@/shared/lib';
import { PlaybackState, usePlaybackEngine } from '../lib/use-playback-engine';

export interface SectorsProps {
  className?: string;
}

export default function Sectors({ className }: SectorsProps) {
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

  const { activeSectorIndex, animationDuration, animationKey, playbackState } =
    usePlaybackEngine({
      isPlaying,
      rate,
      mode,
      resetCount,
      combinations,
      sequenceDelay
    });

  function getDisplayType(index: number): SectorDisplayType {
    if (activeSectorIndex !== index) {
      return SectorDisplayType.DEFAULT;
    }
    return playbackState === PlaybackState.PAUSED
      ? SectorDisplayType.PAUSED
      : SectorDisplayType.ANIMATED;
  }

  return (
    <PaddingWrapper
      className={clsx(
        'relative flex flex-wrap',
        'mx-1 max-[960px]:landscape:mb-1',
        'border-2 border-border bg-playfield',
        className
      )}
    >
      {sectorPositionsConfig.map((position, index) => (
        <Sector
          key={position}
          position={position}
          displayType={getDisplayType(index)}
          animationDuration={animationDuration}
          animationKey={animationKey}
        />
      ))}
    </PaddingWrapper>
  );
}
