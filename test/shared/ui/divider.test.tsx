import { render } from '@testing-library/react';
import { Divider } from '@/shared/ui';

describe('Divider', () => {
  it('renders horizontal divider by default with thick border', () => {
    const { container } = render(<Divider />);
    const el = container.firstElementChild;
    expect(el).toHaveAttribute('aria-hidden', 'true');
    expect(el).toHaveClass('w-full', 'h-0', 'border-t-2', 'border-border');
  });

  it('renders vertical divider when orientation is vertical', () => {
    const { container } = render(<Divider orientation="vertical" />);
    const el = container.firstElementChild;
    expect(el).toHaveAttribute('aria-hidden', 'true');
    expect(el).toHaveClass('w-0', 'border-l-2', 'border-border');
  });
});
