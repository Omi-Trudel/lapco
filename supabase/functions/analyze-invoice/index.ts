import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface AnalyzeInvoiceRequest {
  invoiceId: string;
}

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
  risk_score: number;
  recommended_action: 'auto_approve' | 'review' | 'auto_reject';
}

Deno.serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      {
        global: {
          headers: { Authorization: req.headers.get('Authorization')! },
        },
      }
    );

    const { invoiceId }: AnalyzeInvoiceRequest = await req.json();

    console.log('Starting analysis for invoice:', invoiceId);

    // Fetch invoice with line items
    const { data: invoice, error: invoiceError } = await supabase
      .from('invoices')
      .select(`
        *,
        line_items:invoice_line_items(*),
        mandate:mandates(id, title, created_at, organization_id),
        anbieter(id, name)
      `)
      .eq('id', invoiceId)
      .single();

    if (invoiceError || !invoice) {
      throw new Error(`Invoice not found: ${invoiceError?.message}`);
    }

    console.log(`Found invoice with ${invoice.line_items.length} line items`);

    // Fetch rate cards for this anbieter and mandate
    const rateCards = await fetchRateCards(
      supabase,
      invoice.anbieter_id,
      invoice.mandate?.organization_id
    );

    console.log(`Loaded ${rateCards.size} rate cards`);

    // Analyze each line item
    const analysisResults = [];
    let autoApproved = 0;
    let needsReview = 0;
    let autoRejected = 0;

    for (const lineItem of invoice.line_items) {
      console.log(`Analyzing line item ${lineItem.id}`);

      const analysis = await analyzeLineItem(
        lineItem,
        invoice.line_items,
        rateCards,
        invoice.mandate?.created_at
      );

      // Save analysis to database
      const { error: saveError } = await supabase
        .from('invoice_line_item_analysis')
        .insert({
          line_item_id: lineItem.id,
          invoice_id: invoiceId,
          ...analysis
        });

      if (saveError) {
        console.error('Error saving analysis:', saveError);
      }

      analysisResults.push({ lineItemId: lineItem.id, ...analysis });

      // Count by action
      if (analysis.recommended_action === 'auto_approve') autoApproved++;
      else if (analysis.recommended_action === 'review') needsReview++;
      else autoRejected++;
    }

    console.log('Analysis complete:', { autoApproved, needsReview, autoRejected });

    return new Response(
      JSON.stringify({
        success: true,
        invoiceId,
        totalLineItems: invoice.line_items.length,
        summary: {
          autoApproved,
          needsReview,
          autoRejected,
          autoApprovalRate: ((autoApproved / invoice.line_items.length) * 100).toFixed(1) + '%'
        },
        results: analysisResults
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );
  } catch (error) {
    console.error('Error analyzing invoice:', error);
    return new Response(
      JSON.stringify({
        success: false,
        error: error.message
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      }
    );
  }
});

/**
 * Fetch rate cards for anbieter
 */
async function fetchRateCards(
  supabase: any,
  anbieterId: string,
  organizationId?: string
): Promise<Map<string, number>> {
  const rateCards = new Map<string, number>();

  const { data, error } = await supabase
    .from('anbieter_rate_cards')
    .select('seniority_level, rate')
    .eq('anbieter_id', anbieterId)
    .eq('organization_id', organizationId || '');

  if (error) {
    console.error('Error fetching rate cards:', error);
    return rateCards;
  }

  for (const card of data || []) {
    rateCards.set(card.seniority_level, card.rate);
  }

  return rateCards;
}

/**
 * Analyze a single line item with rule-based checks
 */
async function analyzeLineItem(
  lineItem: any,
  allLineItems: any[],
  rateCards: Map<string, number>,
  mandateStartDate?: string
): Promise<RuleCheckResult> {
  const checks: RuleCheckResult = {
    has_duplicate: false,
    exceeds_rate_cap: false,
    missing_required_fields: [],
    billing_period_violation: false,
    excessive_hours: false,
    risk_score: 0,
    recommended_action: 'auto_approve'
  };

  // Check duplicates
  const duplicateCheck = checkDuplicates(lineItem, allLineItems);
  Object.assign(checks, duplicateCheck);

  // Check rate cap
  const rateCapCheck = checkRateCap(lineItem, rateCards);
  Object.assign(checks, rateCapCheck);

  // Check required fields
  const requiredFieldsCheck = checkRequiredFields(lineItem);
  Object.assign(checks, requiredFieldsCheck);

  // Check billing period
  const billingPeriodCheck = checkBillingPeriod(lineItem, mandateStartDate);
  Object.assign(checks, billingPeriodCheck);

  // Check excessive hours
  const excessiveHoursCheck = checkExcessiveHours(lineItem, allLineItems);
  Object.assign(checks, excessiveHoursCheck);

  // Calculate risk score
  const riskAssessment = calculateRiskScore(checks);
  checks.risk_score = riskAssessment.risk_score;
  checks.recommended_action = riskAssessment.recommended_action;

  return checks;
}

