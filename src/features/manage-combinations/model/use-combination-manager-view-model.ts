'use client';

import { RefObject, useCallback, useEffect, useRef, useState } from 'react';
import {
  addCombinationSelector,
  CombinationPunch,
  combinationsSelector,
  deleteCombinationSelector,
  ImportPlan,
  ImportStrategy,
  parseCombinationsImport,
  PunchCombination,
  resetToDefaultsSelector,
  setCombinationsSelector,
  updateCombinationSelector,
  useCombinationStore
} from '@/entities/combination';
import { useEscapeKey } from '@/shared/lib';
import { VIEW_TITLES } from '../config/manager';
import { downloadCombinationsFile, readImportFileText } from '../lib/file-io';
import {
  CombinationStatusNotice,
  ImportPreviewState,
  ManagerView
} from './types';

export type { CombinationStatusNotice, ImportPreviewState, ManagerView };

export interface UseCombinationManagerViewModelOptions {
  isOpen: boolean;
  onClose: () => void;
}

export interface CombinationManagerViewModel {
  view: ManagerView;
  title: string;
  editingCombo: PunchCombination | null;
  combinations: PunchCombination[];
  importPreview: ImportPreviewState | null;
  importStrategy: ImportStrategy;
  isImporting: boolean;
  statusNotice: CombinationStatusNotice | null;
  drawerRef: RefObject<HTMLDivElement | null>;
  closeButtonRef: RefObject<HTMLButtonElement | null>;
  startCreate: () => void;
  startEdit: (combo: PunchCombination) => void;
  cancelForm: () => void;
  saveForm: (data: { name: string; punches: CombinationPunch[] }) => void;
  deleteCombination: (id: string) => void;
  resetToDefaults: () => void;
  exportCombinations: () => void;
  importFile: (file: File) => Promise<void>;
  setImportStrategy: (strategy: ImportStrategy) => void;
  cancelImport: () => void;
  confirmImport: (plan: ImportPlan) => void;
  dismissNotice: () => void;
  handleBackdropClick: () => void;
}

export function useCombinationManagerViewModel({
  isOpen,
  onClose
}: UseCombinationManagerViewModelOptions): CombinationManagerViewModel {
  const [view, setView] = useState<ManagerView>('list');
  const [editingCombo, setEditingCombo] = useState<PunchCombination | null>(
    null
  );
  const [importPreview, setImportPreview] = useState<ImportPreviewState | null>(
    null
  );
  const [importStrategy, setImportStrategy] = useState<ImportStrategy>('merge');
  const [isImporting, setIsImporting] = useState(false);
  const [statusNotice, setStatusNotice] =
    useState<CombinationStatusNotice | null>(null);

  const combinations = useCombinationStore(combinationsSelector);
  const addCombination = useCombinationStore(addCombinationSelector);
  const updateCombination = useCombinationStore(updateCombinationSelector);
  const deleteCombination = useCombinationStore(deleteCombinationSelector);
  const resetToDefaults = useCombinationStore(resetToDefaultsSelector);
  const setCombinations = useCombinationStore(setCombinationsSelector);

  const drawerRef = useRef<HTMLDivElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const prevActiveElementRef = useRef<HTMLElement | null>(null);

  // Manage focus restoration, body scroll lock, and reset local view state on close
  useEffect(() => {
    if (isOpen) {
      prevActiveElementRef.current =
        document.activeElement as HTMLElement | null;
      document.body.style.overflow = 'hidden';

      requestAnimationFrame(() => {
        closeButtonRef.current?.focus();
      });
    } else {
      document.body.style.overflow = '';
      if (prevActiveElementRef.current) {
        prevActiveElementRef.current.focus();
      }
      setView('list');
      setEditingCombo(null);
      setImportPreview(null);
      setImportStrategy('merge');
      setIsImporting(false);
      setStatusNotice(null);
    }

    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  // Nested forms and import preview modal handle their own Escape dismissal
  useEscapeKey(isOpen && view === 'list' && !importPreview, onClose);

  const startCreate = useCallback(() => {
    setEditingCombo(null);
    setStatusNotice(null);
    setView('create');
  }, []);

  const startEdit = useCallback((combo: PunchCombination) => {
    setEditingCombo(combo);
    setStatusNotice(null);
    setView('edit');
  }, []);

  const cancelForm = useCallback(() => {
    setEditingCombo(null);
    setView('list');
  }, []);

  const saveForm = useCallback(
    (data: { name: string; punches: CombinationPunch[] }) => {
      if (editingCombo) {
        updateCombination(editingCombo.id, data);
      } else {
        addCombination(data);
      }
      setEditingCombo(null);
      setView('list');
    },
    [editingCombo, addCombination, updateCombination]
  );

  const exportCombinations = useCallback(() => {
    try {
      const filename = downloadCombinationsFile(combinations);
      setStatusNotice({
        type: 'info',
        message: `Exported ${combinations.length} combination${combinations.length === 1 ? '' : 's'} to ${filename}.`
      });
    } catch {
      setStatusNotice({
        type: 'error',
        message: 'Failed to export combinations. Please try again.'
      });
    }
  }, [combinations]);

  const importFile = useCallback(async (file: File) => {
    setIsImporting(true);
    setStatusNotice(null);

    try {
      const text = await readImportFileText(file);
      const parsed = parseCombinationsImport(text, {
        fileSizeBytes: file.size
      });
      setImportStrategy('merge');
      setImportPreview({ filename: file.name, parsed });
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Failed to read the selected file.';
      setImportPreview({
        filename: file.name,
        parsed: {
          ok: false,
          fileError: message,
          totalCount: 0,
          validCombinations: [],
          invalidEntries: [],
          warnings: []
        }
      });
    } finally {
      setIsImporting(false);
    }
  }, []);

  const cancelImport = useCallback(() => {
    setImportPreview(null);
    setImportStrategy('merge');
  }, []);

  const confirmImport = useCallback(
    (plan: ImportPlan) => {
      setImportPreview(null);
      setImportStrategy('merge');

      if (plan.isNoOp) {
        setStatusNotice({
          type: 'info',
          message: 'No combinations to merge. Existing collection unchanged.'
        });
        return;
      }

      setCombinations(plan.nextCombinations);

      if (plan.strategy === 'replace') {
        setStatusNotice({
          type: 'info',
          message: `Replaced collection with ${plan.addedCount} imported combination${plan.addedCount === 1 ? '' : 's'}.`
        });
      } else {
        const conflictNote =
          plan.idConflicts.length > 0
            ? ` (${plan.idConflicts.length} ID conflict${plan.idConflicts.length === 1 ? '' : 's'} assigned new IDs)`
            : '';
        setStatusNotice({
          type: 'info',
          message: `Merged ${plan.addedCount} combination${plan.addedCount === 1 ? '' : 's'}${conflictNote}.`
        });
      }
    },
    [setCombinations]
  );

  const dismissNotice = useCallback(() => {
    setStatusNotice(null);
  }, []);

  const handleBackdropClick = useCallback(() => {
    if (view === 'list' && !importPreview) {
      onClose();
    }
  }, [view, importPreview, onClose]);

  return {
    view,
    title: VIEW_TITLES[view],
    editingCombo,
    combinations,
    importPreview,
    importStrategy,
    isImporting,
    statusNotice,
    drawerRef,
    closeButtonRef,
    startCreate,
    startEdit,
    cancelForm,
    saveForm,
    deleteCombination,
    resetToDefaults,
    exportCombinations,
    importFile,
    setImportStrategy,
    cancelImport,
    confirmImport,
    dismissNotice,
    handleBackdropClick
  };
}
