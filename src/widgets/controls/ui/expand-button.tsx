import { memo } from 'react';
import clsx from 'clsx';
import { Button, Icon } from '@/shared/ui';

export interface ExpandButtonProps {
  className?: string;
  isExpanded: boolean;
  ariaControls?: string;
  onClick: () => void;
}

function ExpandButton({
  className,
  isExpanded,
  ariaControls,
  onClick
}: ExpandButtonProps) {
  return (
    <Button
      className={clsx('min-h-control min-w-control', className)}
      aria-label={isExpanded ? 'Collapse button' : 'Expand button'}
      aria-expanded={isExpanded}
      aria-controls={ariaControls}
      title={isExpanded ? 'Hide training controls' : 'Show training controls'}
      icon={
        isExpanded ? <Icon iconName="collapse" /> : <Icon iconName="expand" />
      }
      onClick={onClick}
    />
  );
}

export default memo(ExpandButton);
