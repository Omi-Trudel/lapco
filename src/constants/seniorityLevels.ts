/**
 * Centralized seniority level definitions for hourly rate billing
 * Used across work package drawers, rate cards, and proposal comparisons
 */

export const SENIORITY_LEVELS = [
  { key: 'equity_partner', label: 'Equity Partner', defaultRate: 1000 },
  { key: 'partner', label: 'Partner', defaultRate: 750 },
  { key: 'counsel', label: 'Counsel', defaultRate: 600 },
  { key: 'associate_8', label: 'Associate 8', defaultRate: 400 },
  { key: 'associate_7', label: 'Associate 7', defaultRate: 375 },
  { key: 'associate_6', label: 'Associate 6', defaultRate: 350 },
  { key: 'associate_5', label: 'Associate 5', defaultRate: 325 },
  { key: 'associate_4', label: 'Associate 4', defaultRate: 300 },
  { key: 'associate_3', label: 'Associate 3', defaultRate: 275 },
  { key: 'associate_2', label: 'Associate 2', defaultRate: 250 },
  { key: 'associate_1', label: 'Associate 1', defaultRate: 225 }
] as const;

export type SeniorityLevel = typeof SENIORITY_LEVELS[number]['label'];
export type SeniorityKey = typeof SENIORITY_LEVELS[number]['key'];
