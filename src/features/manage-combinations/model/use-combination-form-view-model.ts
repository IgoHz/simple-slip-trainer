'use client';

import { ChangeEvent, FormEvent, useCallback, useMemo, useState } from 'react';
import { CombinationPunch, PunchCombination } from '@/entities/combination';
import {
  COMBINATION_FORM_MAX_NAME_LENGTH,
  DEFAULT_INITIAL_PUNCHES
} from '../config/combination-form';
import {
  isCombinationFormDirty,
  validateCombinationForm
} from '../lib/combination-form';
import { CombinationFormData, CombinationFormErrors } from './types';

export interface UseCombinationFormViewModelOptions {
  combination?: PunchCombination | null;
  onSave: (data: CombinationFormData) => void;
  onCancel: () => void;
}

export interface CombinationFormViewModel {
  name: string;
  punches: CombinationPunch[];
  errors: CombinationFormErrors;
  isEditing: boolean;
  isDirty: boolean;
  maxNameLength: number;
  showDiscardModal: boolean;
  handleNameChange: (event: ChangeEvent<HTMLInputElement>) => void;
  handlePunchesChange: (newPunches: CombinationPunch[]) => void;
  handleCancelClick: () => void;
  handleSubmit: (event: FormEvent) => void;
  confirmDiscard: () => void;
  cancelDiscard: () => void;
}

export function useCombinationFormViewModel({
  combination,
  onSave,
  onCancel
}: UseCombinationFormViewModelOptions): CombinationFormViewModel {
  const isEditing = Boolean(combination);

  const initialName = useMemo(() => combination?.name ?? '', [combination]);
  const initialPunches = useMemo<CombinationPunch[]>(
    () =>
      combination ? [...combination.punches] : [...DEFAULT_INITIAL_PUNCHES],
    [combination]
  );

  const [name, setName] = useState(initialName);
  const [punches, setPunches] = useState<CombinationPunch[]>(initialPunches);
  const [errors, setErrors] = useState<CombinationFormErrors>({});
  const [showDiscardModal, setShowDiscardModal] = useState(false);

  const isDirty = useMemo(
    () => isCombinationFormDirty(name, initialName, punches, initialPunches),
    [name, initialName, punches, initialPunches]
  );

  const handleNameChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      setName(event.target.value);
      setErrors((prev) => (prev.name ? { ...prev, name: undefined } : prev));
    },
    []
  );

  const handlePunchesChange = useCallback((newPunches: CombinationPunch[]) => {
    setPunches(newPunches);
    setErrors((prev) =>
      prev.punches && newPunches.length > 0
        ? { ...prev, punches: undefined }
        : prev
    );
  }, []);

  const handleCancelClick = useCallback(() => {
    if (isDirty) {
      setShowDiscardModal(true);
    } else {
      onCancel();
    }
  }, [isDirty, onCancel]);

  const handleSubmit = useCallback(
    (event: FormEvent) => {
      event.preventDefault();
      const validationErrors = validateCombinationForm(name, punches);

      if (Object.keys(validationErrors).length > 0) {
        setErrors(validationErrors);
        return;
      }

      onSave({
        name: name.trim(),
        punches
      });
    },
    [name, punches, onSave]
  );

  const confirmDiscard = useCallback(() => {
    setShowDiscardModal(false);
    onCancel();
  }, [onCancel]);

  const cancelDiscard = useCallback(() => {
    setShowDiscardModal(false);
  }, []);

  return {
    name,
    punches,
    errors,
    isEditing,
    isDirty,
    maxNameLength: COMBINATION_FORM_MAX_NAME_LENGTH,
    showDiscardModal,
    handleNameChange,
    handlePunchesChange,
    handleCancelClick,
    handleSubmit,
    confirmDiscard,
    cancelDiscard
  };
}
