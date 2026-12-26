import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { usePopover } from '@/shared/lib';

function TestPopover({
  disabled = false,
  escapeEventTarget,
  restoreFocusOnEscape = false
}: {
  disabled?: boolean;
  escapeEventTarget?: 'document' | 'window';
  restoreFocusOnEscape?: boolean;
}) {
  const { isOpen, coords, triggerRef, panelRef, toggle } = usePopover<
    HTMLButtonElement,
    HTMLDivElement
  >({
    disabled,
    escapeEventTarget,
    restoreFocusOnEscape,
    calculateCoords: () => ({ top: 10, left: 20, width: 200 })
  });

  return (
    <div>
      <button ref={triggerRef} type="button" onClick={toggle}>
        Toggle
      </button>
      {isOpen && (
        <div ref={panelRef} data-testid="panel" data-top={coords?.top}>
          Panel Content
        </div>
      )}
      <div data-testid="outside">Outside</div>
    </div>
  );
}

describe('usePopover', () => {
  it('toggles open state and computes coordinates', () => {
    render(<TestPopover />);
    expect(screen.queryByTestId('panel')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Toggle' }));
    const panel = screen.getByTestId('panel');
    expect(panel).toBeInTheDocument();
    expect(panel).toHaveAttribute('data-top', '10');

    fireEvent.click(screen.getByRole('button', { name: 'Toggle' }));
    expect(screen.queryByTestId('panel')).not.toBeInTheDocument();
  });

  it('closes on outside pointer down and ignores clicks inside panel', () => {
    render(<TestPopover />);
    fireEvent.click(screen.getByRole('button', { name: 'Toggle' }));

    fireEvent.mouseDown(screen.getByTestId('panel'));
    expect(screen.getByTestId('panel')).toBeInTheDocument();

    fireEvent.mouseDown(screen.getByTestId('outside'));
    expect(screen.queryByTestId('panel')).not.toBeInTheDocument();
  });

  it('closes on Escape and restores focus to trigger when enabled', () => {
    render(
      <TestPopover escapeEventTarget="document" restoreFocusOnEscape={true} />
    );
    const trigger = screen.getByRole('button', { name: 'Toggle' });
    fireEvent.click(trigger);
    expect(screen.getByTestId('panel')).toBeInTheDocument();

    const focusSpy = vi.spyOn(trigger, 'focus');
    fireEvent.keyDown(document, { key: 'Escape' });

    expect(screen.queryByTestId('panel')).not.toBeInTheDocument();
    expect(focusSpy).toHaveBeenCalledTimes(1);
  });

  it('does not open when disabled', () => {
    render(<TestPopover disabled={true} />);
    fireEvent.click(screen.getByRole('button', { name: 'Toggle' }));
    expect(screen.queryByTestId('panel')).not.toBeInTheDocument();
  });
});
