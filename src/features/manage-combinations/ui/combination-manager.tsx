'use client';

import { memo, useCallback, useEffect, useRef, useState } from 'react';
import clsx from 'clsx';
import {
  addCombinationSelector,
  CombinationPunch,
  combinationsSelector,
  deleteCombinationSelector,
  ImportPlan,
  ImportStrategy,
  parseCombinationsImport,
  ParsedCombinationsImport,
  PunchCombination,
  resetToDefaultsSelector,
  setCombinationsSelector,
  updateCombinationSelector,
  useCombinationStore
} from '@/entities/combination';
import { Button, Icon } from '@/shared/ui';
import { downloadCombinationsFile, readImportFileText } from '../lib/file-io';
import CombinationForm from './combination-form';
import CombinationList, { CombinationStatusNotice } from './combination-list';
import ImportPreviewModal from './import-preview-modal';

export interface CombinationManagerProps {
  isOpen: boolean;
  onClose: () => void;
  className?: string;
}

type ManagerView = 'list' | 'create' | 'edit';

interface ImportPreviewState {
  filename: string;
  parsed: ParsedCombinationsImport;
}

export function CombinationManager({
  isOpen,
  onClose,
  className
}: CombinationManagerProps) {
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

  // Manage focus and body scroll lock
  useEffect(() => {
    if (isOpen) {
      prevActiveElementRef.current =
        document.activeElement as HTMLElement | null;
      document.body.style.overflow = 'hidden';

      // Focus close button on open
      requestAnimationFrame(() => {
        closeButtonRef.current?.focus();
      });
    } else {
      document.body.style.overflow = '';
      if (prevActiveElementRef.current) {
        prevActiveElementRef.current.focus();
      }
      // Reset view on close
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

  // Handle Escape key
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        // If in form view or import preview modal, those handle Escape themselves
        if (view === 'list' && !importPreview) {
          e.stopPropagation();
          onClose();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, view, importPreview, onClose]);

  const handleStartCreate = useCallback(() => {
    setEditingCombo(null);
    setStatusNotice(null);
    setView('create');
  }, []);

  const handleStartEdit = useCallback((combo: PunchCombination) => {
    setEditingCombo(combo);
    setStatusNotice(null);
    setView('edit');
  }, []);

  const handleFormCancel = useCallback(() => {
    setEditingCombo(null);
    setView('list');
  }, []);

  const handleFormSave = useCallback(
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

  const handleExport = useCallback(() => {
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

  const handleImportFile = useCallback(async (file: File) => {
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

  const handleImportCancel = useCallback(() => {
    setImportPreview(null);
    setImportStrategy('merge');
  }, []);

  const handleImportConfirm = useCallback(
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

  const handleDismissNotice = useCallback(() => {
    setStatusNotice(null);
  }, []);

  const handleBackdropClick = useCallback(() => {
    if (view === 'list' && !importPreview) {
      onClose();
    }
  }, [view, importPreview, onClose]);

  if (!isOpen) return null;

  const title =
    view === 'list'
      ? 'Punch Combinations'
      : view === 'create'
        ? 'New Combination'
        : 'Edit Combination';

  return (
    <div
      className="fixed inset-0 z-[var(--z-drawer)] flex overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-labelledby="combination-manager-title"
    >
      <button
        type="button"
        className="fixed inset-0 bg-overlay backdrop-blur-xs cursor-default transition-opacity animate-in fade-in duration-200"
        aria-label="Backdrop"
        tabIndex={-1}
        onClick={handleBackdropClick}
      />
      <div
        ref={drawerRef}
        className={clsx(
          'relative z-[var(--z-content)] flex flex-col',
          'w-full max-w-full md:max-w-[var(--size-drawer-max-width)] h-full',
          'bg-surface text-text-primary',
          'border-r-2 border-border',
          'shadow-2xl overflow-hidden',
          'animate-in slide-in-from-left duration-200',
          className
        )}
      >
        {/* Drawer Header */}
        <div className="flex items-center justify-between p-3 border-b-2 border-border bg-surface-secondary">
          <div className="flex items-center gap-2">
            {view !== 'list' && (
              <Button
                className="!p-1 text-xs"
                icon={<Icon iconName="arrowLeft" />}
                aria-label="Back to combination list"
                title="Back to list"
                onClick={handleFormCancel}
              />
            )}
            <h2
              id="combination-manager-title"
              className="text-xs md:text-sm font-bold uppercase tracking-wider"
            >
              {title}
            </h2>
          </div>
          <Button
            ref={closeButtonRef}
            className="!p-1 text-xs"
            icon={<Icon iconName="close" />}
            aria-label="Close combination manager"
            title="Close"
            onClick={onClose}
          />
        </div>

        {/* Drawer Content */}
        <div className="flex-1 overflow-y-auto p-3">
          {view === 'list' ? (
            <CombinationList
              combinations={combinations}
              onCreate={handleStartCreate}
              onEdit={handleStartEdit}
              onDelete={deleteCombination}
              onResetDefaults={resetToDefaults}
              onExport={handleExport}
              onImportFile={handleImportFile}
              isImporting={isImporting}
              statusNotice={statusNotice}
              onDismissNotice={handleDismissNotice}
            />
          ) : (
            <CombinationForm
              combination={editingCombo}
              onSave={handleFormSave}
              onCancel={handleFormCancel}
            />
          )}
        </div>
      </div>

      <ImportPreviewModal
        isOpen={Boolean(importPreview)}
        filename={importPreview?.filename ?? ''}
        parsed={importPreview?.parsed ?? null}
        existingCombinations={combinations}
        strategy={importStrategy}
        onStrategyChange={setImportStrategy}
        onConfirm={handleImportConfirm}
        onCancel={handleImportCancel}
      />
    </div>
  );
}

export default memo(CombinationManager);
