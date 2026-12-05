'use client';

import { memo } from 'react';
import clsx from 'clsx';
import { Button, Icon } from '@/shared/ui';

export interface MenuButtonProps {
  className?: string;
  onClick: () => void;
}

export function MenuButton({ className, onClick }: MenuButtonProps) {
  return (
    <Button
      className={clsx(
        'min-h-7 min-w-7 [@media(pointer:coarse)]:min-h-8 [@media(pointer:coarse)]:min-w-8',
        className
      )}
      aria-label="Combination manager"
      title="Combination Manager"
      icon={<Icon iconName="menu" />}
      onClick={onClick}
    />
  );
}

export default memo(MenuButton);
