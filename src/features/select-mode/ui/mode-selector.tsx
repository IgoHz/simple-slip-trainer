'use client';

import { memo } from 'react';
import clsx from 'clsx';
import { Button } from '@/shared/ui';
import { useModeSelectorViewModel } from '../model/use-mode-selector-view-model';

export interface ModeSelectorProps {
  className?: string;
}

export function ModeSelector({ className }: ModeSelectorProps) {
  const { options, selectMode } = useModeSelectorViewModel();

  return (
    <div
      className={clsx('flex flex-wrap items-center gap-1', className)}
      role="group"
      aria-label="Training mode"
    >
      <span className="text-sm">Mode:</span>
      <div className="flex flex-wrap gap-1">
        {options.map(({ mode, label, ariaLabel, isActive }) => (
          <Button
            key={mode}
            className={clsx(
              'min-h-control',
              '!px-1.5 !py-1',
              '!text-xs !leading-4',
              'aria-[pressed=true]:!bg-control-active',
              'aria-[pressed=true]:!border-control-active',
              'aria-[pressed=true]:!text-control-active-text'
            )}
            aria-label={ariaLabel}
            aria-pressed={isActive}
            label={label}
            onClick={() => selectMode(mode)}
          />
        ))}
      </div>
    </div>
  );
}

export default memo(ModeSelector);
