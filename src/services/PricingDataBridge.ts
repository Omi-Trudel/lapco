/**
 * PricingDataBridge - Bidirectional Format Management
 * Handles conversions between hourly_rates object and rate_* flat fields
 */

// Standard seniority levels mapping
const RATE_FIELD_MAPPINGS = {
  'equity_partner': 'equity_partner',
  'partner': 'partner', 
  'counsel': 'counsel',
  'senior_associate': 'senior_associate',
  'associate': 'associate',
  'junior_associate': 'junior_associate',
  'associate_8': 'associate_8',
  'associate_7': 'associate_7',
  'associate_6': 'associate_6',
  'associate_5': 'associate_5',
  'associate_4': 'associate_4',
  'associate_3': 'associate_3',
  'associate_2': 'associate_2',
  'associate_1': 'associate_1'
} as const;

export interface HourlyRatesObject {
  [role: string]: number;
}

export interface RateFieldsObject {
  [key: string]: string | number;
}

export class PricingDataBridge {
  /**
   * Convert hourly_rates object to rate_* flat fields
   * Example: {hourly_rates: {partner: 850}} → {rate_partner: "850"}
   */
  static convertHourlyRatesToRateFields(data: any): Record<string, string> {
    const result: Record<string, string> = {};
    
    if (!data) return result;
    
    // Handle hourly_rates object
    if (data.hourly_rates && typeof data.hourly_rates === 'object') {
      Object.entries(data.hourly_rates).forEach(([role, rate]) => {
        if (typeof rate === 'number') {
          result[`rate_${role}`] = rate.toString();
        }
      });
    }
    
    // Preserve other pricing fields
    const pricingFields = ['fixed_price', 'cap_amount', 'total_amount', 'hours_estimate'];
    pricingFields.forEach(field => {
      if (data[field] !== undefined) {
        result[field] = data[field].toString();
      }
    });
    
    return result;
  }

  /**
   * Convert rate_* flat fields to hourly_rates object
   * Example: {rate_partner: "850"} → {hourly_rates: {partner: 850}}
   */
  static convertRateFieldsToHourlyRates(data: any): any {
    if (!data) return {};
    
    const result: any = {};
    const hourlyRates: HourlyRatesObject = {};
    let hasRates = false;
    
    // Extract rate_* fields and convert to hourly_rates object
    Object.entries(data).forEach(([key, value]) => {
      if (key.startsWith('rate_')) {
        const role = key.replace('rate_', '');
        const numericValue = typeof value === 'string' ? parseFloat(value) : Number(value);
        if (!isNaN(numericValue)) {
          hourlyRates[role] = numericValue;
          hasRates = true;
        }
      } else {
        // Preserve non-rate fields
        result[key] = value;
      }
    });
    
    if (hasRates) {
      result.hourly_rates = hourlyRates;
    }
    
    return result;
  }

  /**
   * Normalize pricing data to ensure both formats are present
   * Saves in both formats simultaneously for maximum compatibility
   */
  static normalizePricingData(data: any): any {
    if (!data) return {};
    
    const result = { ...data };
    
    // If we have hourly_rates, also create rate_* fields
    if (data.hourly_rates) {
      const rateFields = this.convertHourlyRatesToRateFields(data);
      Object.assign(result, rateFields);
    }
    
    // If we have rate_* fields but no hourly_rates, create hourly_rates object
    const hasRateFields = Object.keys(data).some(key => key.startsWith('rate_'));
    if (hasRateFields && !data.hourly_rates) {
      const hourlyRatesData = this.convertRateFieldsToHourlyRates(data);
      Object.assign(result, hourlyRatesData);
    }
    
    return result;
  }

  /**
   * Get hourly rates for display purposes, trying both formats
   * Prioritizes hourly_rates object, falls back to rate_* fields
   */
  static getHourlyRatesForDisplay(data: any): HourlyRatesObject {
    if (!data) return {};
    
    // First try hourly_rates object
    if (data.hourly_rates && typeof data.hourly_rates === 'object') {
      return data.hourly_rates;
    }
    
    // Fall back to rate_* fields
    const hourlyRates: HourlyRatesObject = {};
    Object.entries(data).forEach(([key, value]) => {
      if (key.startsWith('rate_')) {
        const role = key.replace('rate_', '');
        const numericValue = typeof value === 'string' ? parseFloat(value) : Number(value);
        if (!isNaN(numericValue)) {
          hourlyRates[role] = numericValue;
        }
      }
    });
    
    return hourlyRates;
  }

  /**
   * Get a specific rate value, trying both formats
   */
  static getRateValue(data: any, role: string): number | null {
    if (!data) return null;
    
    // Try hourly_rates object first
    if (data.hourly_rates && data.hourly_rates[role] !== undefined) {
      return Number(data.hourly_rates[role]);
    }
    
    // Try rate_* field
    const rateField = `rate_${role}`;
    if (data[rateField] !== undefined) {
      const value = typeof data[rateField] === 'string' ? 
        parseFloat(data[rateField]) : Number(data[rateField]);
      return isNaN(value) ? null : value;
    }
    
    return null;
  }

  /**
   * Validate consistency between both formats
   * Returns array of inconsistencies found
   */
  static validateConsistency(data: any): string[] {
    const inconsistencies: string[] = [];
    
    if (!data) return inconsistencies;
    
    if (data.hourly_rates && typeof data.hourly_rates === 'object') {
      Object.entries(data.hourly_rates).forEach(([role, hourlyRate]) => {
        const rateField = `rate_${role}`;
        if (data[rateField] !== undefined) {
          const rateFieldValue = typeof data[rateField] === 'string' ? 
            parseFloat(data[rateField]) : Number(data[rateField]);
          
          if (Number(hourlyRate) !== rateFieldValue) {
            inconsistencies.push(
              `Inconsistency for ${role}: hourly_rates has ${hourlyRate}, rate_${role} has ${rateFieldValue}`
            );
          }
        }
      });
    }
    
    return inconsistencies;
  }

  /**
   * Debug utility to log pricing data formats
   */
  static logPricingFormats(data: any, context: string = '') {
    if (!data) return;
    
    console.log(`🔧 [PricingDataBridge] ${context}:`, {
      hasHourlyRates: !!data.hourly_rates,
      hourlyRatesKeys: data.hourly_rates ? Object.keys(data.hourly_rates) : [],
      rateFields: Object.keys(data).filter(key => key.startsWith('rate_')),
      otherFields: Object.keys(data).filter(key => 
        !key.startsWith('rate_') && key !== 'hourly_rates'
      ),
      inconsistencies: this.validateConsistency(data)
    });
  }
}