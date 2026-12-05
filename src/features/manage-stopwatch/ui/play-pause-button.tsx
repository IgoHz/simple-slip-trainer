import { memo } from 'react';
import { Button, Icon } from '@/shared/ui';

export interface PlayPauseButtonProps {
  isPlaying: boolean;
  onClick: () => void;
}

function PlayPauseButton({ isPlaying, onClick }: PlayPauseButtonProps) {
  return (
    <Button
      className="min-h-7 min-w-7 [@media(pointer:coarse)]:min-h-8 [@media(pointer:coarse)]:min-w-8"
      aria-label={isPlaying ? 'Pause button' : 'Play button'}
      icon={isPlaying ? <Icon iconName="pause" /> : <Icon iconName="play" />}
      onClick={onClick}
    />
  );
}

export default memo(PlayPauseButton);
