/**
 * Domain Layer: Shared Utilities
 * Re-exports all shared domain functions
 */

// Guard utilities
export {
  guardPass,
  guardFail,
  combineGuards,
  guardIf,
  type GuardResult
} from './guards';

// Status rules and utilities
export {
  STATUS_VALUES,
  STATUS_LABELS_DE,
  STATUS_LABELS_EN,
  normalizeStatus,
  getStatusLabel,
  isTerminalStatus,
  isEditableStatus,
  isSuccessStatus,
  isWarningStatus,
  isErrorStatus,
  getStatusCategory,
  getStatusBadgeVariant,
  getStatusColorClass,
  getStatusDisplayConfig,
  getAllowedTransitions,
  canTransitionTo,
  toDbStatus,
  fromDbStatus,
  type StatusValue,
  type BadgeVariant,
  type StatusCategory,
  type StatusDisplayConfig
} from './status.rules';

// Currency formatters
export {
  DEFAULT_CURRENCY,
  DEFAULT_LOCALE,
  formatGermanNumber,
  formatCurrency,
  formatPrice,
  formatPriceFull,
  formatForInput,
  formatCompact,
  parseGermanCurrency,
  parseNumberInput,
  isValidCurrencyAmount,
  isValidPositiveAmount,
  calculatePercentageDiff,
  calculateSavings,
  calculateSavingsPercentage,
  calculateHourlyRate,
  calculateTotalFromRate
} from './currency.formatters';

// Time formatters
export {
  formatDuration,
  formatDurationLong,
  formatMinutesReadable,
  formatDateDE,
  formatDateTimeDE,
  formatRelativeTime,
  formatDateShort,
  formatDateForInput,
  calculateRemainingSeconds,
  isPast,
  isFuture,
  isWithinWindow,
  getFiscalYear,
  getFiscalMonth,
  getFiscalYearMonths
} from './time.formatters';

// Time context for idempotent operations
export {
  createTimeContext,
  createTimeContextFromISO,
  createCurrentTimeContext,
  type TimeContext
} from './time.context';
