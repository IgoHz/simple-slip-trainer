import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Controls } from '@/widgets/controls';
import { ThemeProvider } from '@/app/theme-provider';

function renderControls() {
  return render(
    <ThemeProvider>
      <Controls />
    </ThemeProvider>
  );
}

describe('Controls', () => {
  beforeEach(() => {
    window.localStorage.clear();
    delete document.documentElement.dataset.theme;
  });

  it('renders a single application heading', () => {
    renderControls();
    const headings = screen.getAllByRole('heading', { level: 1 });
    expect(headings).toHaveLength(1);
    expect(headings[0]).toHaveAccessibleName(/simple slip trainer/i);
  });

  it('renders semantic control groups for execution and configuration', () => {
    renderControls();
    expect(
      screen.getByRole('group', { name: /training execution/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('group', { name: /training configuration/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('group', { name: /training mode/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('group', { name: /training rate/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('group', { name: /inter-sequence delay/i })
    ).toBeInTheDocument();
  });

  it('renders expand button with disclosure attributes', () => {
    renderControls();
    const expandBtn = screen.getByRole('button', { name: /expand button/i });
    const configGroup = screen.getByRole('group', {
      name: /training configuration/i
    });

    expect(expandBtn).toHaveAttribute('aria-expanded', 'false');
    expect(expandBtn).toHaveAttribute('aria-controls', configGroup.id);
  });

  it('renders stopwatch controls', () => {
    renderControls();
    expect(screen.getByText('Time:')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /play button/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /stop button/i })
    ).toBeInTheDocument();
  });

  it('renders mode selector, rate controls, and theme toggle', () => {
    renderControls();
    expect(screen.getByText('Mode:')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /random singles mode/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /combinations mode/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /mixed mode/i })
    ).toBeInTheDocument();
    expect(screen.getByLabelText(/rate counter input/i)).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Switch to light theme' })
    ).toBeInTheDocument();
  });

  it('renders menu button for combination manager', () => {
    renderControls();
    expect(
      screen.getByRole('button', { name: /combination manager/i })
    ).toBeInTheDocument();
  });

  it('opens and closes combination manager via menu button', async () => {
    const user = userEvent.setup();
    renderControls();

    expect(
      screen.queryByRole('dialog', { name: /punch combinations/i })
    ).not.toBeInTheDocument();

    await user.click(
      screen.getByRole('button', { name: /combination manager/i })
    );

    expect(
      screen.getByRole('dialog', { name: /punch combinations/i })
    ).toBeInTheDocument();

    await user.click(
      screen.getByRole('button', { name: /close combination manager/i })
    );

    expect(
      screen.queryByRole('dialog', { name: /punch combinations/i })
    ).not.toBeInTheDocument();
  });

  it('toggles expand/collapse state without resetting training or theme state', async () => {
    const user = userEvent.setup();
    renderControls();

    const combosBtn = screen.getByRole('button', {
      name: /combinations mode/i
    });
    await user.click(combosBtn);
    expect(combosBtn).toHaveAttribute('aria-pressed', 'true');

    await user.click(
      screen.getByRole('button', { name: 'Switch to light theme' })
    );
    expect(
      screen.getByRole('button', { name: 'Switch to dark theme' })
    ).toHaveAttribute('aria-pressed', 'true');

    const expandBtn = screen.getByRole('button', { name: /expand button/i });
    await user.click(expandBtn);

    const collapseBtn = screen.getByRole('button', {
      name: /collapse button/i
    });
    expect(collapseBtn).toHaveAttribute('aria-expanded', 'true');
    expect(combosBtn).toHaveAttribute('aria-pressed', 'true');
    expect(
      screen.getByRole('button', { name: 'Switch to dark theme' })
    ).toHaveAttribute('aria-pressed', 'true');

    await user.click(collapseBtn);
    expect(
      screen.getByRole('button', { name: /expand button/i })
    ).toHaveAttribute('aria-expanded', 'false');
    expect(combosBtn).toHaveAttribute('aria-pressed', 'true');
  });
});
