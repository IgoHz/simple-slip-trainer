export function generateCombinationId(): string {
  if (
    typeof crypto !== 'undefined' &&
    typeof crypto.randomUUID === 'function'
  ) {
    return crypto.randomUUID();
  }
  return `combo-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}
