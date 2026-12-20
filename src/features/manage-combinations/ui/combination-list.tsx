'use client';

import { ChangeEvent, memo, useRef, useState } from 'react';
import clsx from 'clsx';
import { PunchCombination } from '@/entities/combination';
import { Button, Icon } from '@/shared/ui';
import ConfirmationModal from './confirmation-modal';
import PunchBadge from './punch-badge';

export interface CombinationStatusNotice {
  type: 'info' | 'error';
  message: string;
}

export interface CombinationListProps {
  combinations: PunchCombination[];
  onCreate: () => void;
  onEdit: (combination: PunchCombination) => void;
  onDelete: (id: string) => void;
  onResetDefaults: () => void;
  onExport?: () => void;
  onImportFile?: (file: File) => void;
  isImporting?: boolean;
  statusNotice?: CombinationStatusNotice | null;
  onDismissNotice?: () => void;
  className?: string;
}

export function CombinationList({
  combinations,
  onCreate,
  onEdit,
  onDelete,
  onResetDefaults,
  onExport,
  onImportFile,
  isImporting = false,
  statusNotice,
  onDismissNotice,
  className
}: CombinationListProps) {
  const [deletingCombo, setDeletingCombo] = useState<PunchCombination | null>(
    null
  );
  const [showResetModal, setShowResetModal] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    // Reset value so re-selecting the same file still triggers onChange
    event.target.value = '';
    if (file && onImportFile) {
      onImportFile(file);
    }
  };

  const showPortabilityBar = Boolean(onExport || onImportFile);

  return (
    <div className={clsx('flex flex-col gap-3', className)}>
      {/* Top Action Bar */}
      <div className="flex flex-col gap-2 pb-2 border-b-2 border-border">
        <div className="flex items-center justify-between gap-2">
          <Button
            className="!px-3 !py-1 text-xs font-bold !bg-accent !border-accent !text-accent-text flex items-center gap-1"
            icon={<Icon iconName="plus" />}
            label="New Combination"
            onClick={onCreate}
          />
          <Button
            className="!px-2 !py-1 text-xs flex items-center gap-1"
            icon={<Icon iconName="reset" />}
            label="Defaults"
            title="Reset combinations to defaults"
            onClick={() => setShowResetModal(true)}
          />
        </div>

        {showPortabilityBar && (
          <div className="grid grid-cols-2 gap-2">
            {onImportFile && (
              <>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".json,application/json"
                  className="sr-only"
                  aria-label="Import combinations JSON file"
                  tabIndex={-1}
                  onChange={handleFileChange}
                />
                <Button
                  className="!px-2 !py-1 text-xs flex items-center justify-center gap-1"
                  icon={<Icon iconName="upload" className="w-3 h-3 shrink-0" />}
                  iconPosition="left"
                  label={isImporting ? 'Reading...' : 'Import JSON'}
                  disabled={isImporting}
                  title="Import combinations from a JSON file"
                  onClick={handleImportClick}
                />
              </>
            )}
            {onExport && (
              <Button
                className="!px-2 !py-1 text-xs flex items-center justify-center gap-1"
                icon={<Icon iconName="download" className="w-3 h-3 shrink-0" />}
                iconPosition="left"
                label="Export JSON"
                title="Export all combinations to a JSON file"
                onClick={onExport}
              />
            )}
          </div>
        )}
      </div>

      {statusNotice && (
        <div
          role={statusNotice.type === 'error' ? 'alert' : 'status'}
          className={clsx(
            'flex items-start justify-between gap-2 p-2 border-2 text-xs leading-snug',
            statusNotice.type === 'error'
              ? 'border-danger bg-danger-hover text-text-primary'
              : 'border-border bg-surface-secondary text-text-primary'
          )}
        >
          <span className="break-words min-w-0">{statusNotice.message}</span>
          {onDismissNotice && (
            <Button
              type="button"
              className="!p-0.5 text-[10px] shrink-0"
              icon={<Icon iconName="close" className="w-2.5 h-2.5" />}
              aria-label="Dismiss notification"
              onClick={onDismissNotice}
            />
          )}
        </div>
      )}

      {/* Combinations List */}
      {combinations.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-8 gap-3 border-2 border-dashed border-border text-center">
          <p className="text-sm font-bold uppercase tracking-wider">
            No combinations
          </p>
          <p className="text-xs text-text-secondary max-w-xs">
            There are currently no punch combinations. You can create your own
            or restore the default presets.
          </p>
          <div className="flex gap-2 pt-2">
            <Button
              className="!px-3 !py-1 text-xs font-bold"
              label="+ Create Combination"
              onClick={onCreate}
            />
            <Button
              className="!px-3 !py-1 text-xs"
              label="Restore Defaults"
              onClick={() => setShowResetModal(true)}
            />
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-2 overflow-y-auto max-h-[calc(100vh-160px)] pr-1">
          {combinations.map((combo) => (
            <div
              key={combo.id}
              className={clsx(
                'flex flex-col gap-2 p-2.5',
                'border-2 border-border bg-surface-secondary',
                'hover:border-border-strong transition-colors'
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex flex-col">
                  <span className="font-bold text-xs md:text-sm tracking-wide">
                    {combo.name}
                  </span>
                  <span className="text-[11px] text-text-secondary">
                    {combo.punches.length}{' '}
                    {combo.punches.length === 1 ? 'punch' : 'punches'}
                  </span>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <Button
                    className="!p-1 text-xs"
                    icon={<Icon iconName="edit" />}
                    aria-label={`Edit ${combo.name}`}
                    title="Edit combination"
                    onClick={() => onEdit(combo)}
                  />
                  <Button
                    className="!p-1 text-xs hover:!bg-danger-hover"
                    icon={<Icon iconName="trash" />}
                    aria-label={`Delete ${combo.name}`}
                    title="Delete combination"
                    onClick={() => setDeletingCombo(combo)}
                  />
                </div>
              </div>

              {/* Punch Sequence Badges */}
              <div className="flex flex-wrap items-center gap-1 pt-1">
                {combo.punches.map((punch, index) => (
                  <div key={index} className="flex items-center gap-1">
                    <PunchBadge punch={punch} compact={true} />
                    {index < combo.punches.length - 1 && (
                      <Icon
                        iconName="arrowRight"
                        className="w-2.5 h-2.5 text-border shrink-0 select-none"
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmationModal
        isOpen={Boolean(deletingCombo)}
        title="Delete Combination?"
        message={`Are you sure you want to delete "${deletingCombo?.name}"? This action cannot be undone.`}
        confirmLabel="Delete"
        cancelLabel="Cancel"
        isDestructive={true}
        onConfirm={() => {
          if (deletingCombo) {
            onDelete(deletingCombo.id);
            setDeletingCombo(null);
          }
        }}
        onCancel={() => setDeletingCombo(null)}
      />

      {/* Reset Defaults Confirmation Modal */}
      <ConfirmationModal
        isOpen={showResetModal}
        title="Reset to Defaults?"
        message="Reset all combinations to the default presets? Any custom combinations you created will be replaced."
        confirmLabel="Reset"
        cancelLabel="Cancel"
        isDestructive={true}
        onConfirm={() => {
          onResetDefaults();
          setShowResetModal(false);
        }}
        onCancel={() => setShowResetModal(false)}
      />
    </div>
  );
}

export default memo(CombinationList);
