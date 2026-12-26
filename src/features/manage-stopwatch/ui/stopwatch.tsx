'use client';

import clsx from 'clsx';
import { useStopwatchViewModel } from '../model/use-stopwatch-view-model';
import PlayPauseButton from './play-pause-button';
import StopButton from './stop-button';

export interface StopwatchProps {
  className?: string;
  labelClassName?: string;
}

export default function Stopwatch({
  className,
  labelClassName
}: StopwatchProps) {
  const { formattedTime, isPlaying, isStopDisabled, togglePlayPause, reset } =
    useStopwatchViewModel();

  return (
    <div className={clsx('flex flex-nowrap items-center gap-1', className)}>
      <span className={clsx('text-sm', labelClassName)}>Time:</span>
      <span className="inline-block min-w-[3.5rem] text-center text-sm leading-4 tabular-nums">
        {formattedTime}
      </span>
      <PlayPauseButton isPlaying={isPlaying} onClick={togglePlayPause} />
      <StopButton disabled={isStopDisabled} onClick={reset} />
    </div>
  );
}