function checkDuplicates(lineItem: any, allLineItems: any[]): Partial<RuleCheckResult> {
  for (const other of allLineItems) {
    if (other.id === lineItem.id) continue;

    const isExactDuplicate = 
      other.work_date === lineItem.work_date &&
      other.lawyer_name === lineItem.lawyer_name &&
      other.hours_worked === lineItem.hours_worked &&
      other.hourly_rate === lineItem.hourly_rate &&
      other.narrative === lineItem.narrative;

    if (isExactDuplicate) {
      return {
        has_duplicate: true,
        duplicate_of_line_item_id: other.id
      };
    }
  }

  return { has_duplicate: false };
}

function checkRateCap(lineItem: any, rateCards: Map<string, number>): Partial<RuleCheckResult> {
  if (lineItem.line_type !== 'aufwand' || !lineItem.seniority_level || !lineItem.hourly_rate) {
    return { exceeds_rate_cap: false };
  }

  const cardRate = rateCards.get(lineItem.seniority_level);
  if (!cardRate) {
    return { exceeds_rate_cap: false, actual_rate: lineItem.hourly_rate };
  }

  if (lineItem.hourly_rate > cardRate) {
    return {
      exceeds_rate_cap: true,
      rate_cap_amount: cardRate,
      actual_rate: lineItem.hourly_rate
    };
  }

  return { exceeds_rate_cap: false, rate_cap_amount: cardRate, actual_rate: lineItem.hourly_rate };
}

function checkRequiredFields(lineItem: any): Partial<RuleCheckResult> {
  const missing: string[] = [];

  if (!lineItem.line_type) missing.push('line_type');
  if (!lineItem.amount) missing.push('amount');

  if (lineItem.line_type === 'aufwand') {
    if (!lineItem.work_date) missing.push('work_date');
    if (!lineItem.lawyer_name) missing.push('lawyer_name');
    if (!lineItem.seniority_level) missing.push('seniority_level');
    if (!lineItem.hours_worked) missing.push('hours_worked');
    if (!lineItem.hourly_rate) missing.push('hourly_rate');
    if (!lineItem.narrative) missing.push('narrative');
    if (!lineItem.timesheet_code) missing.push('timesheet_code');
  }

  if (lineItem.line_type === 'cap' || lineItem.line_type === 'fixed_fee') {
    if (!lineItem.description) missing.push('description');
  }

  return { missing_required_fields: missing };
}

function checkBillingPeriod(lineItem: any, mandateStartDate?: string): Partial<RuleCheckResult> {
  if (!lineItem.work_date || !mandateStartDate) {
    return { billing_period_violation: false };
  }

  const workDate = new Date(lineItem.work_date);
  const startDate = new Date(mandateStartDate);
  const now = new Date();

  const isBefore = workDate < startDate;
  const isAfter = workDate > now;

  return { billing_period_violation: isBefore || isAfter };
}

function checkExcessiveHours(lineItem: any, allLineItems: any[]): Partial<RuleCheckResult> {
  if (lineItem.line_type !== 'aufwand' || !lineItem.work_date || !lineItem.timesheet_code) {
    return { excessive_hours: false };
  }

  const totalHours = allLineItems
    .filter(item => 
      item.work_date === lineItem.work_date &&
      item.timesheet_code === lineItem.timesheet_code &&
      item.lawyer_name === lineItem.lawyer_name &&
      item.line_type === 'aufwand'
    )
    .reduce((sum, item) => sum + (item.hours_worked || 0), 0);

  const HOURS_THRESHOLD = 10;
  if (totalHours > HOURS_THRESHOLD) {
    return { excessive_hours: true, hours_threshold: HOURS_THRESHOLD };
  }

  return { excessive_hours: false };
}

function calculateRiskScore(checks: RuleCheckResult): {
  risk_score: number;
  recommended_action: 'auto_approve' | 'review' | 'auto_reject';
} {
  let score = 0;

  if (checks.has_duplicate) score += 40;
  if (checks.exceeds_rate_cap) score += 30;
  if (checks.billing_period_violation) score += 25;
  if (checks.excessive_hours) score += 20;
  if (checks.missing_required_fields.length > 0) {
    score += checks.missing_required_fields.length * 10;
  }

  score = Math.min(score, 100);

  let recommended_action: 'auto_approve' | 'review' | 'auto_reject';
  if (score === 0) {
    recommended_action = 'auto_approve';
  } else if (score < 70) {
    recommended_action = 'review';
  } else {
    recommended_action = 'auto_reject';
  }

  return { risk_score: score, recommended_action };
}
