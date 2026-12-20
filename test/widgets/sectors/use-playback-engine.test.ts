import { act, renderHook } from '@testing-library/react';
import {
  PlaybackState,
  usePlaybackEngine
} from '@/widgets/sectors/lib/use-playback-engine';
import { TrainingMode } from '@/entities/session';
import { PunchCombination } from '@/entities/combination';
import {
  PunchType,
  SectorPosition,
  sectorPositionsConfig
} from '@/entities/sector';
import { vi } from 'vitest';

describe('usePlaybackEngine', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.clearAllTimers();
    vi.useRealTimers();
  });

  const testCombo: PunchCombination = {
    id: 'test-1-2',
    name: 'Test 1-2',
    punches: [PunchType.LEFT_STRAIGHT, PunchType.RIGHT_STRAIGHT],
    intervalMs: 600
  };

  it('starts inactive when isPlaying is false', () => {
    const { result } = renderHook(() =>
      usePlaybackEngine({
        isPlaying: false,
        rate: 60,
        mode: TrainingMode.COMBINATIONS,
        combinations: [testCombo]
      })
    );

    expect(result.current.activeSectorIndex).toBeNull();
    expect(result.current.animationDuration).toBeUndefined();
    expect(result.current.currentSequence).toBeNull();
  });

  it('starts executing punches when isPlaying becomes true', () => {
    const { result, rerender } = renderHook(
      ({ isPlaying }) =>
        usePlaybackEngine({
          isPlaying,
          rate: 60,
          mode: TrainingMode.COMBINATIONS,
          combinations: [testCombo]
        }),
      { initialProps: { isPlaying: false } }
    );

    rerender({ isPlaying: true });

    // Step 0: punch 1 active
    expect(result.current.activeSectorIndex).not.toBeNull();
    expect(result.current.animationDuration).toBe('0.3s'); // 600 / 2 / 1000
    expect(result.current.currentSequence?.id).toContain('test-1-2');
  });

  it('progresses through combination punch steps and trailing rest', () => {
    const { result } = renderHook(() =>
      usePlaybackEngine({
        isPlaying: true,
        rate: 60, // 2000ms rest cadence
        mode: TrainingMode.COMBINATIONS,
        combinations: [testCombo]
      })
    );

    const firstSector = result.current.activeSectorIndex;
    expect(firstSector).not.toBeNull();
    expect(result.current.animationDuration).toBe('0.3s');

    // Advance 600ms to punch 2
    act(() => {
      vi.advanceTimersByTime(600);
    });

    const secondSector = result.current.activeSectorIndex;
    expect(secondSector).not.toBeNull();
    expect(result.current.animationDuration).toBe('0.3s');

    // Advance 600ms to rest step
    act(() => {
      vi.advanceTimersByTime(600);
    });

    // During rest step, activeSectorIndex is null
    expect(result.current.activeSectorIndex).toBeNull();
    expect(result.current.animationDuration).toBeUndefined();

    // Advance 2000ms through rest period to next sequence
    act(() => {
      vi.advanceTimersByTime(2000);
    });

    // Next sequence starts
    expect(result.current.activeSectorIndex).not.toBeNull();
  });

  it('preserves current sequence position and remaining timing on pause and resume', () => {
    const { result, rerender } = renderHook(
      ({ isPlaying }) =>
        usePlaybackEngine({
          isPlaying,
          rate: 60,
          mode: TrainingMode.COMBINATIONS,
          combinations: [testCombo]
        }),
      { initialProps: { isPlaying: true } }
    );

    const firstSector = result.current.activeSectorIndex;
    const initialKey = result.current.animationKey;
    const initialSeq = result.current.currentSequence;
    expect(firstSector).not.toBeNull();
    expect(result.current.playbackState).toBe(PlaybackState.PLAYING);

    // 200ms into the first 600ms punch
    act(() => {
      vi.advanceTimersByTime(200);
    });

    // Pause: active punch remains visible and animation instance/key is preserved
    rerender({ isPlaying: false });
    expect(result.current.activeSectorIndex).toBe(firstSector);
    expect(result.current.animationDuration).toBe('0.3s');
    expect(result.current.animationKey).toBe(initialKey);
    expect(result.current.currentSequence).toBe(initialSeq);
    expect(result.current.playbackState).toBe(PlaybackState.PAUSED);
    expect(vi.getTimerCount()).toBe(0);

    // Advancing timers while paused should do nothing
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(result.current.activeSectorIndex).toBe(firstSector);
    expect(result.current.animationKey).toBe(initialKey);
    expect(result.current.playbackState).toBe(PlaybackState.PAUSED);

    // Resume: continues exact same animation instance without incrementing animationKey
    rerender({ isPlaying: true });
    expect(result.current.activeSectorIndex).toBe(firstSector);
    expect(result.current.animationDuration).toBe('0.3s');
    expect(result.current.animationKey).toBe(initialKey);
    expect(result.current.playbackState).toBe(PlaybackState.PLAYING);
    expect(vi.getTimerCount()).toBe(1);

    // Remaining time in punch 1 was 400ms (600 - 200).
    // Advancing 390ms should still be in punch 1:
    act(() => {
      vi.advanceTimersByTime(390);
    });
    expect(result.current.activeSectorIndex).toBe(firstSector);
    expect(result.current.animationKey).toBe(initialKey);

    // Advancing another 20ms should complete punch 1 and transition to punch 2
    act(() => {
      vi.advanceTimersByTime(20);
    });
    expect(result.current.activeSectorIndex).not.toBeNull();
    expect(result.current.animationKey).toBe(initialKey + 1);
  });

  it('cancels pending playback and clears sequence state on reset', () => {
    const { result, rerender } = renderHook(
      ({ resetCount }) =>
        usePlaybackEngine({
          isPlaying: true,
          rate: 60,
          mode: TrainingMode.COMBINATIONS,
          resetCount,
          combinations: [testCombo]
        }),
      { initialProps: { resetCount: 0 } }
    );

    expect(result.current.activeSectorIndex).not.toBeNull();

    // Trigger reset
    rerender({ resetCount: 1 });
    expect(result.current.activeSectorIndex).toBeNull();
    expect(result.current.currentSequence).toBeNull();
  });

  it('safely cancels active sequence and starts new sequence on mode change', () => {
    const { result, rerender } = renderHook(
      ({ mode }) =>
        usePlaybackEngine({
          isPlaying: true,
          rate: 60,
          mode,
          combinations: [testCombo]
        }),
      { initialProps: { mode: TrainingMode.COMBINATIONS } }
    );

    expect(result.current.currentSequence?.type).toBe('combination');

    // Switch mode to RANDOM_SINGLES
    rerender({ mode: TrainingMode.RANDOM_SINGLES });

    expect(result.current.currentSequence?.type).toBe('single');
    expect(result.current.activeSectorIndex).not.toBeNull();
  });

  it('does not create duplicate scheduling loops when rate changes during playback', () => {
    const { result, rerender } = renderHook(
      ({ rate }) =>
        usePlaybackEngine({
          isPlaying: true,
          rate,
          mode: TrainingMode.COMBINATIONS,
          combinations: [testCombo]
        }),
      { initialProps: { rate: 60 } }
    );

    expect(result.current.activeSectorIndex).not.toBeNull();

    // Change rate mid-playback
    rerender({ rate: 120 });

    // Punch 1 still finishes after remaining time
    act(() => {
      vi.advanceTimersByTime(600);
    });
    expect(result.current.activeSectorIndex).not.toBeNull();
  });

  it('cleans up timers on component unmount', () => {
    const { unmount } = renderHook(() =>
      usePlaybackEngine({
        isPlaying: true,
        rate: 60,
        mode: TrainingMode.COMBINATIONS,
        combinations: [testCombo]
      })
    );

    expect(vi.getTimerCount()).toBe(1);

    unmount();

    expect(vi.getTimerCount()).toBe(0);
  });

  it('handles rapid pause and resume interactions correctly', () => {
    const { result, rerender } = renderHook(
      ({ isPlaying }) =>
        usePlaybackEngine({
          isPlaying,
          rate: 60,
          mode: TrainingMode.COMBINATIONS,
          combinations: [testCombo]
        }),
      { initialProps: { isPlaying: true } }
    );

    const initialSector = result.current.activeSectorIndex;
    const initialKey = result.current.animationKey;
    expect(initialSector).not.toBeNull();

    // Advance slightly
    act(() => {
      vi.advanceTimersByTime(50);
    });

    // Rapid pause-resume cycles preserve exact punch & animationKey without duplicate timers
    rerender({ isPlaying: false });
    expect(result.current.activeSectorIndex).toBe(initialSector);
    expect(result.current.animationKey).toBe(initialKey);
    expect(result.current.playbackState).toBe(PlaybackState.PAUSED);
    expect(vi.getTimerCount()).toBe(0);

    rerender({ isPlaying: true });
    expect(result.current.activeSectorIndex).toBe(initialSector);
    expect(result.current.animationKey).toBe(initialKey);
    expect(result.current.playbackState).toBe(PlaybackState.PLAYING);
    expect(vi.getTimerCount()).toBe(1);

    rerender({ isPlaying: false });
    expect(result.current.activeSectorIndex).toBe(initialSector);
    expect(result.current.animationKey).toBe(initialKey);
    expect(result.current.playbackState).toBe(PlaybackState.PAUSED);
    expect(vi.getTimerCount()).toBe(0);

    rerender({ isPlaying: true });
    expect(result.current.activeSectorIndex).toBe(initialSector);
    expect(result.current.animationKey).toBe(initialKey);
    expect(result.current.playbackState).toBe(PlaybackState.PLAYING);
    expect(vi.getTimerCount()).toBe(1);

    // Advance remaining time (~550ms)
    act(() => {
      vi.advanceTimersByTime(560);
    });

    // Should transition to step 2
    expect(result.current.activeSectorIndex).not.toBeNull();
    expect(result.current.animationKey).toBe(initialKey + 1);
  });

  it('starts a fresh sequence after reset when playback resumes', () => {
    const { result, rerender } = renderHook(
      ({ isPlaying, resetCount }) =>
        usePlaybackEngine({
          isPlaying,
          rate: 60,
          mode: TrainingMode.COMBINATIONS,
          resetCount,
          combinations: [testCombo]
        }),
      { initialProps: { isPlaying: true, resetCount: 0 } }
    );

    expect(result.current.activeSectorIndex).not.toBeNull();

    // Reset while paused (like real app Stop button click)
    rerender({ isPlaying: false, resetCount: 1 });
    expect(result.current.activeSectorIndex).toBeNull();
    expect(result.current.currentSequence).toBeNull();

    // Resume playback after reset
    rerender({ isPlaying: true, resetCount: 1 });
    expect(result.current.activeSectorIndex).not.toBeNull();
    expect(result.current.currentSequence?.id).toContain('test-1-2');
  });

  it('aligns combination punch duration and animation speed to rateCadence when no intervalMs override is present', () => {
    const rateCombo: PunchCombination = {
      id: 'rate-1-2',
      name: 'Rate 1-2',
      punches: [PunchType.LEFT_STRAIGHT, PunchType.RIGHT_STRAIGHT]
    };

    const { result } = renderHook(() =>
      usePlaybackEngine({
        isPlaying: true,
        rate: 60, // 2000ms cadence
        mode: TrainingMode.COMBINATIONS,
        combinations: [rateCombo]
      })
    );

    // At rate 60: duration is 2000ms, animation duration is 1s (2000 / 2 / 1000)
    expect(result.current.activeSectorIndex).not.toBeNull();
    expect(result.current.animationDuration).toBe('1s');

    // Advance 2000ms to punch 2
    act(() => {
      vi.advanceTimersByTime(2000);
    });

    expect(result.current.activeSectorIndex).not.toBeNull();
    expect(result.current.animationDuration).toBe('1s');
  });

  it('plays combination punches at their exact direct sector positions', () => {
    const directCombo: PunchCombination = {
      id: 'direct-head-body',
      name: 'Direct Head Body',
      punches: [
        SectorPosition.UPPER_LEFT_STRAIGHT,
        SectorPosition.UPPER_RIGHT_STRAIGHT,
        SectorPosition.RIGHT_LOWER
      ],
      intervalMs: 500
    };

    const { result } = renderHook(() =>
      usePlaybackEngine({
        isPlaying: true,
        rate: 60,
        mode: TrainingMode.COMBINATIONS,
        combinations: [directCombo]
      })
    );

    // Punch 1: UPPER_LEFT_STRAIGHT
    expect(result.current.activeSectorIndex).toBe(
      sectorPositionsConfig.indexOf(SectorPosition.UPPER_LEFT_STRAIGHT)
    );

    act(() => {
      vi.advanceTimersByTime(500);
    });

    // Punch 2: UPPER_RIGHT_STRAIGHT
    expect(result.current.activeSectorIndex).toBe(
      sectorPositionsConfig.indexOf(SectorPosition.UPPER_RIGHT_STRAIGHT)
    );

    act(() => {
      vi.advanceTimersByTime(500);
    });

    // Punch 3: RIGHT_LOWER
    expect(result.current.activeSectorIndex).toBe(
      sectorPositionsConfig.indexOf(SectorPosition.RIGHT_LOWER)
    );
  });

  it('applies inter-sequence delay between sequences in MIXED mode (single -> delay -> combo -> delay -> single)', () => {
    const directCombo: PunchCombination = {
      id: 'direct-1-2',
      name: 'Direct 1-2',
      punches: [
        SectorPosition.UPPER_LEFT_STRAIGHT,
        SectorPosition.UPPER_RIGHT_STRAIGHT
      ],
      intervalMs: 600
    };

    // Call 1: selectSequence -> 0.8 (SINGLE)
    // Call 2: SectorManager.getRandomIndex -> 0.1
    // Call 3: selectSequence -> 0.2 (COMBO; direct SectorPosition avoids Math.random)
    // Call 4: selectSequence -> 0.8 (SINGLE)
    let callCount = 0;
    const mockRandom = vi.spyOn(Math, 'random').mockImplementation(() => {
      callCount++;
      if (callCount === 1) return 0.8;
      if (callCount === 2) return 0.1;
      if (callCount === 3) return 0.2;
      return 0.8;
    });

    const { result } = renderHook(() =>
      usePlaybackEngine({
        isPlaying: true,
        rate: 60, // 2000ms cadence
        mode: TrainingMode.MIXED,
        mixedProbability: 0.5,
        combinations: [directCombo],
        sequenceDelay: {
          strategy: 'fixed',
          fixedDelayMs: 1200,
          adaptiveMultiplier: 1
        }
      })
    );

    // Sequence 1: single punch (2000ms)
    expect(result.current.currentSequence?.type).toBe('single');
    expect(result.current.activeSectorIndex).not.toBeNull();
    expect(result.current.isDelaying).toBe(false);

    // Single punch completes -> enters 1200ms inter-sequence delay
    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(result.current.isDelaying).toBe(true);
    expect(result.current.currentSequence).toBeNull();
    expect(result.current.activeSectorIndex).toBeNull();

    // Still delaying at 1190ms
    act(() => {
      vi.advanceTimersByTime(1190);
    });
    expect(result.current.isDelaying).toBe(true);

    // At 1200ms -> Sequence 2 (combination) starts immediately with punch 1
    act(() => {
      vi.advanceTimersByTime(10);
    });
    expect(result.current.isDelaying).toBe(false);
    expect(result.current.currentSequence?.type).toBe('combination');
    expect(result.current.activeSectorIndex).not.toBeNull();

    // Intra-combination interval (600ms) runs without inter-sequence delay
    act(() => {
      vi.advanceTimersByTime(600);
    });
    expect(result.current.isDelaying).toBe(false);
    expect(result.current.activeSectorIndex).not.toBeNull();

    // Combo punch 2 finishes (600ms) -> enters 1200ms inter-sequence delay
    act(() => {
      vi.advanceTimersByTime(600);
    });
    expect(result.current.isDelaying).toBe(true);
    expect(result.current.activeSectorIndex).toBeNull();

    // 1200ms delay completes -> Sequence 3 (single punch) starts
    act(() => {
      vi.advanceTimersByTime(1200);
    });
    expect(result.current.isDelaying).toBe(false);
    expect(result.current.currentSequence?.type).toBe('single');
    expect(result.current.activeSectorIndex).not.toBeNull();

    mockRandom.mockRestore();
  });

  it('applies inter-sequence delay between individual punches in RANDOM_SINGLES mode', () => {
    const { result } = renderHook(() =>
      usePlaybackEngine({
        isPlaying: true,
        rate: 120, // 1000ms single punch
        mode: TrainingMode.RANDOM_SINGLES,
        sequenceDelay: {
          strategy: 'fixed',
          fixedDelayMs: 500,
          adaptiveMultiplier: 1
        }
      })
    );

    const firstId = result.current.currentSequence?.id;
    expect(result.current.currentSequence?.type).toBe('single');
    expect(result.current.activeSectorIndex).not.toBeNull();

    // Single punch completes after 1000ms -> enters 500ms inter-sequence delay
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(result.current.isDelaying).toBe(true);
    expect(result.current.activeSectorIndex).toBeNull();

    // Still delaying after 400ms
    act(() => {
      vi.advanceTimersByTime(400);
    });
    expect(result.current.isDelaying).toBe(true);

    // After remaining 100ms, next single punch starts
    act(() => {
      vi.advanceTimersByTime(100);
    });
    expect(result.current.isDelaying).toBe(false);
    expect(result.current.currentSequence?.type).toBe('single');
    expect(result.current.currentSequence?.id).not.toBe(firstId);
    expect(result.current.activeSectorIndex).not.toBeNull();
  });

  it('preserves fixed inter-sequence delay when training rate changes and updates adaptive delay dynamically', () => {
    // Fixed delay stays 700ms across rate changes
    const fixedHook = renderHook(
      ({ rate }) =>
        usePlaybackEngine({
          isPlaying: true,
          rate,
          mode: TrainingMode.COMBINATIONS,
          combinations: [testCombo],
          sequenceDelay: {
            strategy: 'fixed',
            fixedDelayMs: 700,
            adaptiveMultiplier: 1
          }
        }),
      { initialProps: { rate: 60 } }
    );

    fixedHook.rerender({ rate: 240 });

    // Finish combo (600 + 600 = 1200ms)
    act(() => {
      vi.advanceTimersByTime(1200);
    });
    expect(fixedHook.result.current.isDelaying).toBe(true);

    // Fixed delay still 700ms even at fast rate 240
    act(() => {
      vi.advanceTimersByTime(690);
    });
    expect(fixedHook.result.current.isDelaying).toBe(true);

    act(() => {
      vi.advanceTimersByTime(10);
    });
    expect(fixedHook.result.current.isDelaying).toBe(false);
    expect(fixedHook.result.current.activeSectorIndex).not.toBeNull();
    fixedHook.unmount();

    // Adaptive delay recalculates using updated rate on next scheduling decision
    const adaptiveHook = renderHook(
      ({ rate }) =>
        usePlaybackEngine({
          isPlaying: true,
          rate,
          mode: TrainingMode.COMBINATIONS,
          combinations: [testCombo],
          sequenceDelay: {
            strategy: 'adaptive',
            fixedDelayMs: 700,
            adaptiveMultiplier: 1.5
          }
        }),
      { initialProps: { rate: 60 } }
    );

    // Change rate from 60 (2000ms) to 150 (800ms) during active combo
    adaptiveHook.rerender({ rate: 150 });
    expect(vi.getTimerCount()).toBe(1);

    // Finish combo (600 + 600 = 1200ms)
    act(() => {
      vi.advanceTimersByTime(1200);
    });
    expect(adaptiveHook.result.current.isDelaying).toBe(true);

    // Adaptive delay should be 800 * 1.5 = 1200ms
    act(() => {
      vi.advanceTimersByTime(1190);
    });
    expect(adaptiveHook.result.current.isDelaying).toBe(true);

    act(() => {
      vi.advanceTimersByTime(10);
    });
    expect(adaptiveHook.result.current.isDelaying).toBe(false);
    expect(adaptiveHook.result.current.activeSectorIndex).not.toBeNull();
    expect(vi.getTimerCount()).toBe(1);
  });

  it('preserves remaining inter-sequence delay across pause and resume without duplicating timers', () => {
    const { result, rerender } = renderHook(
      ({ isPlaying }) =>
        usePlaybackEngine({
          isPlaying,
          rate: 120,
          mode: TrainingMode.COMBINATIONS,
          combinations: [testCombo],
          sequenceDelay: {
            strategy: 'fixed',
            fixedDelayMs: 1000,
            adaptiveMultiplier: 1
          }
        }),
      { initialProps: { isPlaying: true } }
    );

    // Run through 2-punch combo (600 + 600 = 1200ms) to enter 1000ms delay
    act(() => {
      vi.advanceTimersByTime(1200);
    });
    expect(result.current.isDelaying).toBe(true);
    expect(result.current.activeSectorIndex).toBeNull();

    // Advance 350ms into the 1000ms inter-sequence delay (650ms remaining)
    act(() => {
      vi.advanceTimersByTime(350);
    });

    // Pause during delay
    rerender({ isPlaying: false });
    expect(vi.getTimerCount()).toBe(0);
    expect(result.current.isDelaying).toBe(false);

    // Idle time while paused does not advance delay
    act(() => {
      vi.advanceTimersByTime(3000);
    });
    expect(result.current.activeSectorIndex).toBeNull();

    // Resume: resumes remaining 650ms rather than restarting full 1000ms
    rerender({ isPlaying: true });
    expect(vi.getTimerCount()).toBe(1);
    expect(result.current.isDelaying).toBe(true);
    expect(result.current.activeSectorIndex).toBeNull();

    act(() => {
      vi.advanceTimersByTime(640);
    });
    expect(result.current.isDelaying).toBe(true);
    expect(result.current.activeSectorIndex).toBeNull();

    act(() => {
      vi.advanceTimersByTime(10);
    });
    expect(result.current.isDelaying).toBe(false);
    expect(result.current.activeSectorIndex).not.toBeNull();
    expect(vi.getTimerCount()).toBe(1);
  });

  it('cancels pending inter-sequence delay on reset and applies config changes on next scheduling', () => {
    const { result, rerender } = renderHook(
      ({ isPlaying, resetCount, sequenceDelay }) =>
        usePlaybackEngine({
          isPlaying,
          rate: 120,
          mode: TrainingMode.COMBINATIONS,
          resetCount,
          combinations: [testCombo],
          sequenceDelay
        }),
      {
        initialProps: {
          isPlaying: true,
          resetCount: 0,
          sequenceDelay: {
            strategy: 'fixed' as const,
            fixedDelayMs: 1000,
            adaptiveMultiplier: 1
          }
        }
      }
    );

    // Finish combo to enter inter-sequence delay
    act(() => {
      vi.advanceTimersByTime(1200);
    });
    expect(result.current.isDelaying).toBe(true);
    expect(vi.getTimerCount()).toBe(1);

    // Trigger reset during inter-sequence delay
    rerender({
      isPlaying: false,
      resetCount: 1,
      sequenceDelay: {
        strategy: 'fixed' as const,
        fixedDelayMs: 500,
        adaptiveMultiplier: 1
      }
    });
    expect(vi.getTimerCount()).toBe(0);
    expect(result.current.isDelaying).toBe(false);
    expect(result.current.currentSequence).toBeNull();

    // Advance timers well past old delay — nothing triggers
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(result.current.activeSectorIndex).toBeNull();

    // Restart after reset uses updated 500ms delay after new combo finishes
    rerender({
      isPlaying: true,
      resetCount: 1,
      sequenceDelay: {
        strategy: 'fixed' as const,
        fixedDelayMs: 500,
        adaptiveMultiplier: 1
      }
    });
    expect(result.current.activeSectorIndex).not.toBeNull();

    act(() => {
      vi.advanceTimersByTime(1200);
    });
    expect(result.current.isDelaying).toBe(true);

    act(() => {
      vi.advanceTimersByTime(500);
    });
    expect(result.current.isDelaying).toBe(false);
    expect(result.current.activeSectorIndex).not.toBeNull();
  });

  it('preserves punch order and exact animation instances across pause/resume in a multi-punch combination', () => {
    const orderedCombo: PunchCombination = {
      id: 'ordered-1-2-3',
      name: 'Ordered 1-2-3',
      punches: [
        SectorPosition.UPPER_LEFT_STRAIGHT,
        SectorPosition.UPPER_RIGHT_STRAIGHT,
        SectorPosition.LEFT_LOWER
      ],
      intervalMs: 500
    };

    const s1 = sectorPositionsConfig.indexOf(
      SectorPosition.UPPER_LEFT_STRAIGHT
    );
    const s2 = sectorPositionsConfig.indexOf(
      SectorPosition.UPPER_RIGHT_STRAIGHT
    );
    const s3 = sectorPositionsConfig.indexOf(SectorPosition.LEFT_LOWER);

    const { result, rerender } = renderHook(
      ({ isPlaying }) =>
        usePlaybackEngine({
          isPlaying,
          rate: 60,
          mode: TrainingMode.COMBINATIONS,
          combinations: [orderedCombo],
          sequenceDelay: {
            strategy: 'fixed',
            fixedDelayMs: 800,
            adaptiveMultiplier: 1
          }
        }),
      { initialProps: { isPlaying: true } }
    );

    // Step 1 active
    expect(result.current.activeSectorIndex).toBe(s1);
    const key1 = result.current.animationKey;

    // Pause 200ms into step 1 (300ms remaining)
    act(() => {
      vi.advanceTimersByTime(200);
    });
    rerender({ isPlaying: false });
    expect(result.current.activeSectorIndex).toBe(s1);
    expect(result.current.animationKey).toBe(key1);
    expect(result.current.playbackState).toBe(PlaybackState.PAUSED);

    // Resume and complete step 1
    rerender({ isPlaying: true });
    expect(result.current.activeSectorIndex).toBe(s1);
    expect(result.current.animationKey).toBe(key1);
    act(() => {
      vi.advanceTimersByTime(300);
    });

    // Step 2 active
    expect(result.current.activeSectorIndex).toBe(s2);
    const key2 = result.current.animationKey;
    expect(key2).toBe(key1 + 1);

    // Pause 100ms into step 2 (400ms remaining)
    act(() => {
      vi.advanceTimersByTime(100);
    });
    rerender({ isPlaying: false });
    expect(result.current.activeSectorIndex).toBe(s2);
    expect(result.current.animationKey).toBe(key2);

    // Wait 2s while paused
    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(result.current.activeSectorIndex).toBe(s2);

    // Resume and finish step 2
    rerender({ isPlaying: true });
    act(() => {
      vi.advanceTimersByTime(390);
    });
    expect(result.current.activeSectorIndex).toBe(s2);
    act(() => {
      vi.advanceTimersByTime(10);
    });

    // Step 3 active
    expect(result.current.activeSectorIndex).toBe(s3);
    expect(result.current.animationKey).toBe(key2 + 1);

    // Finish step 3 -> enters inter-sequence delay
    act(() => {
      vi.advanceTimersByTime(500);
    });
    expect(result.current.isDelaying).toBe(true);
    expect(result.current.activeSectorIndex).toBeNull();
  });

  it('preserves active single punch during pause/resume in RANDOM_SINGLES mode and supports pause right after start', () => {
    const { result, rerender } = renderHook(
      ({ isPlaying }) =>
        usePlaybackEngine({
          isPlaying,
          rate: 60, // 2000ms cadence
          mode: TrainingMode.RANDOM_SINGLES,
          sequenceDelay: {
            strategy: 'fixed',
            fixedDelayMs: 500,
            adaptiveMultiplier: 1
          }
        }),
      { initialProps: { isPlaying: true } }
    );

    const activeSector = result.current.activeSectorIndex;
    const activeKey = result.current.animationKey;
    const seqId = result.current.currentSequence?.id;
    expect(activeSector).not.toBeNull();
    expect(result.current.animationDuration).toBe('1s');

    // Pause immediately (0ms elapsed)
    rerender({ isPlaying: false });
    expect(result.current.activeSectorIndex).toBe(activeSector);
    expect(result.current.animationDuration).toBe('1s');
    expect(result.current.animationKey).toBe(activeKey);
    expect(result.current.playbackState).toBe(PlaybackState.PAUSED);

    // Resume and advance 800ms (40% of 2000ms)
    rerender({ isPlaying: true });
    act(() => {
      vi.advanceTimersByTime(800);
    });

    // Pause at 40%
    rerender({ isPlaying: false });
    expect(result.current.activeSectorIndex).toBe(activeSector);
    expect(result.current.animationKey).toBe(activeKey);
    expect(result.current.currentSequence?.id).toBe(seqId);

    // Resume and advance remaining 1200ms
    rerender({ isPlaying: true });
    act(() => {
      vi.advanceTimersByTime(1190);
    });
    expect(result.current.activeSectorIndex).toBe(activeSector);
    expect(result.current.animationKey).toBe(activeKey);

    act(() => {
      vi.advanceTimersByTime(10);
    });
    expect(result.current.isDelaying).toBe(true);
    expect(result.current.activeSectorIndex).toBeNull();
  });

  it('clears paused punch state on reset while paused and on mode change while paused', () => {
    const { result, rerender } = renderHook(
      ({ isPlaying, resetCount, mode }) =>
        usePlaybackEngine({
          isPlaying,
          rate: 60,
          mode,
          resetCount,
          combinations: [testCombo]
        }),
      {
        initialProps: {
          isPlaying: true,
          resetCount: 0,
          mode: TrainingMode.COMBINATIONS
        }
      }
    );

    const firstSector = result.current.activeSectorIndex;
    expect(firstSector).not.toBeNull();

    // Pause during active punch
    act(() => {
      vi.advanceTimersByTime(200);
    });
    rerender({
      isPlaying: false,
      resetCount: 0,
      mode: TrainingMode.COMBINATIONS
    });
    expect(result.current.activeSectorIndex).toBe(firstSector);
    expect(result.current.playbackState).toBe(PlaybackState.PAUSED);

    // Reset while paused
    rerender({
      isPlaying: false,
      resetCount: 1,
      mode: TrainingMode.COMBINATIONS
    });
    expect(result.current.activeSectorIndex).toBeNull();
    expect(result.current.animationDuration).toBeUndefined();
    expect(result.current.currentSequence).toBeNull();
    expect(result.current.playbackState).toBe(PlaybackState.IDLE);
    expect(vi.getTimerCount()).toBe(0);

    // Start again, pause, then change mode while paused
    rerender({
      isPlaying: true,
      resetCount: 1,
      mode: TrainingMode.COMBINATIONS
    });
    expect(result.current.activeSectorIndex).not.toBeNull();

    rerender({
      isPlaying: false,
      resetCount: 1,
      mode: TrainingMode.COMBINATIONS
    });
    expect(result.current.playbackState).toBe(PlaybackState.PAUSED);

    rerender({
      isPlaying: false,
      resetCount: 1,
      mode: TrainingMode.RANDOM_SINGLES
    });
    expect(result.current.activeSectorIndex).toBeNull();
    expect(result.current.currentSequence).toBeNull();
    expect(result.current.playbackState).toBe(PlaybackState.IDLE);

    rerender({
      isPlaying: true,
      resetCount: 1,
      mode: TrainingMode.RANDOM_SINGLES
    });
    expect(result.current.currentSequence?.type).toBe('single');
    expect(result.current.activeSectorIndex).not.toBeNull();
  });
});
