/**
 * Utility functions for UUID validation
 */

export function isValidUUID(uuid: string | null | undefined): boolean {
  if (!uuid) return false;
  
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  return uuidRegex.test(uuid);
}

export function validateUUIDOrThrow(uuid: string | null | undefined, errorMessage?: string): void {
  if (!isValidUUID(uuid)) {
    throw new Error(errorMessage || `Invalid UUID format: ${uuid}`);
  }
}