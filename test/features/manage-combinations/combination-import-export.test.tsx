import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  COMBINATIONS_EXPORT_FORMAT,
  COMBINATIONS_EXPORT_VERSION,
  PunchCombination,
  serializeCombinationsExport,
  useCombinationStore
} from '@/entities/combination';
import { PunchType, SectorPosition } from '@/entities/sector';
import {
  CombinationManager,
  downloadCombinationsFile
} from '@/features/manage-combinations';

function createJsonFile(content: string, name = 'combos.json'): File {
  return new File([content], name, { type: 'application/json' });
}

describe('CombinationManager Import & Export', () => {
  beforeEach(() => {
    localStorage.clear();
    useCombinationStore.getState().setCombinations([
      {
        id: 'existing-1',
        name: 'Existing Jab-Cross',
        punches: [
          SectorPosition.UPPER_LEFT_STRAIGHT,
          SectorPosition.UPPER_RIGHT_STRAIGHT
        ]
      }
    ]);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('downloadCombinationsFile', () => {
    it('triggers a browser download and revokes the object URL', () => {
      const createObjectURL = vi
        .spyOn(URL, 'createObjectURL')
        .mockReturnValue('blob:mock-url');
      const revokeObjectURL = vi
        .spyOn(URL, 'revokeObjectURL')
        .mockImplementation(() => {});
      const clickSpy = vi
        .spyOn(HTMLAnchorElement.prototype, 'click')
        .mockImplementation(() => {});

      const filename = downloadCombinationsFile(
        useCombinationStore.getState().combinations,
        new Date('2026-12-20T12:00:00.000Z')
      );

      expect(filename).toBe('boxing-combos-2026-12-20.json');
      expect(createObjectURL).toHaveBeenCalledTimes(1);
      expect(clickSpy).toHaveBeenCalledTimes(1);
      expect(revokeObjectURL).toHaveBeenCalledWith('blob:mock-url');
    });
  });

  it('exports combinations and shows confirmation notice', async () => {
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:export-url');
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});

    const user = userEvent.setup();
    render(<CombinationManager isOpen={true} onClose={vi.fn()} />);

    await user.click(screen.getByRole('button', { name: /export json/i }));

    expect(screen.getByRole('status')).toHaveTextContent(
      /exported 1 combination/i
    );
  });

  it('imports valid combinations using merge strategy and persists to localStorage', async () => {
    localStorage.setItem('unrelated-key', 'keep-me');
    const user = userEvent.setup();
    render(<CombinationManager isOpen={true} onClose={vi.fn()} />);

    const incoming: PunchCombination[] = [
      {
        id: 'existing-1',
        name: 'Conflicting Combo',
        punches: [PunchType.LEFT_HOOK, PunchType.RIGHT_HOOK]
      },
      {
        id: 'new-2',
        name: 'Body Hook Special',
        punches: [SectorPosition.RIGHT_LOWER]
      }
    ];
    const file = createJsonFile(
      serializeCombinationsExport(incoming),
      'my-backup.json'
    );
    const input = screen.getByLabelText(/import combinations json file/i);
    await user.upload(input, file);

    await waitFor(() => {
      expect(
        screen.getByRole('dialog', { name: /import preview/i })
      ).toBeInTheDocument();
    });

    expect(screen.getByText('my-backup.json')).toBeInTheDocument();
    expect(screen.getByText(/1 id conflict found/i)).toBeInTheDocument();
    expect(screen.getByText('Body Hook Special')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /merge \(2\)/i }));

    const stored = useCombinationStore.getState().combinations;
    expect(stored).toHaveLength(3);
    expect(stored[0].id).toBe('existing-1');
    expect(stored[0].name).toBe('Existing Jab-Cross');
    expect(stored[1].name).toBe('Conflicting Combo');
    expect(stored[1].id).not.toBe('existing-1');
    expect(stored[2].id).toBe('new-2');

    // Persisted in localStorage without touching unrelated keys
    expect(localStorage.getItem('unrelated-key')).toBe('keep-me');
    const persistedRaw = localStorage.getItem('combinations');
    expect(persistedRaw).toBeTruthy();
    expect(JSON.parse(persistedRaw as string).state.combinations).toHaveLength(
      3
    );
  });

  it('replaces existing combinations when Replace All strategy is selected', async () => {
    const user = userEvent.setup();
    render(<CombinationManager isOpen={true} onClose={vi.fn()} />);

    const incoming: PunchCombination[] = [
      {
        id: 'replace-1',
        name: 'Replacement Combo',
        punches: [PunchType.RIGHT_STRAIGHT]
      }
    ];
    const input = screen.getByLabelText(/import combinations json file/i);
    await user.upload(
      input,
      createJsonFile(serializeCombinationsExport(incoming), 'replace.json')
    );

    await waitFor(() => {
      expect(
        screen.getByRole('dialog', { name: /import preview/i })
      ).toBeInTheDocument();
    });

    await user.click(screen.getByRole('radio', { name: /replace all/i }));
    expect(
      screen.getByText(/will replace all 1 existing/i)
    ).toBeInTheDocument();

    await user.click(
      screen.getByRole('button', { name: /replace all \(1\)/i })
    );

    const stored = useCombinationStore.getState().combinations;
    expect(stored).toEqual(incoming);
    expect(screen.getByText('Replacement Combo')).toBeInTheDocument();
    expect(screen.queryByText('Existing Jab-Cross')).not.toBeInTheDocument();
  });

  it('requires explicit confirmation before replacing with an empty collection', async () => {
    const user = userEvent.setup();
    render(<CombinationManager isOpen={true} onClose={vi.fn()} />);

    const input = screen.getByLabelText(/import combinations json file/i);
    await user.upload(
      input,
      createJsonFile(serializeCombinationsExport([]), 'empty.json')
    );

    await waitFor(() => {
      expect(
        screen.getByRole('dialog', { name: /import preview/i })
      ).toBeInTheDocument();
    });

    // In default merge mode, empty import is explained as a no-op
    expect(screen.getByText(/will make no changes/i)).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /done \(no changes\)/i })
    ).toBeInTheDocument();

    // Switching to Replace All warns and requires confirmation dialog
    await user.click(screen.getByRole('radio', { name: /replace all/i }));
    await user.click(
      screen.getByRole('button', { name: /replace all \(0\)/i })
    );

    expect(
      screen.getByRole('alertdialog', { name: /remove all combinations\?/i })
    ).toBeInTheDocument();
    expect(useCombinationStore.getState().combinations).toHaveLength(1);

    await user.click(screen.getByRole('button', { name: /^remove all$/i }));
    expect(useCombinationStore.getState().combinations).toHaveLength(0);
  });

  it('blocks invalid imports and leaves existing combinations unchanged', async () => {
    const user = userEvent.setup();
    render(<CombinationManager isOpen={true} onClose={vi.fn()} />);

    const invalidPayload = JSON.stringify({
      format: COMBINATIONS_EXPORT_FORMAT,
      version: COMBINATIONS_EXPORT_VERSION,
      combinations: [
        {
          id: 'valid-one',
          name: 'Valid Entry',
          punches: [PunchType.LEFT_STRAIGHT]
        },
        {
          id: 'bad-one',
          name: 'Broken Entry',
          punches: ['elbow']
        }
      ]
    });

    const input = screen.getByLabelText(/import combinations json file/i);
    await user.upload(input, createJsonFile(invalidPayload, 'broken.json'));

    await waitFor(() => {
      expect(
        screen.getByRole('dialog', { name: /import preview/i })
      ).toBeInTheDocument();
    });

    expect(screen.getByRole('alert')).toHaveTextContent(/broken entry/i);
    expect(screen.getByRole('alert')).toHaveTextContent(/elbow/i);
    expect(
      screen.queryByRole('button', { name: /merge \(/i })
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /replace all \(/i })
    ).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /^close$/i }));

    expect(useCombinationStore.getState().combinations).toEqual([
      {
        id: 'existing-1',
        name: 'Existing Jab-Cross',
        punches: [
          SectorPosition.UPPER_LEFT_STRAIGHT,
          SectorPosition.UPPER_RIGHT_STRAIGHT
        ]
      }
    ]);
  });

  it('closes only the preview modal on Escape without closing the drawer', async () => {
    const handleClose = vi.fn();
    const user = userEvent.setup();
    render(<CombinationManager isOpen={true} onClose={handleClose} />);

    const input = screen.getByLabelText(/import combinations json file/i);
    await user.upload(input, createJsonFile('not-json', 'invalid.json'));

    await waitFor(() => {
      expect(
        screen.getByRole('dialog', { name: /import preview/i })
      ).toBeInTheDocument();
    });

    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));

    await waitFor(() => {
      expect(
        screen.queryByRole('dialog', { name: /import preview/i })
      ).not.toBeInTheDocument();
    });
    expect(handleClose).not.toHaveBeenCalled();
    expect(
      screen.getByRole('dialog', { name: /punch combinations/i })
    ).toBeInTheDocument();
  });
});
