'use client';

import { ChangeEvent, RefObject, useCallback, useRef, useState } from 'react';
import { PunchCombination } from '@/entities/combination';

export interface UseCombinationListViewModelOptions {
  onDelete: (id: string) => void;
  onResetDefaults: () => void;
  onImportFile?: (file: File) => void;
}

export interface CombinationListViewModel {
  deletingCombo: PunchCombination | null;
  showResetModal: boolean;
  fileInputRef: RefObject<HTMLInputElement | null>;
  triggerFileImport: () => void;
  handleFileChange: (event: ChangeEvent<HTMLInputElement>) => void;
  requestDelete: (combination: PunchCombination) => void;
  confirmDelete: () => void;
  cancelDelete: () => void;
  requestReset: () => void;
  confirmReset: () => void;
  cancelReset: () => void;
}

export function useCombinationListViewModel({
  onDelete,
  onResetDefaults,
  onImportFile
}: UseCombinationListViewModelOptions): CombinationListViewModel {
  const [deletingCombo, setDeletingCombo] = useState<PunchCombination | null>(
    null
  );
  const [showResetModal, setShowResetModal] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const triggerFileImport = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const handleFileChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      // Reset value so re-selecting the same file still triggers onChange
      event.target.value = '';
      if (file && onImportFile) {
        onImportFile(file);
      }
    },
    [onImportFile]
  );

  const requestDelete = useCallback((combination: PunchCombination) => {
    setDeletingCombo(combination);
  }, []);

  const confirmDelete = useCallback(() => {
    if (deletingCombo) {
      onDelete(deletingCombo.id);
      setDeletingCombo(null);
    }
  }, [deletingCombo, onDelete]);

  const cancelDelete = useCallback(() => {
    setDeletingCombo(null);
  }, []);

  const requestReset = useCallback(() => {
    setShowResetModal(true);
  }, []);

  const confirmReset = useCallback(() => {
    onResetDefaults();
    setShowResetModal(false);
  }, [onResetDefaults]);

  const cancelReset = useCallback(() => {
    setShowResetModal(false);
  }, []);

  return {
    deletingCombo,
    showResetModal,
    fileInputRef,
    triggerFileImport,
    handleFileChange,
    requestDelete,
    confirmDelete,
    cancelDelete,
    requestReset,
    confirmReset,
    cancelReset
  };
}
