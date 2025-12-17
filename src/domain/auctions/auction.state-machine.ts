/**
 * Domain Layer: Auction State Machine
 * Pure state transition logic for auction phases - NO UI or DB dependencies
 */

import type { AuctionState } from './auction.rules';

// ============= TYPES =============

export type AuctionPhase = 'setup' | 'lobby' | 'active' | 'paused' | 'ended' | 'cancelled';

export interface PhaseTransition {
  from: AuctionPhase;
  to: AuctionPhase;
  timestamp: string;
  reason?: string;
}

export interface PhaseValidation {
  allowed: boolean;
  reason?: string;
}

// ============= PHASE CONFIGURATION =============

const PHASE_CONFIG: Record<AuctionPhase, {
  label_de: string;
  label_en: string;
  isTerminal: boolean;
  allowedTransitions: AuctionPhase[];
}> = {
  setup: {
    label_de: 'Einrichtung',
    label_en: 'Setup',
    isTerminal: false,
    allowedTransitions: ['lobby', 'cancelled']
  },
  lobby: {
    label_de: 'Lobby',
    label_en: 'Lobby',
    isTerminal: false,
    allowedTransitions: ['active', 'cancelled']
  },
  active: {
    label_de: 'Aktiv',
    label_en: 'Active',
    isTerminal: false,
    allowedTransitions: ['paused', 'ended', 'cancelled']
  },
  paused: {
    label_de: 'Pausiert',
    label_en: 'Paused',
    isTerminal: false,
    allowedTransitions: ['active', 'ended', 'cancelled']
  },
  ended: {
    label_de: 'Beendet',
    label_en: 'Ended',
    isTerminal: true,
    allowedTransitions: []
  },
  cancelled: {
    label_de: 'Abgebrochen',
    label_en: 'Cancelled',
    isTerminal: true,
    allowedTransitions: []
  }
};

// ============= PURE FUNCTIONS =============

/**
 * Get phase configuration
 */
export function getPhaseConfig(phase: AuctionPhase) {
  return PHASE_CONFIG[phase];
}

/**
 * Get phase label
 */
export function getPhaseLabel(phase: AuctionPhase, language: 'de' | 'en' = 'de'): string {
  const config = PHASE_CONFIG[phase];
  return language === 'de' ? config.label_de : config.label_en;
}

/**
 * Check if phase is terminal (no further transitions possible)
 */
export function isTerminalPhase(phase: AuctionPhase): boolean {
  return PHASE_CONFIG[phase].isTerminal;
}

/**
 * Get allowed transitions from current phase
 */
export function getAllowedTransitions(currentPhase: AuctionPhase): AuctionPhase[] {
  return PHASE_CONFIG[currentPhase].allowedTransitions;
}

/**
 * Validate a phase transition
 */
export function validatePhaseTransition(
  currentPhase: AuctionPhase,
  targetPhase: AuctionPhase
): PhaseValidation {
  const config = PHASE_CONFIG[currentPhase];
  
  if (config.isTerminal) {
    return {
      allowed: false,
      reason: `Phase "${getPhaseLabel(currentPhase)}" ist eine Endphase und kann nicht geändert werden`
    };
  }
  
  if (!config.allowedTransitions.includes(targetPhase)) {
    return {
      allowed: false,
      reason: `Übergang von "${getPhaseLabel(currentPhase)}" zu "${getPhaseLabel(targetPhase)}" ist nicht erlaubt`
    };
  }
  
  return { allowed: true };
}

/**
 * Determine next phase based on auction state
 * @param auction - The auction state
 * @param currentTimeMs - Current time in milliseconds (REQUIRED for idempotency)
 */
export function determineNextPhase(auction: AuctionState, currentTimeMs: number): AuctionPhase | null {
  const currentPhase = auction.current_phase as AuctionPhase;
  
  switch (currentPhase) {
    case 'setup':
      // From setup, go to lobby when ready
      return 'lobby';
      
    case 'lobby':
      // From lobby, go active when start time reached
      const startTime = new Date(auction.scheduled_end_time).getTime() - (60 * 60 * 1000); // 1 hour before end
      if (currentTimeMs >= startTime) {
        return 'active';
      }
      return null;
      
    case 'active':
      // From active, go to ended when time expires
      const remaining = new Date(auction.current_end_time).getTime() - currentTimeMs;
      if (remaining <= 0) {
        return 'ended';
      }
      return null;
      
    case 'paused':
      // From paused, typically resume to active
      return 'active';
      
    default:
      return null;
  }
}

/**
 * Create a phase transition record
 * @param from - Source phase
 * @param to - Target phase
 * @param timestamp - Transition timestamp as ISO string (REQUIRED for idempotency)
 * @param reason - Optional reason for the transition
 */
export function createTransitionRecord(
  from: AuctionPhase,
  to: AuctionPhase,
  timestamp: string,
  reason?: string
): PhaseTransition {
  return {
    from,
    to,
    timestamp,
    reason
  };
}

/**
 * Check if auction can be started (transition from lobby to active)
 */
export function canStartAuction(
  auction: AuctionState,
  connectedBiddersCount: number,
  minParticipants: number = 2
): PhaseValidation {
  if (auction.current_phase !== 'lobby') {
    return {
      allowed: false,
      reason: 'Auktion muss sich in der Lobby-Phase befinden'
    };
  }
  
  if (connectedBiddersCount < minParticipants) {
    return {
      allowed: false,
      reason: `Mindestens ${minParticipants} Bieter müssen verbunden sein (aktuell: ${connectedBiddersCount})`
    };
  }
  
  return { allowed: true };
}

/**
 * Check if auction can be paused
 */
export function canPauseAuction(auction: AuctionState): PhaseValidation {
  if (auction.current_phase !== 'active') {
    return {
      allowed: false,
      reason: 'Nur aktive Auktionen können pausiert werden'
    };
  }
  
  return { allowed: true };
}

/**
 * Check if auction can be resumed from pause
 */
export function canResumeAuction(auction: AuctionState): PhaseValidation {
  if (auction.current_phase !== 'paused') {
    return {
      allowed: false,
      reason: 'Nur pausierte Auktionen können fortgesetzt werden'
    };
  }
  
  return { allowed: true };
}

/**
 * Check if auction can be cancelled
 */
export function canCancelAuction(auction: AuctionState): PhaseValidation {
  const phase = auction.current_phase as AuctionPhase;
  
  if (isTerminalPhase(phase)) {
    return {
      allowed: false,
      reason: 'Beendete Auktionen können nicht abgebrochen werden'
    };
  }
  
  return { allowed: true };
}
