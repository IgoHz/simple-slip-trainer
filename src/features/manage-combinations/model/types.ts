import {
  CombinationPunch,
  ParsedCombinationsImport
} from '@/entities/combination';

export enum PunchLevel {
  UPPER = 'upper',
  LOWER = 'lower'
}

export type ManagerView = 'list' | 'create' | 'edit';

export interface CombinationStatusNotice {
  type: 'info' | 'error';
  message: string;
}

export interface ImportPreviewState {
  filename: string;
  parsed: ParsedCombinationsImport;
}

export interface CombinationFormErrors {
  name?: string;
  punches?: string;
}

export interface CombinationFormData {
  name: string;
  punches: CombinationPunch[];
}
