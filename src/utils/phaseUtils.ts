import { ALLOWED_PHASE_NAMES, type PhaseEnum } from './constants';

/**
 * Utility functions for handling mandate phases
 */

/**
 * Normalize a raw phase name to a valid PhaseEnum
 */
export function normalizePhaseName(raw: any, index: number): PhaseEnum {
  const s = String(raw ?? '').toLowerCase().replace(/[-_]/g, ' ').trim();
  
  if (s.includes('due') && s.includes('diligence')) return 'due_diligence';
  if (s.includes('verhand') || s.includes('negotiation')) return 'negotiation';
  if (s.includes('unterzeich') || s.includes('sign')) return 'signing';
  if (s.includes('abschluss') || s === 'closing') return 'closing';
  if (s.includes('post') || s.includes('nach') || s.includes('integration')) return 'post_closing';
  if (s.includes('ist') && s.includes('analyse')) return 'preparation';
  if (s.includes('analyse')) return 'preparation';
  if (s.includes('vorbereit') || s.includes('prep')) return 'preparation';
  
  return ALLOWED_PHASE_NAMES[index] ?? 'preparation';
}

/**
 * Get display name for a phase
 */
export function getPhaseDisplayName(phase: PhaseEnum): string {
  const displayNames: Record<PhaseEnum, string> = {
    preparation: 'Vorbereitung',
    due_diligence: 'Due Diligence',
    negotiation: 'Verhandlung',
    signing: 'Unterzeichnung',
    closing: 'Abschluss',
    post_closing: 'Post-Closing'
  };
  
  return displayNames[phase] || phase;
}

/**
 * Validate if a phase name is allowed
 */
export function isValidPhaseName(phase: string): phase is PhaseEnum {
  return ALLOWED_PHASE_NAMES.includes(phase as PhaseEnum);
}

/**
 * Get the next phase in the sequence
 */
export function getNextPhase(currentPhase: PhaseEnum): PhaseEnum | null {
  const currentIndex = ALLOWED_PHASE_NAMES.indexOf(currentPhase);
  if (currentIndex === -1 || currentIndex === ALLOWED_PHASE_NAMES.length - 1) {
    return null;
  }
  return ALLOWED_PHASE_NAMES[currentIndex + 1];
}

/**
 * Get the previous phase in the sequence
 */
export function getPreviousPhase(currentPhase: PhaseEnum): PhaseEnum | null {
  const currentIndex = ALLOWED_PHASE_NAMES.indexOf(currentPhase);
  if (currentIndex <= 0) {
    return null;
  }
  return ALLOWED_PHASE_NAMES[currentIndex - 1];
}