/**
 * DEPRECATED: Use PricingDataBridge instead
 * This utility is kept for backward compatibility
 */

import { PricingDataBridge } from '../services/PricingDataBridge';

export const convertRateFieldsToHourlyRates = PricingDataBridge.convertRateFieldsToHourlyRates;
export const convertHourlyRatesToRateFields = PricingDataBridge.convertHourlyRatesToRateFields;
export const normalizePricingData = PricingDataBridge.normalizePricingData;

// Legacy function names for backward compatibility
export const convertRateFields = PricingDataBridge.convertRateFieldsToHourlyRates;
export const convertHourlyRates = PricingDataBridge.convertHourlyRatesToRateFields;
export const normalizeData = PricingDataBridge.normalizePricingData;