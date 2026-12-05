import { memo } from 'react';
import { Button, Icon } from '@/shared/ui';

export interface StopButtonProps {
  disabled: boolean;
  onClick: () => void;
}

function StopButton({ disabled, onClick }: StopButtonProps) {
  return (
    <Button
      className="min-h-7 min-w-7 [@media(pointer:coarse)]:min-h-8 [@media(pointer:coarse)]:min-w-8"
      aria-label="Stop button"
      icon={<Icon iconName="stop" />}
      disabled={disabled}
      onClick={onClick}
    />
  );
}

export default memo(StopButton);
