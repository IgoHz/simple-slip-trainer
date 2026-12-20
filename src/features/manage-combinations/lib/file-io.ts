import {
  COMBINATION_LIMITS,
  createExportFilename,
  PunchCombination,
  serializeCombinationsExport
} from '@/entities/combination';

export function downloadCombinationsFile(
  combinations: readonly PunchCombination[],
  now: Date = new Date()
): string {
  const filename = createExportFilename(now);
  const content = serializeCombinationsExport(combinations, now);
  const blob = new Blob([content], { type: 'application/json;charset=utf-8' });
  const objectUrl = URL.createObjectURL(blob);

  try {
    const link = document.createElement('a');
    link.href = objectUrl;
    link.download = filename;
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  } finally {
    URL.revokeObjectURL(objectUrl);
  }

  return filename;
}

export async function readImportFileText(file: File): Promise<string> {
  if (file.size > COMBINATION_LIMITS.MAX_IMPORT_FILE_SIZE_BYTES) {
    throw new Error('File is too large. Maximum supported size is 1 MB.');
  }

  if (typeof file.text === 'function') {
    return file.text();
  }

  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      resolve(typeof reader.result === 'string' ? reader.result : '');
    };
    reader.onerror = () => {
      reject(new Error('Failed to read the selected file.'));
    };
    reader.readAsText(file);
  });
}
