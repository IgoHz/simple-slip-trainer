import { fireEvent, render, screen } from '@testing-library/react';
import { Slider } from '@/shared/ui';
import { vi } from 'vitest';

describe('Slider', () => {
  it('renders a range slider element', () => {
    render(<Slider aria-label="Test slider" />);
    expect(
      screen.getByRole('slider', { name: /test slider/i })
    ).toHaveAttribute('type', 'range');
  });

  it('computes --slider-progress CSS variable from min, max, and value', () => {
    render(
      <Slider
        aria-label="Progress slider"
        min={0}
        max={200}
        value={50}
        onChange={vi.fn()}
      />
    );
    const slider = screen.getByRole('slider', { name: /progress slider/i });
    expect(slider).toHaveStyle('--slider-progress: 25%');
  });

  it('falls back to 0% progress when bounds are equal or invalid', () => {
    render(
      <Slider
        aria-label="Fallback slider"
        min={10}
        max={10}
        value={10}
        onChange={vi.fn()}
      />
    );
    expect(
      screen.getByRole('slider', { name: /fallback slider/i })
    ).toHaveStyle('--slider-progress: 0%');
  });

  it('calls onChange when value changes and supports disabled state', () => {
    const handleChange = vi.fn();
    const { rerender } = render(
      <Slider
        aria-label="Interactive slider"
        min={0.25}
        max={3}
        step={0.25}
        value={1}
        onChange={handleChange}
      />
    );

    const slider = screen.getByRole('slider', { name: /interactive slider/i });
    fireEvent.change(slider, { target: { value: '1.5' } });
    expect(handleChange).toHaveBeenCalled();

    rerender(
      <Slider
        aria-label="Interactive slider"
        min={0.25}
        max={3}
        step={0.25}
        value={1}
        disabled
        onChange={handleChange}
      />
    );
    expect(slider).toBeDisabled();
  });
});
