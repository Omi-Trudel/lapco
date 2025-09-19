/**
 * StatusMapper - Bidirectional Status Field Normalization
 * Handles conversions between different status representations
 */

// Status value mappings
export const STATUS_MAPPINGS = {
  // External submission statuses
  DRAFT: 'draft',
  FINAL: 'final', 
  SUBMITTED: 'submitted',
  NOT_PROVIDED: 'not_provided',
  
  // Legacy statuses
  IN_PROGRESS: 'in_progress',
  COMPLETE: 'complete',
  OPEN: 'open'
} as const;

// Display labels for statuses
export const STATUS_LABELS = {
  [STATUS_MAPPINGS.DRAFT]: 'Draft',
  [STATUS_MAPPINGS.FINAL]: 'Final',
  [STATUS_MAPPINGS.SUBMITTED]: 'Submitted',
  [STATUS_MAPPINGS.NOT_PROVIDED]: 'Not Provided',
  [STATUS_MAPPINGS.IN_PROGRESS]: 'In Progress',
  [STATUS_MAPPINGS.COMPLETE]: 'Complete',
  [STATUS_MAPPINGS.OPEN]: 'Open'
} as const;

// German labels for UI
export const STATUS_LABELS_DE = {
  [STATUS_MAPPINGS.DRAFT]: 'Entwurf',
  [STATUS_MAPPINGS.FINAL]: 'Final',
  [STATUS_MAPPINGS.SUBMITTED]: 'Eingereicht',
  [STATUS_MAPPINGS.NOT_PROVIDED]: 'Nicht bereitgestellt',
  [STATUS_MAPPINGS.IN_PROGRESS]: 'In Bearbeitung',
  [STATUS_MAPPINGS.COMPLETE]: 'Abgeschlossen',
  [STATUS_MAPPINGS.OPEN]: 'Offen'
} as const;

export type StatusValue = typeof STATUS_MAPPINGS[keyof typeof STATUS_MAPPINGS];

export class StatusMapper {
  /**
   * Normalize status value to standard format
   */
  static normalizeStatus(status: string | undefined): StatusValue {
    if (!status) return STATUS_MAPPINGS.DRAFT;
    
    const lowerStatus = status.toLowerCase();
    
    // Direct match
    if (Object.values(STATUS_MAPPINGS).includes(lowerStatus as StatusValue)) {
      return lowerStatus as StatusValue;
    }
    
    // Handle variations
    switch (lowerStatus) {
      case 'completed':
      case 'done':
        return STATUS_MAPPINGS.COMPLETE;
      case 'active':
      case 'working':
        return STATUS_MAPPINGS.IN_PROGRESS;
      case 'pending':
      case 'waiting':
        return STATUS_MAPPINGS.OPEN;
      default:
        return STATUS_MAPPINGS.DRAFT;
    }
  }

  /**
   * Get display label for status
   */
  static getDisplayLabel(status: string | undefined, language: 'en' | 'de' = 'en'): string {
    const normalizedStatus = this.normalizeStatus(status);
    
    if (language === 'de') {
      return STATUS_LABELS_DE[normalizedStatus] || STATUS_LABELS_DE[STATUS_MAPPINGS.DRAFT];
    }
    
    return STATUS_LABELS[normalizedStatus] || STATUS_LABELS[STATUS_MAPPINGS.DRAFT];
  }

  /**
   * Check if status represents a completed/final state
   */
  static isFinalStatus(status: string | undefined): boolean {
    const normalizedStatus = this.normalizeStatus(status);
    const finalStatuses: StatusValue[] = [
      STATUS_MAPPINGS.FINAL,
      STATUS_MAPPINGS.SUBMITTED,
      STATUS_MAPPINGS.COMPLETE
    ];
    return finalStatuses.includes(normalizedStatus);
  }

  /**
   * Check if status represents a draft/editable state
   */
  static isDraftStatus(status: string | undefined): boolean {
    const normalizedStatus = this.normalizeStatus(status);
    const draftStatuses: StatusValue[] = [
      STATUS_MAPPINGS.DRAFT,
      STATUS_MAPPINGS.IN_PROGRESS,
      STATUS_MAPPINGS.OPEN
    ];
    return draftStatuses.includes(normalizedStatus);
  }

  /**
   * Get appropriate CSS classes for status badge
   */
  static getStatusBadgeClasses(status: string | undefined): string {
    const normalizedStatus = this.normalizeStatus(status);
    
    switch (normalizedStatus) {
      case STATUS_MAPPINGS.FINAL:
      case STATUS_MAPPINGS.SUBMITTED:
      case STATUS_MAPPINGS.COMPLETE:
        return 'bg-green-600 hover:bg-green-700 text-white';
      case STATUS_MAPPINGS.DRAFT:
      case STATUS_MAPPINGS.IN_PROGRESS:
        return 'border-yellow-500 text-yellow-700 bg-yellow-50';
      case STATUS_MAPPINGS.OPEN:
      case STATUS_MAPPINGS.NOT_PROVIDED:
        return 'bg-gray-100 text-gray-700';
      default:
        return 'bg-muted text-muted-foreground';
    }
  }

  /**
   * Convert between external and internal status representations
   */
  static convertForExternal(internalStatus: string | undefined): StatusValue {
    const normalized = this.normalizeStatus(internalStatus);
    
    // Map internal statuses to external equivalents
    switch (normalized) {
      case STATUS_MAPPINGS.COMPLETE:
        return STATUS_MAPPINGS.FINAL;
      case STATUS_MAPPINGS.IN_PROGRESS:
        return STATUS_MAPPINGS.DRAFT;
      default:
        return normalized;
    }
  }

  /**
   * Convert from external to internal status representations
   */
  static convertFromExternal(externalStatus: string | undefined): StatusValue {
    const normalized = this.normalizeStatus(externalStatus);
    
    // External statuses are generally used as-is internally
    return normalized;
  }

  /**
   * Debug utility to log status mappings
   */
  static logStatusMapping(status: string | undefined, context: string = '') {
    console.log(`📊 [StatusMapper] ${context}:`, {
      original: status,
      normalized: this.normalizeStatus(status),
      isFinal: this.isFinalStatus(status),
      isDraft: this.isDraftStatus(status),
      displayLabel: this.getDisplayLabel(status),
      displayLabelDE: this.getDisplayLabel(status, 'de')
    });
  }
}