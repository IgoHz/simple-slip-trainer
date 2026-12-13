import { memo } from 'react';
import clsx from 'clsx';
import { Icon } from '../icon';

function InputSkeleton() {
  return (
    <div
      className={clsx(
        'inline-flex items-center justify-center',
        'font-sans text-sm leading-4',
        'max-h-control min-h-control w-16',
        'p-1',
        'text-center',
        'text-control-text bg-control-background',
        'border-2 border-border',
        'opacity-60 cursor-not-allowed'
      )}
      data-testid="input-skeleton"
    >
      <Icon iconName="loading" />
    </div>
  );
}

export default memo(InputSkeleton);
