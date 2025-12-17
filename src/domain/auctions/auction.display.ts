/**
 * Domain Layer: Auctions - Display Configuration
 * Pure functions for auction UI display configuration
 */

export type ParticipantStatus = 'accessed' | 'pending' | 'declined' | 'expired';
export type ActivityType = 'joined_lobby' | 'ready_signal' | 'connection_test';

export interface ParticipantStatusConfig {
  colorClass: string;
  label: string;
}

export interface PhaseDisplayConfig {
  label: string;
  variant: 'default' | 'secondary' | 'outline' | 'destructive';
}

/**
 * Get status color class for auction participant
 */
export function getParticipantStatusColor(status: string): string {
  switch (status) {
    case 'accessed': return 'bg-accent';
    case 'pending': return 'bg-warning';
    case 'declined': return 'bg-destructive';
    case 'expired': return 'bg-muted';
    default: return 'bg-muted';
  }
}

/**
 * Get status label for auction participant
 */
export function getParticipantStatusLabel(status: string, lang: 'de' | 'en' = 'de'): string {
  const labels: Record<string, Record<string, string>> = {
    accessed: { de: 'Verbunden', en: 'Connected' },
    pending: { de: 'Ausstehend', en: 'Pending' },
    declined: { de: 'Abgelehnt', en: 'Declined' },
    expired: { de: 'Abgelaufen', en: 'Expired' },
  };
  
  return labels[status]?.[lang] ?? (lang === 'de' ? 'Unbekannt' : 'Unknown');
}

/**
 * Get full participant status configuration
 */
export function getParticipantStatusConfig(status: string, lang: 'de' | 'en' = 'de'): ParticipantStatusConfig {
  return {
    colorClass: getParticipantStatusColor(status),
    label: getParticipantStatusLabel(status, lang),
  };
}

/**
 * Get activity type display configuration
 */
export function getActivityTypeConfig(activityType: string, lang: 'de' | 'en' = 'de'): {
  iconType: 'check' | 'alert' | null;
  iconColor: string;
  label: string;
} {
  switch (activityType) {
    case 'joined_lobby':
      return { 
        iconType: 'check', 
        iconColor: 'text-accent',
        label: lang === 'de' ? 'Lobby beigetreten' : 'Joined lobby'
      };
    case 'ready_signal':
      return { 
        iconType: 'check', 
        iconColor: 'text-primary',
        label: lang === 'de' ? 'Bereit signalisiert' : 'Ready signal sent'
      };
    case 'connection_test':
      return { 
        iconType: 'alert', 
        iconColor: 'text-warning',
        label: lang === 'de' ? 'Verbindung getestet' : 'Connection tested'
      };
    default:
      return { iconType: null, iconColor: '', label: '' };
  }
}

/**
 * Get phase display configuration for auction timer
 */
export function getPhaseDisplayConfig(phase: string, lang: 'de' | 'en' = 'de'): PhaseDisplayConfig {
  const configs: Record<string, PhaseDisplayConfig> = {
    setup: { label: lang === 'de' ? 'Vorbereitung' : 'Setup', variant: 'secondary' },
    lobby: { label: lang === 'de' ? 'Lobby' : 'Lobby', variant: 'outline' },
    active: { label: lang === 'de' ? 'Aktiv' : 'Active', variant: 'default' },
    paused: { label: lang === 'de' ? 'Pausiert' : 'Paused', variant: 'secondary' },
    ended: { label: lang === 'de' ? 'Beendet' : 'Ended', variant: 'outline' },
    cancelled: { label: lang === 'de' ? 'Abgebrochen' : 'Cancelled', variant: 'destructive' },
  };
  
  return configs[phase] ?? { label: lang === 'de' ? 'Unbekannt' : 'Unknown', variant: 'secondary' };
}

/**
 * Format seconds to HH:MM:SS display string
 */
export function formatSecondsToHMS(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;

  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
  return `${minutes}:${secs.toString().padStart(2, '0')}`;
}

/**
 * Format time with hours always shown (for timer display)
 */
export function formatTimeWithHours(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}
