'use client';

import { memo } from 'react';
import clsx from 'clsx';
import { Button, Icon } from '@/shared/ui';
import { useCombinationManagerViewModel } from '../model/use-combination-manager-view-model';
import CombinationForm from './combination-form';
import CombinationList from './combination-list';
import ImportPreviewModal from './import-preview-modal';

export interface CombinationManagerProps {
  isOpen: boolean;
  onClose: () => void;
  className?: string;
}

export function CombinationManager({
  isOpen,
  onClose,
  className
}: CombinationManagerProps) {
  const {
    view,
    title,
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
  } = useCombinationManagerViewModel({ isOpen, onClose });

  if (!isOpen) return null;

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
                onClick={cancelForm}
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
              onCreate={startCreate}
              onEdit={startEdit}
              onDelete={deleteCombination}
              onResetDefaults={resetToDefaults}
              onExport={exportCombinations}
              onImportFile={importFile}
              isImporting={isImporting}
              statusNotice={statusNotice}
              onDismissNotice={dismissNotice}
            />
          ) : (
            <CombinationForm
              combination={editingCombo}
              onSave={saveForm}
              onCancel={cancelForm}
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
        onConfirm={confirmImport}
        onCancel={cancelImport}
      />
    </div>
  );
}

export default memo(CombinationManager);
