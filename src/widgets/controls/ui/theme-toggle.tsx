'use client';

import { memo } from 'react';
import clsx from 'clsx';
import { Button, Icon } from '@/shared/ui';
import { useTheme } from '@/app/theme-provider';

export interface ThemeToggleProps {
  className?: string;
  labelClassName?: string;
}

export function ThemeToggle({ className, labelClassName }: ThemeToggleProps) {
  const { theme, toggleTheme } = useTheme();
  const nextTheme = theme === 'dark' ? 'light' : 'dark';

  return (
    <div
      className={clsx(
        'flex items-center gap-[var(--padding-normal)]',
        className
      )}
    >
      <Button
        className="min-h-7 min-w-7 [@media(pointer:coarse)]:min-h-8 [@media(pointer:coarse)]:min-w-8"
        aria-label={`Switch to ${nextTheme} theme`}
        aria-pressed={theme === 'light'}
        title={`Current theme: ${theme}. Switch to ${nextTheme} theme`}
        icon={<Icon iconName={theme === 'dark' ? 'sun' : 'moon'} />}
        onClick={toggleTheme}
      />
      <span className={clsx('text-sm capitalize', labelClassName)}>
        Theme: {theme}
      </span>
    </div>
  );
}

export default memo(ThemeToggle);
