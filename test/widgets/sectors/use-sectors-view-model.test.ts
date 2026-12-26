import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SectorDisplayType, sectorPositionsConfig } from '@/entities/sector';
import { TrainingMode, useSessionStore } from '@/entities/session';
import { PlaybackState, useSectorsViewModel } from '@/widgets/sectors';

describe('useSectorsViewModel', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    act(() => {
      useSessionStore.setState({
        isPlaying: false,
        rate: 60,
        mode: TrainingMode.RANDOM_SINGLES,
        resetCount: 0
      });
    });
  });

  afterEach(() => {
    vi.clearAllTimers();
    vi.useRealTimers();
  });

  it('returns default idle sector view items matching sectorPositionsConfig', () => {
    const { result } = renderHook(() => useSectorsViewModel());

    expect(result.current.playbackState).toBe(PlaybackState.IDLE);
    expect(result.current.isDelaying).toBe(false);
    expect(result.current.sectors).toHaveLength(sectorPositionsConfig.length);
    expect(
      result.current.sectors.every(
        (sector) => sector.displayType === SectorDisplayType.DEFAULT
      )
    ).toBe(true);
  });

  it('maps active sector to ANIMATED when playing and PAUSED when paused', () => {
    const { result } = renderHook(() => useSectorsViewModel());

    act(() => {
      useSessionStore.getState().setIsPlaying(true);
    });

    expect(result.current.playbackState).toBe(PlaybackState.PLAYING);
    const animated = result.current.sectors.filter(
      (s) => s.displayType === SectorDisplayType.ANIMATED
    );
    expect(animated).toHaveLength(1);
    expect(animated[0].animationDuration).toBe('1s');

    act(() => {
      useSessionStore.getState().setIsPlaying(false);
    });

    expect(result.current.playbackState).toBe(PlaybackState.PAUSED);
    const paused = result.current.sectors.filter(
      (s) => s.displayType === SectorDisplayType.PAUSED
    );
    expect(paused).toHaveLength(1);
    expect(paused[0].position).toBe(animated[0].position);
  });
});
