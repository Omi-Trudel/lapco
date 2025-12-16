/**
 * Domain Layer: Status Rules
 * Pure business logic for status handling - NO UI dependencies
 * 
 * This consolidates all status-related logic from:
 * - src/services/StatusMapper.ts
 * - Various component getStatusBadge/getStatusColor functions
 */

// ============= STATUS CONSTANTS =============

export const STATUS_VALUES = {
  // Submission statuses
  DRAFT: 'draft',
  FINAL: 'final',
  SUBMITTED: 'submitted',
  NOT_PROVIDED: 'not_provided',
  
  // Workflow statuses
  IN_PROGRESS: 'in_progress',
  COMPLETE: 'complete',
  OPEN: 'open',
  PENDING: 'pending',
  
  // RFP statuses
  ACTIVE: 'active',
  CLOSED: 'closed',
  CANCELLED: 'cancelled',
  AWARDED: 'awarded',
  
  // Auction statuses
  SETUP: 'setup',
  LOBBY: 'lobby',
  PAUSED: 'paused',
  ENDED: 'ended',
  
  // Invitation statuses
  INVITED: 'invited',
  ACCEPTED: 'accepted',
  DECLINED: 'declined',
  
  // Mandate statuses
  ARCHIVED: 'archived',
  RFPD: 'rfpd'
} as const;

export type StatusValue = typeof STATUS_VALUES[keyof typeof STATUS_VALUES];

// ============= STATUS LABELS =============

export const STATUS_LABELS_DE: Record<string, string> = {
  [STATUS_VALUES.DRAFT]: 'Entwurf',
  [STATUS_VALUES.FINAL]: 'Final',
  [STATUS_VALUES.SUBMITTED]: 'Eingereicht',
  [STATUS_VALUES.NOT_PROVIDED]: 'Nicht bereitgestellt',
  [STATUS_VALUES.IN_PROGRESS]: 'In Bearbeitung',
  [STATUS_VALUES.COMPLETE]: 'Abgeschlossen',
  [STATUS_VALUES.OPEN]: 'Offen',
  [STATUS_VALUES.PENDING]: 'Ausstehend',
  [STATUS_VALUES.ACTIVE]: 'Aktiv',
  [STATUS_VALUES.CLOSED]: 'Geschlossen',
  [STATUS_VALUES.CANCELLED]: 'Abgebrochen',
  [STATUS_VALUES.AWARDED]: 'Vergeben',
  [STATUS_VALUES.SETUP]: 'Einrichtung',
  [STATUS_VALUES.LOBBY]: 'Lobby',
  [STATUS_VALUES.PAUSED]: 'Pausiert',
  [STATUS_VALUES.ENDED]: 'Beendet',
  [STATUS_VALUES.INVITED]: 'Eingeladen',
  [STATUS_VALUES.ACCEPTED]: 'Akzeptiert',
  [STATUS_VALUES.DECLINED]: 'Abgelehnt',
  [STATUS_VALUES.ARCHIVED]: 'Archiviert',
  [STATUS_VALUES.RFPD]: 'RFP erstellt'
};

export const STATUS_LABELS_EN: Record<string, string> = {
  [STATUS_VALUES.DRAFT]: 'Draft',
  [STATUS_VALUES.FINAL]: 'Final',
  [STATUS_VALUES.SUBMITTED]: 'Submitted',
  [STATUS_VALUES.NOT_PROVIDED]: 'Not Provided',
  [STATUS_VALUES.IN_PROGRESS]: 'In Progress',
  [STATUS_VALUES.COMPLETE]: 'Complete',
  [STATUS_VALUES.OPEN]: 'Open',
  [STATUS_VALUES.PENDING]: 'Pending',
  [STATUS_VALUES.ACTIVE]: 'Active',
  [STATUS_VALUES.CLOSED]: 'Closed',
  [STATUS_VALUES.CANCELLED]: 'Cancelled',
  [STATUS_VALUES.AWARDED]: 'Awarded',
  [STATUS_VALUES.SETUP]: 'Setup',
  [STATUS_VALUES.LOBBY]: 'Lobby',
  [STATUS_VALUES.PAUSED]: 'Paused',
  [STATUS_VALUES.ENDED]: 'Ended',
  [STATUS_VALUES.INVITED]: 'Invited',
  [STATUS_VALUES.ACCEPTED]: 'Accepted',
  [STATUS_VALUES.DECLINED]: 'Declined',
  [STATUS_VALUES.ARCHIVED]: 'Archived',
  [STATUS_VALUES.RFPD]: 'RFP Created'
};

