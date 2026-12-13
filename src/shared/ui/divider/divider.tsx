import { ComponentProps, memo } from 'react';
import clsx from 'clsx';

export interface DividerProps extends ComponentProps<'span'> {
  orientation?: 'horizontal' | 'vertical';
}

function Divider({
  orientation = 'horizontal',
  className,
  ...restProps
}: DividerProps) {
  return (
    <span
      aria-hidden="true"
      className={clsx(
        'block shrink-0 border-border',
        orientation === 'horizontal'
          ? 'w-full h-0 border-t-2'
          : 'w-0 h-[var(--size-divider-height)] border-l-2',
        className
      )}
      {...restProps}
    />
  );
}

export default memo(Divider);
