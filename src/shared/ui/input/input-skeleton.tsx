import { memo } from 'react';
import clsx from 'clsx';
import { Icon } from '../icon';

function InputSkeleton() {
  return (
    <div
      className={clsx(
        'inline-flex items-center justify-center',
        'font-sans text-sm leading-4',
        'max-h-7 min-h-7 w-16',
        'p-[var(--padding-normal)]',
        'text-center',
        'text-theme-text bg-theme-background',
        'border-2 border-theme-border',
        'opacity-60 cursor-not-allowed',
        '[@media(pointer:coarse)]:min-h-8 [@media(pointer:coarse)]:max-h-8'
      )}
      data-testid="input-skeleton"
    >
      <Icon iconName="loading" />
    </div>
  );
}

export default memo(InputSkeleton);
