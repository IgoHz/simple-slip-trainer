'use client';

import { RefObject, useCallback, useEffect, useRef, useState } from 'react';

export interface PopoverCoords {
  top: number;
  left: number;
  width: number;
}

export interface UsePopoverOptions {
  disabled?: boolean;
  calculateCoords: (triggerElement: HTMLElement) => PopoverCoords | null;
  restoreFocusOnEscape?: boolean;
  escapeEventTarget?: 'document' | 'window';
}

export interface UsePopoverResult<
  TTrigger extends HTMLElement = HTMLButtonElement,
  TPanel extends HTMLElement = HTMLDivElement
> {
  isOpen: boolean;
  coords: PopoverCoords | null;
  triggerRef: RefObject<TTrigger | null>;
  panelRef: RefObject<TPanel | null>;
  open: () => void;
  close: () => void;
  toggle: () => void;
}

export function usePopover<
  TTrigger extends HTMLElement = HTMLButtonElement,
  TPanel extends HTMLElement = HTMLDivElement
>({
  disabled = false,
  calculateCoords,
  restoreFocusOnEscape = false,
  escapeEventTarget
}: UsePopoverOptions): UsePopoverResult<TTrigger, TPanel> {
  const [isOpen, setIsOpen] = useState(false);
  const [coords, setCoords] = useState<PopoverCoords | null>(null);

  const triggerRef = useRef<TTrigger | null>(null);
  const panelRef = useRef<TPanel | null>(null);
  const calculateCoordsRef = useRef(calculateCoords);

  useEffect(() => {
    calculateCoordsRef.current = calculateCoords;
  }, [calculateCoords]);

  const computeCoords = useCallback((): PopoverCoords | null => {
    if (!triggerRef.current) return null;
    return calculateCoordsRef.current(triggerRef.current);
  }, []);

  const open = useCallback(() => {
    if (disabled) return;
    setCoords(computeCoords());
    setIsOpen(true);
  }, [disabled, computeCoords]);

  const close = useCallback(() => {
    setIsOpen(false);
    setCoords(null);
  }, []);

  const toggle = useCallback(() => {
    if (disabled) return;
    setIsOpen((prev) => {
      const next = !prev;
      if (next) {
        setCoords(computeCoords());
      } else {
        setCoords(null);
      }
      return next;
    });
  }, [disabled, computeCoords]);

  useEffect(() => {
    if (!isOpen) {
      setCoords(null);
      return;
    }

    const updatePosition = () => {
      const nextCoords = computeCoords();
      if (nextCoords) {
        setCoords(nextCoords);
      }
    };

    updatePosition();

    const handlePointerDown = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Node;
      if (
        triggerRef.current?.contains(target) ||
        panelRef.current?.contains(target)
      ) {
        return;
      }
      close();
    };

    window.addEventListener('scroll', updatePosition, true);
    window.addEventListener('resize', updatePosition);
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('touchstart', handlePointerDown);

    let cleanupEscape: (() => void) | undefined;
    if (escapeEventTarget) {
      const target = escapeEventTarget === 'window' ? window : document;
      const handleKeyDown = (event: Event) => {
        const keyEvent = event as KeyboardEvent;
        if (keyEvent.key === 'Escape') {
          keyEvent.stopPropagation();
          close();
          if (restoreFocusOnEscape) {
            triggerRef.current?.focus();
          }
        }
      };
      target.addEventListener('keydown', handleKeyDown);
      cleanupEscape = () =>
        target.removeEventListener('keydown', handleKeyDown);
    }

    return () => {
      window.removeEventListener('scroll', updatePosition, true);
      window.removeEventListener('resize', updatePosition);
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('touchstart', handlePointerDown);
      cleanupEscape?.();
    };
  }, [isOpen, computeCoords, close, escapeEventTarget, restoreFocusOnEscape]);

  return {
    isOpen,
    coords,
    triggerRef,
    panelRef,
    open,
    close,
    toggle
  };
}
