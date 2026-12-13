import { act, fireEvent, render, screen } from '@testing-library/react';
import { SequenceDelayControl } from '@/features/configure-delay';
import {
  createDefaultModeSequenceDelays,
  DEFAULT_MODE_SEQUENCE_DELAYS,
  MAX_SEQUENCE_DELAY_MS,
  MIN_SEQUENCE_DELAY_MS,
  RATE_COUNTER_MIN_VALUE,
  SEQUENCE_DELAY_STEP_MS,
  TrainingMode,
  useSessionStore
} from '@/entities/session';

describe('SequenceDelayControl', () => {
  beforeEach(() => {
    window.localStorage.clear();
    useSessionStore.setState({
      rate: RATE_COUNTER_MIN_VALUE,
      isPlaying: false,
      mode: TrainingMode.RANDOM_SINGLES,
      sequenceDelays: createDefaultModeSequenceDelays()
    });
  });

  function openDelayPopover() {
    const trigger = screen.getByRole('button', {
      name: /configure inter-sequence delay/i
    });
    fireEvent.click(trigger);
    return trigger;
  }

  it('displays summary trigger and adaptive defaults with calculated preview', () => {
    render(<SequenceDelayControl />);

    const trigger = screen.getByRole('button', {
      name: /configure inter-sequence delay for singles mode/i
    });
    const panel = screen.getByRole('region', {
      name: /inter-sequence delay settings/i
    });
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(trigger).toHaveTextContent('×0.5 (1000ms)');
    expect(panel).toHaveAttribute('data-open', 'false');

    fireEvent.click(trigger);
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    expect(panel).toHaveAttribute('data-open', 'true');

    expect(screen.getByTestId('delay-active-mode')).toHaveTextContent(
      '(Singles)'
    );
    expect(
      screen.getByRole('button', { name: /adaptive delay strategy/i })
    ).toHaveAttribute('aria-pressed', 'true');
    expect(
      screen.getByRole('button', { name: /fixed delay strategy/i })
    ).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByTestId('adaptive-multiplier-value')).toHaveTextContent(
      '×0.5'
    );
    expect(screen.getByTestId('adaptive-delay-preview')).toHaveTextContent(
      'Tempo: 2000 ms · Recovery: 1000 ms'
    );
  });

  it('updates adaptive multiplier via slider and reflects tempo changes in preview', () => {
    useSessionStore.setState({
      rate: 150, // 800ms base tempo
      mode: TrainingMode.COMBINATIONS
    });
    render(<SequenceDelayControl />);
    openDelayPopover();

    expect(screen.getByTestId('delay-active-mode')).toHaveTextContent(
      '(Combos)'
    );

    const slider = screen.getByLabelText(/adaptive delay multiplier/i);
    fireEvent.change(slider, { target: { value: '1.5' } });

    expect(screen.getByTestId('adaptive-multiplier-value')).toHaveTextContent(
      '×1.5'
    );
    expect(screen.getByTestId('adaptive-delay-preview')).toHaveTextContent(
      'Tempo: 800 ms · Recovery: 1200 ms'
    );
  });

  it('switches to fixed mode, validates numeric input, and clamps out-of-range values', () => {
    render(<SequenceDelayControl />);
    openDelayPopover();

    fireEvent.click(
      screen.getByRole('button', { name: /fixed delay strategy/i })
    );

    const input = screen.getByLabelText(/fixed delay in milliseconds/i);
    expect(input).toHaveValue(
      String(
        DEFAULT_MODE_SEQUENCE_DELAYS[TrainingMode.RANDOM_SINGLES].fixedDelayMs
      )
    );

    // Rejects non-numeric input
    fireEvent.change(input, { target: { value: 'abc' } });
    expect(input).toHaveValue('1000');

    // Accepts valid numeric value
    fireEvent.change(input, { target: { value: '1400' } });
    expect(
      useSessionStore.getState().sequenceDelays[TrainingMode.RANDOM_SINGLES]
        .fixedDelayMs
    ).toBe(1400);

    // Stepper buttons increment and decrement
    fireEvent.click(
      screen.getByRole('button', { name: /increase fixed delay/i })
    );
    expect(
      useSessionStore.getState().sequenceDelays[TrainingMode.RANDOM_SINGLES]
        .fixedDelayMs
    ).toBe(1400 + SEQUENCE_DELAY_STEP_MS);

    fireEvent.click(
      screen.getByRole('button', { name: /decrease fixed delay/i })
    );
    expect(
      useSessionStore.getState().sequenceDelays[TrainingMode.RANDOM_SINGLES]
        .fixedDelayMs
    ).toBe(1400);

    // Clamps below minimum on blur
    fireEvent.change(input, { target: { value: '10' } });
    fireEvent.blur(input);
    expect(
      useSessionStore.getState().sequenceDelays[TrainingMode.RANDOM_SINGLES]
        .fixedDelayMs
    ).toBe(MIN_SEQUENCE_DELAY_MS);
    expect(
      screen.getByRole('button', { name: /decrease fixed delay/i })
    ).toBeDisabled();

    // Clamps above maximum on Enter
    fireEvent.change(input, { target: { value: '99999' } });
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(
      useSessionStore.getState().sequenceDelays[TrainingMode.RANDOM_SINGLES]
        .fixedDelayMs
    ).toBe(MAX_SEQUENCE_DELAY_MS);
    expect(
      screen.getByRole('button', { name: /increase fixed delay/i })
    ).toBeDisabled();
  });

  it('retains independent delay settings per mode and stays interactive while playing', () => {
    useSessionStore.setState({ isPlaying: true });
    const { rerender } = render(<SequenceDelayControl />);
    openDelayPopover();

    fireEvent.click(
      screen.getByRole('button', { name: /fixed delay strategy/i })
    );
    const input = screen.getByLabelText(/fixed delay in milliseconds/i);
    expect(input).not.toBeDisabled();
    fireEvent.change(input, { target: { value: '1600' } });

    // Switch to MIXED mode
    act(() => {
      useSessionStore.getState().setMode(TrainingMode.MIXED);
    });
    rerender(<SequenceDelayControl />);

    expect(screen.getByTestId('delay-active-mode')).toHaveTextContent(
      '(Mixed)'
    );
    expect(
      screen.getByRole('button', { name: /adaptive delay strategy/i })
    ).toHaveAttribute('aria-pressed', 'true');

    // Switch back to RANDOM_SINGLES -> fixed 1600ms preserved
    act(() => {
      useSessionStore.getState().setMode(TrainingMode.RANDOM_SINGLES);
    });
    rerender(<SequenceDelayControl />);

    expect(
      screen.getByRole('button', { name: /fixed delay strategy/i })
    ).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByLabelText(/fixed delay in milliseconds/i)).toHaveValue(
      '1600'
    );
  });

  it('closes popover on close button click, outside click, and Escape key', () => {
    render(<SequenceDelayControl />);

    const trigger = openDelayPopover();
    const panel = screen.getByRole('region', {
      name: /inter-sequence delay settings/i
    });
    expect(panel).toHaveAttribute('data-open', 'true');

    fireEvent.click(
      screen.getByRole('button', { name: /close delay settings/i })
    );
    expect(panel).toHaveAttribute('data-open', 'false');

    fireEvent.click(trigger);
    expect(panel).toHaveAttribute('data-open', 'true');

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(panel).toHaveAttribute('data-open', 'false');

    fireEvent.click(trigger);
    expect(panel).toHaveAttribute('data-open', 'true');
    fireEvent.mouseDown(document.body);
    expect(panel).toHaveAttribute('data-open', 'false');
  });
});
