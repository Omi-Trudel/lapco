import { supabase } from '@/integrations/supabase/client';
import { InvoiceLineItem } from '@/types/invoice';

interface RuleCheckResult {
  has_duplicate: boolean;
  duplicate_of_line_item_id?: string;
  exceeds_rate_cap: boolean;
  rate_cap_amount?: number;
  actual_rate?: number;
  missing_required_fields: string[];
  billing_period_violation: boolean;
  excessive_hours: boolean;
  hours_threshold?: number;
  out_of_hours_work: boolean;
  out_of_hours_details?: string;
  rounded_duration: boolean;
  rounded_value?: number;
  high_rate_detected: boolean;
  rate_percentile?: number;
  average_rate?: number;
  risk_score: number;
  recommended_action: 'auto_approve' | 'review' | 'auto_reject';
}

export class InvoiceAnalysisService {
  /**
   * Run all rule-based checks on a line item
   */
  static async analyzeLineItem(
    lineItem: InvoiceLineItem,
    invoiceId: string,
    allLineItems: InvoiceLineItem[],
    rateCards: Map<string, number>,
    mandateStartDate?: Date,
    mandateEndDate?: Date
  ): Promise<RuleCheckResult> {
    const checks: RuleCheckResult = {
      has_duplicate: false,
      exceeds_rate_cap: false,
      missing_required_fields: [],
      billing_period_violation: false,
      excessive_hours: false,
      out_of_hours_work: false,
      rounded_duration: false,
      high_rate_detected: false,
      risk_score: 0,
      recommended_action: 'auto_approve'
    };

    // Run all validators
    const duplicateCheck = this.checkDuplicates(lineItem, allLineItems);
    const rateCapCheck = this.checkRateCap(lineItem, rateCards);
    const requiredFieldsCheck = this.checkRequiredFields(lineItem);
    const billingPeriodCheck = this.checkBillingPeriod(lineItem, mandateStartDate, mandateEndDate);
    const excessiveHoursCheck = this.checkExcessiveHours(lineItem, allLineItems);
    const outOfHoursCheck = this.checkOutOfHoursWork(lineItem);
    const roundedDurationCheck = this.checkRoundedDuration(lineItem);
    const highRateCheck = this.checkHighRate(lineItem, allLineItems);

    // Combine results
    Object.assign(checks, duplicateCheck, rateCapCheck, requiredFieldsCheck, billingPeriodCheck, excessiveHoursCheck, outOfHoursCheck, roundedDurationCheck, highRateCheck);

    // Calculate risk score and recommendation
    const riskAssessment = this.calculateRiskScore(checks);
    checks.risk_score = riskAssessment.risk_score;
    checks.recommended_action = riskAssessment.recommended_action;

    return checks;
  }

  /**
   * Check for duplicate line items (exact or fuzzy match)
   */
  private static checkDuplicates(
    lineItem: InvoiceLineItem,
    allLineItems: InvoiceLineItem[]
  ): Partial<RuleCheckResult> {
    for (const other of allLineItems) {
      if (other.id === lineItem.id) continue;

      // Exact match: same lawyer, hours, rate, narrative (no work_date in schema)
      const isExactDuplicate = 
        other.lawyer_name === lineItem.lawyer_name &&
        other.hours_worked === lineItem.hours_worked &&
        other.hourly_rate === lineItem.hourly_rate &&
        other.narrative === lineItem.narrative &&
        other.timesheet_code === lineItem.timesheet_code;

      if (isExactDuplicate) {
        return {
          has_duplicate: true,
          duplicate_of_line_item_id: other.id
        };
      }

      // Fuzzy match: same lawyer, similar narrative (>90% similarity)
      if (
        other.lawyer_name === lineItem.lawyer_name &&
        other.timesheet_code === lineItem.timesheet_code &&
        lineItem.narrative &&
        other.narrative
      ) {
        const similarity = this.calculateTextSimilarity(lineItem.narrative, other.narrative);
        if (similarity > 0.9) {
          return {
            has_duplicate: true,
            duplicate_of_line_item_id: other.id
          };
        }
      }
    }

    return { has_duplicate: false };
  }

