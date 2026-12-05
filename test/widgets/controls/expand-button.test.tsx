import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ExpandButton } from '@/widgets/controls';
import { vi } from 'vitest';

describe('ExpandButton', () => {
  it('renders expand button when not expanded', () => {
    render(<ExpandButton isExpanded={false} onClick={() => {}} />);
    const button = screen.getByRole('button', { name: /expand button/i });
    expect(button).toBeInTheDocument();
    expect(button).toHaveAttribute('aria-expanded', 'false');
  });

  it('renders collapse button when expanded', () => {
    render(<ExpandButton isExpanded={true} onClick={() => {}} />);
    const button = screen.getByRole('button', { name: /collapse button/i });
    expect(button).toBeInTheDocument();
    expect(button).toHaveAttribute('aria-expanded', 'true');
  });

  it('forwards aria-controls when provided', () => {
    render(
      <ExpandButton
        isExpanded={false}
        ariaControls="config-panel"
        onClick={() => {}}
      />
    );
    expect(screen.getByRole('button')).toHaveAttribute(
      'aria-controls',
      'config-panel'
    );
  });

  it('calls onClick when clicked', async () => {
    const user = userEvent.setup();
    const handleClick = vi.fn();
    render(<ExpandButton isExpanded={false} onClick={handleClick} />);
    await user.click(screen.getByRole('button', { name: /expand button/i }));
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('applies className', () => {
    render(
      <ExpandButton
        className="test-class"
        isExpanded={false}
        onClick={() => {}}
      />
    );
    expect(screen.getByRole('button')).toHaveClass('test-class');
  });
});
