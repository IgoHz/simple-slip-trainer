import { act, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { TrainingMode, useSessionStore } from '@/entities/session';
import { Sectors } from '@/widgets/sectors';

describe('Sectors', () => {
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

  it('renders all 8 punch fist images (4 hooks and 4 straights)', () => {
    render(<Sectors />);
    const images = screen.getAllByAltText('Fist image');
    expect(images).toHaveLength(8);
  });

  it('freezes the active punch DOM animation on pause, resumes the same instance, and clears on reset', () => {
    render(<Sectors />);

    // Start training (rate 60 => 2000ms punch duration, 1s CSS animation duration)
    act(() => {
      useSessionStore.getState().setIsPlaying(true);
    });

    const images = screen.getAllByAltText('Fist image');
    const activeBeforePause = images.find(
      (img) => img.style.animationPlayState === 'running'
    );
    expect(activeBeforePause).toBeDefined();
    expect(activeBeforePause).toHaveStyle({
      animationDuration: '1s',
      animationPlayState: 'running'
    });

    // Advance 800ms (40% of 2000ms) and pause
    act(() => {
      vi.advanceTimersByTime(800);
    });
    act(() => {
      useSessionStore.getState().setIsPlaying(false);
    });

    // Same element stays mounted and frozen with animation-play-state: paused
    expect(activeBeforePause).toHaveStyle({
      animationDuration: '1s',
      animationPlayState: 'paused'
    });
    expect(
      screen
        .getAllByAltText('Fist image')
        .filter((img) => img.style.animationPlayState === 'paused')
    ).toHaveLength(1);

    // Waiting while paused keeps the punch frozen and does not advance
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(activeBeforePause).toHaveStyle({
      animationDuration: '1s',
      animationPlayState: 'paused'
    });

    // Resume: exact same DOM element continues running
    act(() => {
      useSessionStore.getState().setIsPlaying(true);
    });
    expect(activeBeforePause).toHaveStyle({
      animationDuration: '1s',
      animationPlayState: 'running'
    });

    // Remaining time is 1200ms: still on same punch at 1190ms
    act(() => {
      vi.advanceTimersByTime(1190);
    });
    expect(activeBeforePause).toHaveStyle({
      animationDuration: '1s',
      animationPlayState: 'running'
    });

    // Completing remaining 10ms ends the punch and enters delay / next punch
    act(() => {
      vi.advanceTimersByTime(10);
    });

    // Pause again and reset while paused: clears active animation cleanly
    act(() => {
      useSessionStore.getState().setIsPlaying(false);
    });
    act(() => {
      useSessionStore.getState().resetSession();
    });

    for (const img of screen.getAllByAltText('Fist image')) {
      expect(img.style.animationPlayState).toBe('');
      expect(img.style.animationDuration).toBe('');
    }
  });
});