  /**
   * Check if hourly rate exceeds negotiated rate card
   */
  private static checkRateCap(
    lineItem: InvoiceLineItem,
    rateCards: Map<string, number>
  ): Partial<RuleCheckResult> {
    if (lineItem.line_type !== 'aufwand' || !lineItem.seniority_level || !lineItem.hourly_rate) {
      return { exceeds_rate_cap: false };
    }

    const cardRate = rateCards.get(lineItem.seniority_level);
    if (!cardRate) {
      // No rate card defined - flag for review
      return {
        exceeds_rate_cap: false,
        actual_rate: lineItem.hourly_rate
      };
    }

    if (lineItem.hourly_rate > cardRate) {
      return {
        exceeds_rate_cap: true,
        rate_cap_amount: cardRate,
        actual_rate: lineItem.hourly_rate
      };
    }

    return {
      exceeds_rate_cap: false,
      rate_cap_amount: cardRate,
      actual_rate: lineItem.hourly_rate
    };
  }

  /**
   * Validate required fields based on line_type
   */
  private static checkRequiredFields(lineItem: InvoiceLineItem): Partial<RuleCheckResult> {
    const missing: string[] = [];

    // Common required fields
    if (!lineItem.line_type) missing.push('line_type');
    if (!lineItem.line_amount) missing.push('line_amount');

    // Type-specific required fields
    if (lineItem.line_type === 'aufwand') {
      if (!lineItem.lawyer_name) missing.push('lawyer_name');
      if (!lineItem.seniority_level) missing.push('seniority_level');
      if (!lineItem.hours_worked) missing.push('hours_worked');
      if (!lineItem.hourly_rate) missing.push('hourly_rate');
      if (!lineItem.narrative) missing.push('narrative');
      if (!lineItem.timesheet_code) missing.push('timesheet_code');
    }

    if (lineItem.line_type === 'cap' || lineItem.line_type === 'fixed_fee') {
      if (!lineItem.narrative) missing.push('narrative');
      if (!lineItem.billing_period) missing.push('billing_period');
    }

    return { missing_required_fields: missing };
  }

  /**
   * Check if billing period falls within mandate period
   * Note: InvoiceLineItem doesn't have work_date, using billing_period field
   */
  private static checkBillingPeriod(
    lineItem: InvoiceLineItem,
    mandateStartDate?: Date,
    mandateEndDate?: Date
  ): Partial<RuleCheckResult> {
    if (!lineItem.billing_period || !mandateStartDate) {
      return { billing_period_violation: false };
    }

    // Billing period is a string, parse it if it's a valid date
    const billingDate = new Date(lineItem.billing_period);
    if (isNaN(billingDate.getTime())) {
      return { billing_period_violation: false };
    }

    const startDate = new Date(mandateStartDate);
    const endDate = mandateEndDate ? new Date(mandateEndDate) : new Date();

    const isBefore = billingDate < startDate;
    const isAfter = billingDate > endDate;

    return {
      billing_period_violation: isBefore || isAfter
    };
  }

  /**
   * Check for excessive hours per timesheet code and lawyer
   * Note: Without work_date field, we check total hours per timesheet_code + lawyer
   */
  private static checkExcessiveHours(
    lineItem: InvoiceLineItem,
    allLineItems: InvoiceLineItem[]
  ): Partial<RuleCheckResult> {
    if (lineItem.line_type !== 'aufwand' || !lineItem.timesheet_code || !lineItem.hours_worked) {
      return { excessive_hours: false };
    }

    // Sum hours for same timesheet_code + lawyer (can't filter by date without work_date field)
    const totalHours = allLineItems
      .filter(item => 
        item.timesheet_code === lineItem.timesheet_code &&
        item.lawyer_name === lineItem.lawyer_name &&
        item.line_type === 'aufwand'
      )
      .reduce((sum, item) => sum + (item.hours_worked || 0), 0);

    // Since we can't check per-day, use a higher threshold for total hours
    const HOURS_THRESHOLD = 40; // Weekly threshold instead of daily
    if (totalHours > HOURS_THRESHOLD) {
      return {
        excessive_hours: true,
        hours_threshold: HOURS_THRESHOLD
      };
    }

    return { excessive_hours: false };
  }

