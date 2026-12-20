'use client';

import { memo, useEffect, useMemo, useRef, useState } from 'react';
import clsx from 'clsx';
import {
  ImportPlan,
  ImportStrategy,
  ParsedCombinationsImport,
  planCombinationImport,
  PunchCombination
} from '@/entities/combination';
import { Button, Icon } from '@/shared/ui';
import ConfirmationModal from './confirmation-modal';
import PunchBadge from './punch-badge';

export interface ImportPreviewModalProps {
  isOpen: boolean;
  filename: string;
  parsed: ParsedCombinationsImport | null;
  existingCombinations: readonly PunchCombination[];
  strategy: ImportStrategy;
  onStrategyChange: (strategy: ImportStrategy) => void;
  onConfirm: (plan: ImportPlan) => void;
  onCancel: () => void;
}

export function ImportPreviewModal({
  isOpen,
  filename,
  parsed,
  existingCombinations,
  strategy,
  onStrategyChange,
  onConfirm,
  onCancel
}: ImportPreviewModalProps) {
  const [showEmptyReplaceConfirm, setShowEmptyReplaceConfirm] = useState(false);
  const cancelBtnRef = useRef<HTMLButtonElement | null>(null);

  const plan = useMemo(() => {
    if (!parsed || !parsed.ok) {
      return null;
    }
    return planCombinationImport(
      existingCombinations,
      parsed.validCombinations,
      strategy
    );
  }, [existingCombinations, parsed, strategy]);

  const idConflictOriginalIds = useMemo(
    () => new Set(plan?.idConflicts.map((c) => c.originalId) ?? []),
    [plan]
  );

  useEffect(() => {
    if (!isOpen) {
      setShowEmptyReplaceConfirm(false);
      return;
    }

    cancelBtnRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !showEmptyReplaceConfirm) {
        e.stopPropagation();
        onCancel();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onCancel, showEmptyReplaceConfirm]);

  if (!isOpen || !parsed) return null;

  const isEmptyImport = parsed.ok && parsed.validCombinations.length === 0;
  const hasInvalidEntries = parsed.invalidEntries.length > 0;
  const isEmptyReplaceWithExisting =
    strategy === 'replace' && isEmptyImport && existingCombinations.length > 0;

  const handleConfirmClick = () => {
    if (!plan) return;
    if (isEmptyReplaceWithExisting) {
      setShowEmptyReplaceConfirm(true);
      return;
    }
    onConfirm(plan);
  };

  return (
    <div className="fixed inset-0 z-[var(--z-modal)] flex items-center justify-center p-3 sm:p-4">
      <button
        type="button"
        className="fixed inset-0 bg-overlay-strong cursor-default"
        aria-label="Close import preview backdrop"
        tabIndex={-1}
        onClick={onCancel}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="import-preview-title"
        className={clsx(
          'relative z-[var(--z-content)] w-full max-w-md max-h-[90vh]',
          'border-2 border-border bg-surface text-text-primary',
          'flex flex-col shadow-xl overflow-hidden'
        )}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-2 p-3 border-b-2 border-border bg-surface-secondary">
          <div className="flex flex-col min-w-0">
            <h3
              id="import-preview-title"
              className="text-xs sm:text-sm font-bold uppercase tracking-wider"
            >
              Import Preview
            </h3>
            <span
              className="text-[11px] text-text-secondary truncate"
              title={filename}
            >
              {filename}
            </span>
          </div>
          <Button
            ref={cancelBtnRef}
            type="button"
            className="!p-1 text-xs shrink-0"
            icon={<Icon iconName="close" />}
            aria-label="Close import preview"
            title="Close"
            onClick={onCancel}
          />
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-3 flex flex-col gap-3">
          {/* File-level Error */}
          {parsed.fileError ? (
            <div
              role="alert"
              className="p-2.5 border-2 border-danger bg-danger-hover text-xs leading-relaxed flex flex-col gap-1"
            >
              <span className="font-bold uppercase tracking-wider text-danger">
                Import Failed
              </span>
              <span>{parsed.fileError}</span>
              <span className="text-[11px] text-text-secondary">
                Your existing combinations were not modified.
              </span>
            </div>
          ) : (
            <>
              {/* Stats Summary */}
              <div
                className={clsx(
                  'grid gap-2 text-center',
                  hasInvalidEntries ? 'grid-cols-3' : 'grid-cols-2'
                )}
              >
                <div className="p-2 border-2 border-border bg-surface-secondary">
                  <div className="text-[10px] uppercase tracking-wider text-text-secondary">
                    Found
                  </div>
                  <div className="text-sm font-bold">{parsed.totalCount}</div>
                </div>
                <div className="p-2 border-2 border-border bg-surface-secondary">
                  <div className="text-[10px] uppercase tracking-wider text-text-secondary">
                    Valid
                  </div>
                  <div className="text-sm font-bold">
                    {parsed.validCombinations.length}
                  </div>
                </div>
                {hasInvalidEntries && (
                  <div className="p-2 border-2 border-danger bg-danger-hover">
                    <div className="text-[10px] uppercase tracking-wider text-danger">
                      Invalid
                    </div>
                    <div className="text-sm font-bold text-danger">
                      {parsed.invalidEntries.length}
                    </div>
                  </div>
                )}
              </div>

              {/* Invalid Entries Blocking Banner */}
              {hasInvalidEntries && (
                <div
                  role="alert"
                  className="p-2.5 border-2 border-danger bg-danger-hover text-xs flex flex-col gap-2"
                >
                  <div className="font-bold uppercase tracking-wider text-danger">
                    Invalid Combinations Found
                  </div>
                  <p className="text-[11px] leading-relaxed">
                    All combinations must be valid before importing. Your
                    existing collection was not modified.
                  </p>
                  <ul className="flex flex-col gap-1.5 max-h-40 overflow-y-auto pr-1">
                    {parsed.invalidEntries.map((entry) => (
                      <li
                        key={`${entry.index}-${entry.id ?? 'unknown'}`}
                        className="p-1.5 border border-danger bg-surface text-[11px] flex flex-col gap-0.5"
                      >
                        <span className="font-bold break-words">
                          #{entry.index + 1}
                          {entry.name ? ` — ${entry.name}` : ''}
                          {entry.id ? ` (${entry.id})` : ''}
                        </span>
                        {entry.reasons.map((reason, rIdx) => (
                          <span
                            key={rIdx}
                            className="text-danger leading-snug break-words"
                          >
                            {reason}
                          </span>
                        ))}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Strategy Selector (only when valid) */}
              {parsed.ok && (
                <div className="flex flex-col gap-1.5">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-text-secondary">
                    Import Strategy
                  </span>
                  <div
                    role="radiogroup"
                    aria-label="Import strategy"
                    className="grid grid-cols-2 gap-2"
                  >
                    <Button
                      type="button"
                      role="radio"
                      aria-checked={strategy === 'merge'}
                      className={clsx(
                        '!h-control-md !px-2 text-xs font-bold whitespace-nowrap',
                        strategy === 'merge' &&
                          '!bg-control-active !border-control-active !text-control-active-text'
                      )}
                      label="Merge"
                      onClick={() => onStrategyChange('merge')}
                    />
                    <Button
                      type="button"
                      role="radio"
                      aria-checked={strategy === 'replace'}
                      className={clsx(
                        '!h-control-md !px-2 text-xs font-bold whitespace-nowrap',
                        strategy === 'replace' &&
                          '!bg-control-active !border-control-active !text-control-active-text'
                      )}
                      label="Replace All"
                      onClick={() => onStrategyChange('replace')}
                    />
                  </div>
                </div>
              )}

              {/* Strategy & Conflict Notices */}
              {parsed.ok && plan && (
                <div className="flex flex-col gap-1.5 text-[11px] leading-relaxed">
                  {strategy === 'replace' ? (
                    <div className="p-2 border-2 border-danger bg-danger-hover">
                      <span className="font-bold text-danger uppercase tracking-wider">
                        Warning:{' '}
                      </span>
                      {isEmptyImport ? (
                        <span>
                          Replacing with an empty file will remove all{' '}
                          {existingCombinations.length} existing combination
                          {existingCombinations.length === 1 ? '' : 's'}.
                        </span>
                      ) : (
                        <span>
                          This will replace all {existingCombinations.length}{' '}
                          existing combination
                          {existingCombinations.length === 1
                            ? ''
                            : 's'} with{' '}
                          {parsed.validCombinations.length} imported combination
                          {parsed.validCombinations.length === 1 ? '' : 's'}.
                        </span>
                      )}
                    </div>
                  ) : isEmptyImport ? (
                    <div className="p-2 border-2 border-border bg-surface-secondary text-text-secondary">
                      This file contains 0 combinations. Merging will make no
                      changes to your existing collection.
                    </div>
                  ) : (
                    <div className="p-2 border-2 border-border bg-surface-secondary text-text-secondary">
                      Adds {plan.addedCount} imported combination
                      {plan.addedCount === 1 ? '' : 's'} alongside your{' '}
                      {existingCombinations.length} existing combination
                      {existingCombinations.length === 1 ? '' : 's'}. Existing
                      entries will not be overwritten.
                    </div>
                  )}

                  {strategy === 'merge' && plan.idConflicts.length > 0 && (
                    <div className="p-2 border border-border bg-surface-secondary">
                      {plan.idConflicts.length} ID conflict
                      {plan.idConflicts.length === 1 ? '' : 's'} found. New
                      unique IDs will be assigned to the conflicting imported
                      entries.
                    </div>
                  )}

                  {strategy === 'merge' && plan.nameConflicts.length > 0 && (
                    <div className="p-2 border border-border bg-surface-secondary">
                      {plan.nameConflicts.length} imported combination
                      {plan.nameConflicts.length === 1
                        ? ' shares'
                        : 's share'}{' '}
                      a name with an existing entry. Both will be kept.
                    </div>
                  )}

                  {parsed.warnings.map((warning, idx) => (
                    <div
                      key={idx}
                      className="p-2 border border-border bg-surface-secondary text-text-secondary"
                    >
                      {warning}
                    </div>
                  ))}
                </div>
              )}

              {/* Valid Combinations Preview List */}
              {parsed.validCombinations.length > 0 && (
                <div className="flex flex-col gap-1.5">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-text-secondary">
                    Combinations ({parsed.validCombinations.length})
                  </span>
                  <div className="flex flex-col gap-1.5 max-h-48 overflow-y-auto pr-1">
                    {parsed.validCombinations.map((combo) => {
                      const hasIdConflict =
                        strategy === 'merge' &&
                        idConflictOriginalIds.has(combo.id);
                      return (
                        <div
                          key={combo.id}
                          className="p-2 border border-border bg-surface-secondary flex flex-col gap-1.5"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <span className="text-xs font-bold break-words min-w-0">
                              {combo.name}
                            </span>
                            <div className="flex items-center gap-1 shrink-0">
                              {hasIdConflict && (
                                <span className="px-1 py-0.5 text-[10px] border border-border bg-surface text-text-secondary uppercase">
                                  New ID
                                </span>
                              )}
                              {combo.intervalMs !== undefined && (
                                <span className="text-[10px] text-text-secondary">
                                  {combo.intervalMs}ms
                                </span>
                              )}
                            </div>
                          </div>
                          <div className="flex flex-wrap items-center gap-1">
                            {combo.punches.map((punch, pIdx) => (
                              <div
                                key={pIdx}
                                className="flex items-center gap-1"
                              >
                                <PunchBadge punch={punch} compact={true} />
                                {pIdx < combo.punches.length - 1 && (
                                  <Icon
                                    iconName="arrowRight"
                                    className="w-2.5 h-2.5 text-border shrink-0 select-none"
                                  />
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2 p-3 border-t-2 border-border bg-surface-secondary">
          <Button
            type="button"
            className="!px-3 !py-1 text-xs"
            label={parsed.ok ? 'Cancel' : 'Close'}
            onClick={onCancel}
          />
          {parsed.ok && plan && (
            <Button
              type="button"
              className="!px-3 !py-1 text-xs font-bold !bg-accent !border-accent !text-accent-text"
              label={
                strategy === 'replace'
                  ? `Replace All (${plan.addedCount})`
                  : isEmptyImport
                    ? 'Done (No Changes)'
                    : `Merge (${plan.addedCount})`
              }
              onClick={handleConfirmClick}
            />
          )}
        </div>
      </div>

      <ConfirmationModal
        isOpen={showEmptyReplaceConfirm}
        title="Remove All Combinations?"
        message={`This import file is empty. Confirming will remove all ${existingCombinations.length} existing combination${existingCombinations.length === 1 ? '' : 's'}.`}
        confirmLabel="Remove All"
        cancelLabel="Cancel"
        isDestructive={true}
        onConfirm={() => {
          setShowEmptyReplaceConfirm(false);
          if (plan) {
            onConfirm(plan);
          }
        }}
        onCancel={() => setShowEmptyReplaceConfirm(false)}
      />
    </div>
  );
}

export default memo(ImportPreviewModal);