// ============= STATUS CATEGORIES =============

const TERMINAL_STATUSES: string[] = [
  STATUS_VALUES.FINAL,
  STATUS_VALUES.SUBMITTED,
  STATUS_VALUES.COMPLETE,
  STATUS_VALUES.CLOSED,
  STATUS_VALUES.ENDED,
  STATUS_VALUES.AWARDED,
  STATUS_VALUES.ACCEPTED,
  STATUS_VALUES.DECLINED,
  STATUS_VALUES.CANCELLED,
  STATUS_VALUES.ARCHIVED
];

const EDITABLE_STATUSES: string[] = [
  STATUS_VALUES.DRAFT,
  STATUS_VALUES.IN_PROGRESS,
  STATUS_VALUES.OPEN,
  STATUS_VALUES.PENDING,
  STATUS_VALUES.SETUP
];

const SUCCESS_STATUSES: string[] = [
  STATUS_VALUES.FINAL,
  STATUS_VALUES.SUBMITTED,
  STATUS_VALUES.COMPLETE,
  STATUS_VALUES.AWARDED,
  STATUS_VALUES.ACCEPTED,
  STATUS_VALUES.ACTIVE
];

const WARNING_STATUSES: string[] = [
  STATUS_VALUES.DRAFT,
  STATUS_VALUES.IN_PROGRESS,
  STATUS_VALUES.PENDING,
  STATUS_VALUES.LOBBY,
  STATUS_VALUES.PAUSED
];

const ERROR_STATUSES: string[] = [
  STATUS_VALUES.CANCELLED,
  STATUS_VALUES.DECLINED
];

// ============= PURE FUNCTIONS =============

/**
 * Normalize any status string to a standard format
 */
export function normalizeStatus(status: string | undefined | null): string {
  if (!status) return STATUS_VALUES.DRAFT;
  
  const lowerStatus = status.toLowerCase().trim();
  
  // Direct match
  if (Object.values(STATUS_VALUES).includes(lowerStatus as StatusValue)) {
    return lowerStatus;
  }
  
  // Handle variations
  switch (lowerStatus) {
    case 'completed':
    case 'done':
      return STATUS_VALUES.COMPLETE;
    case 'working':
      return STATUS_VALUES.IN_PROGRESS;
    case 'waiting':
      return STATUS_VALUES.PENDING;
    default:
      return STATUS_VALUES.DRAFT;
  }
}

/**
 * Get display label for a status
 */
export function getStatusLabel(status: string | undefined, language: 'de' | 'en' = 'de'): string {
  const normalized = normalizeStatus(status);
  const labels = language === 'de' ? STATUS_LABELS_DE : STATUS_LABELS_EN;
  return labels[normalized] || labels[STATUS_VALUES.DRAFT];
}

/**
 * Check if status represents a terminal/final state
 */
export function isTerminalStatus(status: string | undefined): boolean {
  return TERMINAL_STATUSES.includes(normalizeStatus(status));
}

/**
 * Check if status represents an editable state
 */
export function isEditableStatus(status: string | undefined): boolean {
  return EDITABLE_STATUSES.includes(normalizeStatus(status));
}

/**
 * Check if status represents a success state
 */
export function isSuccessStatus(status: string | undefined): boolean {
  return SUCCESS_STATUSES.includes(normalizeStatus(status));
}

/**
 * Check if status represents a warning state
 */
export function isWarningStatus(status: string | undefined): boolean {
  return WARNING_STATUSES.includes(normalizeStatus(status));
}

/**
 * Check if status represents an error state
 */
export function isErrorStatus(status: string | undefined): boolean {
  return ERROR_STATUSES.includes(normalizeStatus(status));
}

// ============= BADGE VARIANT LOGIC =============

export type BadgeVariant = 'default' | 'secondary' | 'destructive' | 'outline';
export type StatusCategory = 'success' | 'warning' | 'error' | 'neutral' | 'info';

/**
 * Get the semantic category of a status
 */
export function getStatusCategory(status: string | undefined): StatusCategory {
  const normalized = normalizeStatus(status);
  
  if (SUCCESS_STATUSES.includes(normalized)) return 'success';
  if (WARNING_STATUSES.includes(normalized)) return 'warning';
  if (ERROR_STATUSES.includes(normalized)) return 'error';
  
  const neutralStatuses: string[] = [STATUS_VALUES.OPEN, STATUS_VALUES.NOT_PROVIDED, STATUS_VALUES.ARCHIVED];
  if (neutralStatuses.includes(normalized)) {
    return 'neutral';
  }
  return 'info';
}