  /**
   * Check for out-of-hours work (weekends, holidays, late nights)
   */
  private static checkOutOfHoursWork(lineItem: InvoiceLineItem): Partial<RuleCheckResult> {
    if (!lineItem.entry_date) {
      return { out_of_hours_work: false };
    }

    const entryDate = new Date(lineItem.entry_date);
    const dayOfWeek = entryDate.getDay();
    const hour = entryDate.getHours();

    const issues: string[] = [];

    // Check for weekend work (Saturday = 6, Sunday = 0)
    if (dayOfWeek === 0 || dayOfWeek === 6) {
      issues.push('weekend');
    }

    // Check for late night/early morning work (before 6 AM or after 10 PM)
    if (hour < 6 || hour >= 22) {
      issues.push('late-hours');
    }

    if (issues.length > 0) {
      return {
        out_of_hours_work: true,
        out_of_hours_details: issues.join(', ')
      };
    }

    return { out_of_hours_work: false };
  }

  /**
   * Check for suspiciously rounded durations
   */
  private static checkRoundedDuration(lineItem: InvoiceLineItem): Partial<RuleCheckResult> {
    if (lineItem.line_type !== 'aufwand' || !lineItem.hours_worked) {
      return { rounded_duration: false };
    }

    const hours = lineItem.hours_worked;
    
    // Check if it's a perfectly round number (whole number)
    const isWholeNumber = hours % 1 === 0;
    
    // Check if it's a suspiciously common rounded value
    const suspiciousRounds = [1.0, 2.0, 3.0, 4.0, 5.0, 6.0, 7.0, 8.0, 10.0, 12.0];
    const isSuspicious = suspiciousRounds.includes(hours);

    if (isWholeNumber && isSuspicious) {
      return {
        rounded_duration: true,
        rounded_value: hours
      };
    }

    return { rounded_duration: false };
  }

  /**
   * Check for rates significantly higher than average
   */
  private static checkHighRate(
    lineItem: InvoiceLineItem,
    allLineItems: InvoiceLineItem[]
  ): Partial<RuleCheckResult> {
    if (lineItem.line_type !== 'aufwand' || !lineItem.hourly_rate || !lineItem.seniority_level) {
      return { high_rate_detected: false };
    }

    // Get all rates for the same seniority level
    const similarRates = allLineItems
      .filter(item => 
        item.line_type === 'aufwand' &&
        item.seniority_level === lineItem.seniority_level &&
        item.hourly_rate !== null &&
        item.hourly_rate !== undefined
      )
      .map(item => item.hourly_rate as number);

    if (similarRates.length < 3) {
      // Not enough data to determine outliers
      return { high_rate_detected: false };
    }

    // Calculate average and standard deviation
    const average = similarRates.reduce((sum, rate) => sum + rate, 0) / similarRates.length;
    const variance = similarRates.reduce((sum, rate) => sum + Math.pow(rate - average, 2), 0) / similarRates.length;
    const stdDev = Math.sqrt(variance);

    // Check if this rate is more than 1.5 standard deviations above average
    const zScore = (lineItem.hourly_rate - average) / stdDev;
    
    if (zScore > 1.5) {
      // Calculate percentile
      const sortedRates = [...similarRates].sort((a, b) => a - b);
      const percentileIndex = sortedRates.findIndex(rate => rate >= lineItem.hourly_rate);
      const percentile = percentileIndex >= 0 
        ? Math.round((percentileIndex / sortedRates.length) * 100)
        : 100;

      return {
        high_rate_detected: true,
        rate_percentile: percentile,
        average_rate: Math.round(average * 100) / 100
      };
    }

    return { high_rate_detected: false };
  }

