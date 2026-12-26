'use client';

import { memo } from 'react';
import clsx from 'clsx';
import { CombinationPunch, PunchCombination } from '@/entities/combination';
import { Button, Input } from '@/shared/ui';
import { useCombinationFormViewModel } from '../model/use-combination-form-view-model';
import ConfirmationModal from './confirmation-modal';
import PunchSequenceEditor from './punch-sequence-editor';

export interface CombinationFormProps {
  combination?: PunchCombination | null;
  onSave: (data: { name: string; punches: CombinationPunch[] }) => void;
  onCancel: () => void;
  className?: string;
}

export function CombinationForm({
  combination,
  onSave,
  onCancel,
  className
}: CombinationFormProps) {
  const vm = useCombinationFormViewModel({ combination, onSave, onCancel });

  return (
    <form
      onSubmit={vm.handleSubmit}
      className={clsx('flex flex-col gap-4', className)}
      noValidate
    >
      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="combination-name"
          className="text-xs font-bold uppercase tracking-wider"
        >
          Combination Name *
        </label>
        <Input
          id="combination-name"
          type="text"
          value={vm.name}
          onChange={vm.handleNameChange}
          placeholder="e.g. Jab–Cross–Hook (1–2–3)"
          maxLength={vm.maxNameLength}
          className={clsx(
            'w-full',
            vm.errors.name && '!border-danger focus:!outline-danger'
          )}
          aria-invalid={Boolean(vm.errors.name)}
          aria-describedby={vm.errors.name ? 'combo-name-error' : undefined}
        />
        {vm.errors.name && (
          <span id="combo-name-error" className="text-xs text-danger font-bold">
            {vm.errors.name}
          </span>
        )}
      </div>

      <PunchSequenceEditor
        punches={vm.punches}
        onChange={vm.handlePunchesChange}
        error={vm.errors.punches}
      />

      <div className="flex items-center justify-end gap-2 pt-3 border-t-2 border-border">
        <Button
          type="button"
          label="Cancel"
          className="!px-3 !py-1 text-xs"
          onClick={vm.handleCancelClick}
        />
        <Button
          type="submit"
          label={vm.isEditing ? 'Save Changes' : 'Create Combination'}
          className="!px-3 !py-1 text-xs font-bold !bg-accent !border-accent !text-accent-text"
        />
      </div>

      <ConfirmationModal
        isOpen={vm.showDiscardModal}
        title="Discard Changes?"
        message="You have unsaved changes in this combination. Are you sure you want to discard them?"
        confirmLabel="Discard"
        cancelLabel="Keep Editing"
        isDestructive={true}
        onConfirm={vm.confirmDiscard}
        onCancel={vm.cancelDiscard}
      />
    </form>
  );
}

export default memo(CombinationForm);
