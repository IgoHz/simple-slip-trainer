'use client';

import { useCallback, useState } from 'react';
import { formatSecondsToTime, useInterval } from '@/shared/lib';
import {
  isPlayingSelector,
  resetSessionSelector,
  setIsPlayingSelector,
  useSessionStore
} from '@/entities/session';

export interface StopwatchViewModel {
  elapsedSeconds: number;
  formattedTime: string;
  isPlaying: boolean;
  isStopDisabled: boolean;
  togglePlayPause: () => void;
  reset: () => void;
}

export function useStopwatchViewModel(): StopwatchViewModel {
  const isPlaying = useSessionStore(isPlayingSelector);
  const setIsPlaying = useSessionStore(setIsPlayingSelector);
  const resetSession = useSessionStore(resetSessionSelector);

  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  const handleInterval = () => {
    setElapsedSeconds((prevTime) => prevTime + 1);
  };

  useInterval(isPlaying, handleInterval, 1000);

  const togglePlayPause = useCallback(() => {
    setIsPlaying(!isPlaying);
  }, [isPlaying, setIsPlaying]);

  const reset = useCallback(() => {
    setElapsedSeconds(0);
    if (typeof resetSession === 'function') {
      resetSession();
    }
  }, [resetSession]);

  return {
    elapsedSeconds,
    formattedTime: formatSecondsToTime(elapsedSeconds),
    isPlaying,
    isStopDisabled: isPlaying || elapsedSeconds === 0,
    togglePlayPause,
    reset
  };
}
