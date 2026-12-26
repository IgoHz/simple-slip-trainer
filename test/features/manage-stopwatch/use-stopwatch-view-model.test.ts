import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useSessionStore } from '@/entities/session';
import { useStopwatchViewModel } from '@/features/manage-stopwatch';

describe('useStopwatchViewModel', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    act(() => {
      useSessionStore.setState({ isPlaying: false, resetCount: 0 });
    });
  });

  afterEach(() => {
    vi.clearAllTimers();
    vi.useRealTimers();
  });

  it('starts stopped with 00:00 and disabled stop button', () => {
    const { result } = renderHook(() => useStopwatchViewModel());

    expect(result.current.elapsedSeconds).toBe(0);
    expect(result.current.formattedTime).toBe('00:00');
    expect(result.current.isPlaying).toBe(false);
    expect(result.current.isStopDisabled).toBe(true);
  });

  it('increments time while playing and resets cleanly', () => {
    const { result } = renderHook(() => useStopwatchViewModel());

    act(() => {
      result.current.togglePlayPause();
    });

    expect(result.current.isPlaying).toBe(true);
    expect(result.current.isStopDisabled).toBe(true);

    act(() => {
      vi.advanceTimersByTime(65_000);
    });

    expect(result.current.elapsedSeconds).toBe(65);
    expect(result.current.formattedTime).toBe('01:05');

    act(() => {
      result.current.togglePlayPause();
    });

    expect(result.current.isPlaying).toBe(false);
    expect(result.current.isStopDisabled).toBe(false);

    act(() => {
      result.current.reset();
    });

    expect(result.current.elapsedSeconds).toBe(0);
    expect(result.current.formattedTime).toBe('00:00');
    expect(useSessionStore.getState().resetCount).toBe(1);
  });
});
