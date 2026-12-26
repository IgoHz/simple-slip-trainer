'use client';

import {
  RefObject,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState
} from 'react';
import {
  ImportPlan,
  ImportStrategy,
  ParsedCombinationsImport,
  planCombinationImport,
  PunchCombination
} from '@/entities/combination';
import { useEscapeKey } from '@/shared/lib';

export interface UseImportPreviewViewModelOptions {
  isOpen: boolean;
  parsed: ParsedCombinationsImport | null;
  existingCombinations: readonly PunchCombination[];
  strategy: ImportStrategy;
  onConfirm: (plan: ImportPlan) => void;
  onCancel: () => void;
}

export interface ImportPreviewViewModel {
  plan: ImportPlan | null;
  idConflictOriginalIds: ReadonlySet<string>;
  isEmptyImport: boolean;
  hasInvalidEntries: boolean;
  confirmLabel: string;
  showEmptyReplaceConfirm: boolean;
  cancelBtnRef: RefObject<HTMLButtonElement | null>;
  handleConfirmClick: () => void;
  confirmEmptyReplace: () => void;
  cancelEmptyReplace: () => void;
}

export function useImportPreviewViewModel({
  isOpen,
  parsed,
  existingCombinations,
  strategy,
  onConfirm,
  onCancel
}: UseImportPreviewViewModelOptions): ImportPreviewViewModel {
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
    () =>
      new Set(plan?.idConflicts.map((conflict) => conflict.originalId) ?? []),
    [plan]
  );

  useEffect(() => {
    if (!isOpen) {
      setShowEmptyReplaceConfirm(false);
      return;
    }

    cancelBtnRef.current?.focus();
  }, [isOpen]);

  useEscapeKey(isOpen && !showEmptyReplaceConfirm, onCancel);

  const isEmptyImport = Boolean(
    parsed?.ok && parsed.validCombinations.length === 0
  );
  const hasInvalidEntries = Boolean(parsed && parsed.invalidEntries.length > 0);
  const isEmptyReplaceWithExisting =
    strategy === 'replace' && isEmptyImport && existingCombinations.length > 0;

  const confirmLabel = !plan
    ? ''
    : strategy === 'replace'
      ? `Replace All (${plan.addedCount})`
      : isEmptyImport
        ? 'Done (No Changes)'
        : `Merge (${plan.addedCount})`;

  const handleConfirmClick = useCallback(() => {
    if (!plan) return;
    if (isEmptyReplaceWithExisting) {
      setShowEmptyReplaceConfirm(true);
      return;
    }
    onConfirm(plan);
  }, [plan, isEmptyReplaceWithExisting, onConfirm]);

  const confirmEmptyReplace = useCallback(() => {
    setShowEmptyReplaceConfirm(false);
    if (plan) {
      onConfirm(plan);
    }
  }, [plan, onConfirm]);

  const cancelEmptyReplace = useCallback(() => {
    setShowEmptyReplaceConfirm(false);
  }, []);

  return {
    plan,
    idConflictOriginalIds,
    isEmptyImport,
    hasInvalidEntries,
    confirmLabel,
    showEmptyReplaceConfirm,
    cancelBtnRef,
    handleConfirmClick,
    confirmEmptyReplace,
    cancelEmptyReplace
  };
}