/**
 * Get badge variant based on status
 */
export function getStatusBadgeVariant(status: string | undefined): BadgeVariant {
  const category = getStatusCategory(status);
  
  switch (category) {
    case 'success':
      return 'default';
    case 'warning':
      return 'secondary';
    case 'error':
      return 'destructive';
    default:
      return 'outline';
  }
}

/**
 * Get CSS color class for status (semantic, not actual colors)
 */
export function getStatusColorClass(status: string | undefined): string {
  const category = getStatusCategory(status);
  
  switch (category) {
    case 'success':
      return 'bg-green-600 hover:bg-green-700 text-white';
    case 'warning':
      return 'border-yellow-500 text-yellow-700 bg-yellow-50';
    case 'error':
      return 'bg-destructive text-destructive-foreground';
    case 'neutral':
      return 'bg-muted text-muted-foreground';
    case 'info':
    default:
      return 'bg-primary/10 text-primary';
  }
}

// ============= STATUS DISPLAY CONFIG =============

export interface StatusDisplayConfig {
  label: string;
  variant: BadgeVariant;
  colorClass: string;
  category: StatusCategory;
  isTerminal: boolean;
  isEditable: boolean;
}

/**
 * Get complete display configuration for a status
 */
export function getStatusDisplayConfig(status: string | undefined, language: 'de' | 'en' = 'de'): StatusDisplayConfig {
  return {
    label: getStatusLabel(status, language),
    variant: getStatusBadgeVariant(status),
    colorClass: getStatusColorClass(status),
    category: getStatusCategory(status),
    isTerminal: isTerminalStatus(status),
    isEditable: isEditableStatus(status)
  };
}

// ============= STATUS TRANSITIONS =============

/**
 * Get allowed next statuses from current status
 * Used for workflow state machines
 */
export function getAllowedTransitions(currentStatus: string): string[] {
  const normalized = normalizeStatus(currentStatus);
  
  switch (normalized) {
    case STATUS_VALUES.DRAFT:
      return [STATUS_VALUES.IN_PROGRESS, STATUS_VALUES.FINAL, STATUS_VALUES.CANCELLED];
    case STATUS_VALUES.IN_PROGRESS:
      return [STATUS_VALUES.DRAFT, STATUS_VALUES.FINAL, STATUS_VALUES.CANCELLED];
    case STATUS_VALUES.OPEN:
      return [STATUS_VALUES.ACTIVE, STATUS_VALUES.CANCELLED];
    case STATUS_VALUES.ACTIVE:
      return [STATUS_VALUES.CLOSED, STATUS_VALUES.PAUSED, STATUS_VALUES.CANCELLED];
    case STATUS_VALUES.PAUSED:
      return [STATUS_VALUES.ACTIVE, STATUS_VALUES.CANCELLED];
    case STATUS_VALUES.INVITED:
      return [STATUS_VALUES.ACCEPTED, STATUS_VALUES.DECLINED];
    case STATUS_VALUES.SETUP:
      return [STATUS_VALUES.LOBBY, STATUS_VALUES.CANCELLED];
    case STATUS_VALUES.LOBBY:
      return [STATUS_VALUES.ACTIVE, STATUS_VALUES.CANCELLED];
    default:
      return []; // Terminal statuses have no transitions
  }
}

/**
 * Check if a status transition is allowed
 */
export function canTransitionTo(currentStatus: string, targetStatus: string): boolean {
  const allowed = getAllowedTransitions(currentStatus);
  return allowed.includes(normalizeStatus(targetStatus));
}

// ============= DATABASE MAPPING =============

/**
 * Convert application status to database status
 * (e.g., 'submitted' -> 'final' for external_work_package_submissions)
 */
export function toDbStatus(appStatus: string): string {
  const normalized = normalizeStatus(appStatus);
  
  // Application uses 'submitted' but DB only allows 'final'
  if (normalized === STATUS_VALUES.SUBMITTED) {
    return STATUS_VALUES.FINAL;
  }
  
  return normalized;
}

/**
 * Convert database status to application status
 */
export function fromDbStatus(dbStatus: string): string {
  const normalized = normalizeStatus(dbStatus);
  
  // DB 'final' is displayed as 'submitted' in application
  if (normalized === STATUS_VALUES.FINAL) {
    return STATUS_VALUES.SUBMITTED;
  }
  
  return normalized;
}
