import { ComponentProps, memo } from 'react';
import clsx from 'clsx';
import InputSkeleton from './input-skeleton';

export interface InputProps extends ComponentProps<'input'> {
  isLoading?: boolean;
}

function Input({ isLoading, className, ...restProps }: InputProps) {
  if (isLoading) {
    return <InputSkeleton />;
  }

  return (
    <input
      className={clsx(
        'font-sans text-sm leading-4',
        'min-h-control max-h-control',
        'p-1',
        'text-control-text bg-control-background',
        'border-2 border-border',
        'transition-colors duration-200 ease-in-out',
        'focus:outline-1 focus:outline-border',
        'disabled:opacity-60 disabled:cursor-not-allowed',
        className
      )}
      {...restProps}
    />
  );
}

export default memo(Input);
