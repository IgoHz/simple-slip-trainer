import type { PopoverCoords } from '@/shared/lib/index.server';

export function calculateDelayPopoverCoords(
  triggerEl: HTMLElement
): PopoverCoords {
  const rect = triggerEl.getBoundingClientRect();
  const panelWidth = Math.min(320, window.innerWidth - 16);
  const spaceBelow = window.innerHeight - rect.bottom;
  const estimatedHeight = 200;
  const showAbove = spaceBelow < estimatedHeight && rect.top > spaceBelow;
  const top = showAbove
    ? Math.max(8, rect.top - estimatedHeight - 4)
    : rect.bottom + 4;

  let left = rect.right - panelWidth;
  if (left < 8) {
    left = Math.max(8, rect.left);
  }
  if (left + panelWidth > window.innerWidth - 8) {
    left = Math.max(8, window.innerWidth - panelWidth - 8);
  }

  return { top, left, width: panelWidth };
}