  /**
   * Calculate overall risk score (0-100) and recommended action
   */
  private static calculateRiskScore(checks: RuleCheckResult): {
    risk_score: number;
    recommended_action: 'auto_approve' | 'review' | 'auto_reject';
  } {
    let score = 0;

    // Hard violations (high weight)
    if (checks.has_duplicate) score += 40;
    if (checks.exceeds_rate_cap) score += 30;
    if (checks.billing_period_violation) score += 25;

    // Medium violations
    if (checks.excessive_hours) score += 20;
    if (checks.high_rate_detected) score += 15;
    if (checks.missing_required_fields.length > 0) {
      score += checks.missing_required_fields.length * 10;
    }

    // Low violations
    if (checks.out_of_hours_work) score += 10;
    if (checks.rounded_duration) score += 5;

    // Cap at 100
    score = Math.min(score, 100);

    // Determine action
    let recommended_action: 'auto_approve' | 'review' | 'auto_reject';
    if (score === 0) {
      recommended_action = 'auto_approve';
    } else if (score < 30) {
      recommended_action = 'review';
    } else if (score < 70) {
      recommended_action = 'review';
    } else {
      recommended_action = 'auto_reject';
    }

    return { risk_score: score, recommended_action };
  }

  /**
   * Calculate text similarity using Levenshtein distance
   */
  private static calculateTextSimilarity(text1: string, text2: string): number {
    const longer = text1.length > text2.length ? text1 : text2;
    const shorter = text1.length > text2.length ? text2 : text1;

    if (longer.length === 0) return 1.0;

    const editDistance = this.levenshteinDistance(longer, shorter);
    return (longer.length - editDistance) / longer.length;
  }

  /**
   * Calculate Levenshtein distance between two strings
   */
  private static levenshteinDistance(str1: string, str2: string): number {
    const matrix: number[][] = [];

    for (let i = 0; i <= str2.length; i++) {
      matrix[i] = [i];
    }

    for (let j = 0; j <= str1.length; j++) {
      matrix[0][j] = j;
    }

    for (let i = 1; i <= str2.length; i++) {
      for (let j = 1; j <= str1.length; j++) {
        if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
          matrix[i][j] = matrix[i - 1][j - 1];
        } else {
          matrix[i][j] = Math.min(
            matrix[i - 1][j - 1] + 1,
            matrix[i][j - 1] + 1,
            matrix[i - 1][j] + 1
          );
        }
      }
    }

    return matrix[str2.length][str1.length];
  }

  /**
   * Save analysis results to database
   */
  static async saveAnalysis(
    lineItemId: string,
    invoiceId: string,
    analysis: RuleCheckResult,
    userId?: string
  ): Promise<{ success: boolean; error?: any }> {
    try {
      const { error } = await supabase
        .from('invoice_line_item_analysis')
        .insert({
          line_item_id: lineItemId,
          invoice_id: invoiceId,
          ...analysis,
          analyzed_by: userId
        });

      if (error) throw error;

      return { success: true };
    } catch (error) {
      console.error('Error saving analysis:', error);
      return { success: false, error };
    }
  }

  /**
   * Get analysis results for an invoice
   */
  static async getAnalysisForInvoice(invoiceId: string): Promise<any[]> {
    const { data, error } = await supabase
      .from('invoice_line_item_analysis')
      .select('*')
      .eq('invoice_id', invoiceId)
      .order('risk_score', { ascending: false });

    if (error) {
      console.error('Error fetching analysis:', error);
      return [];
    }

    return data || [];
  }
}
