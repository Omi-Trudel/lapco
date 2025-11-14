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

interface AIAnalysisResult {
  narrative_quality_score?: number;
  narrative_issues?: string[];
  authorization_status?: 'AUTHORIZED' | 'NOT_AUTHORIZED' | 'UNCLEAR';
  authorization_reasoning?: string;
  suggested_work_package?: string;
  allocation_reasoning?: string;
  anomaly_detected?: boolean;
  anomaly_description?: string;
  ai_confidence?: number;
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

    // Fetch work packages for scope validation
    const { data: workPackages, error: wpError } = await supabase
      .from('mandate_work_packages')
      .select('id, timesheet_code, title, description, in_scope, out_of_scope')
      .eq('mandate_id', invoice.mandate_id);

    if (wpError) {
      console.error('Error fetching work packages:', wpError);
    }

    console.log(`Loaded ${workPackages?.length || 0} work packages`);

    // Get Lovable AI key
    const lovableApiKey = Deno.env.get('LOVABLE_API_KEY');

    if (!lovableApiKey) {
      console.warn('LOVABLE_API_KEY not configured - skipping AI analysis');
    }

    // Run AI analyzers in parallel (Phase 2: AI Integration)
    let narrativeResults = new Map();
    let authorizationResults = new Map();
    let allocationResults = new Map();
    let anomalyResults = new Map();

    if (lovableApiKey && workPackages && invoice.line_items.length > 0) {
      console.log('Starting AI analysis...');
      try {
        [narrativeResults, authorizationResults, allocationResults, anomalyResults] = await Promise.all([
          analyzeNarrativeQuality(invoice.line_items, lovableApiKey),
          checkScopeAuthorization(invoice.line_items, workPackages, lovableApiKey),
          validateWorkPackageAllocation(invoice.line_items, workPackages, lovableApiKey),
          detectAnomalies(invoice.line_items, lovableApiKey)
        ]);
        console.log('AI analysis complete');
      } catch (error) {
        console.error('AI analysis failed:', error);
        // Continue with rule-based analysis only
      }
    }

    // Analyze each line item
    const analysisResults = [];
    let autoApproved = 0;
    let needsReview = 0;
    let autoRejected = 0;

    for (const lineItem of invoice.line_items) {
      console.log(`Analyzing line item ${lineItem.id}`);

      // Run rule-based checks
      const ruleChecks = await analyzeLineItem(
        lineItem,
        invoice.line_items,
        rateCards,
        invoice.mandate?.created_at
      );

      // Get AI analysis results
      const narrativeAnalysis = narrativeResults.get(lineItem.id) || {};
      const authAnalysis = authorizationResults.get(lineItem.id) || {};
      const allocationAnalysis = allocationResults.get(lineItem.id) || {};
      const anomalyAnalysis = anomalyResults.get(lineItem.id) || {};

      // Combine AI results
      const aiAnalysis: AIAnalysisResult = {
        narrative_quality_score: narrativeAnalysis.quality_score || null,
        narrative_issues: narrativeAnalysis.issues || [],
        authorization_status: authAnalysis.status || null,
        authorization_reasoning: authAnalysis.reasoning || null,
        suggested_work_package: allocationAnalysis.suggested_code || null,
        allocation_reasoning: allocationAnalysis.reasoning || null,
        anomaly_detected: anomalyAnalysis.is_anomaly || false,
        anomaly_description: anomalyAnalysis.description || null,
        ai_confidence: narrativeAnalysis.confidence || null
      };

      // Calculate enhanced risk score
      const riskAssessment = calculateEnhancedRiskScore(ruleChecks, aiAnalysis);

      // Combine all results
      const completeAnalysis = {
        ...ruleChecks,
        ...aiAnalysis,
        risk_score: riskAssessment.risk_score,
        recommended_action: riskAssessment.recommended_action,
        ai_reasoning: riskAssessment.ai_reasoning
      };

      // Save analysis to database
      const { error: saveError } = await supabase
        .from('invoice_line_item_analysis')
        .insert({
          line_item_id: lineItem.id,
          invoice_id: invoiceId,
          ...completeAnalysis
        });

      if (saveError) {
        console.error('Error saving analysis:', saveError);
      }

      analysisResults.push({ lineItemId: lineItem.id, ...completeAnalysis });

      // Count by action
      if (completeAnalysis.recommended_action === 'auto_approve') autoApproved++;
      else if (completeAnalysis.recommended_action === 'review') needsReview++;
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
    out_of_hours_work: false,
    rounded_duration: false,
    high_rate_detected: false,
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

  // Check out-of-hours work
  const outOfHoursCheck = checkOutOfHoursWork(lineItem);
  Object.assign(checks, outOfHoursCheck);

  // Check rounded durations
  const roundedDurationCheck = checkRoundedDuration(lineItem);
  Object.assign(checks, roundedDurationCheck);

  // Check high rates
  const highRateCheck = checkHighRate(lineItem, allLineItems);
  Object.assign(checks, highRateCheck);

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

function checkOutOfHoursWork(lineItem: any): Partial<RuleCheckResult> {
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

function checkRoundedDuration(lineItem: any): Partial<RuleCheckResult> {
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

function checkHighRate(lineItem: any, allLineItems: any[]): Partial<RuleCheckResult> {
  if (lineItem.line_type !== 'aufwand' || !lineItem.hourly_rate || !lineItem.seniority_level) {
    return { high_rate_detected: false };
  }

  // Get all rates for the same seniority level
  const similarRates = allLineItems
    .filter((item: any) => 
      item.line_type === 'aufwand' &&
      item.seniority_level === lineItem.seniority_level &&
      item.hourly_rate !== null &&
      item.hourly_rate !== undefined
    )
    .map((item: any) => item.hourly_rate as number);

  if (similarRates.length < 3) {
    // Not enough data to determine outliers
    return { high_rate_detected: false };
  }

  // Calculate average and standard deviation
  const average = similarRates.reduce((sum: number, rate: number) => sum + rate, 0) / similarRates.length;
  const variance = similarRates.reduce((sum: number, rate: number) => sum + Math.pow(rate - average, 2), 0) / similarRates.length;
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

function calculateRiskScore(checks: RuleCheckResult): {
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

/**
 * Enhanced risk scoring with AI integration (Phase 2)
 */
function calculateEnhancedRiskScore(
  ruleChecks: RuleCheckResult,
  aiAnalysis: AIAnalysisResult
): {
  risk_score: number;
  recommended_action: 'auto_approve' | 'review' | 'auto_reject';
  ai_reasoning: string;
} {
  let score = 0;
  const reasons: string[] = [];

  // Rule-based scoring (30% weight)
  if (ruleChecks.has_duplicate) {
    score += 40;
    reasons.push('Duplicate entry detected');
  }
  if (ruleChecks.exceeds_rate_cap) {
    score += 30;
    reasons.push(`Rate exceeds cap by €${(ruleChecks.actual_rate || 0) - (ruleChecks.rate_cap_amount || 0)}`);
  }
  if (ruleChecks.billing_period_violation) {
    score += 25;
    reasons.push('Work date outside mandate period');
  }
  if (ruleChecks.excessive_hours) {
    score += 20;
    reasons.push(`Excessive hours (${ruleChecks.hours_threshold}h threshold)`);
  }
  if (ruleChecks.missing_required_fields.length > 0) {
    score += ruleChecks.missing_required_fields.length * 10;
    reasons.push(`Missing fields: ${ruleChecks.missing_required_fields.join(', ')}`);
  }

  // AI-based scoring (40% weight)
  if (aiAnalysis.narrative_quality_score) {
    if (aiAnalysis.narrative_quality_score <= 4) {
      score += 25;
      reasons.push(`Poor narrative quality (${aiAnalysis.narrative_quality_score}/10)`);
    } else if (aiAnalysis.narrative_quality_score <= 6) {
      score += 10;
      reasons.push(`Below-average narrative quality (${aiAnalysis.narrative_quality_score}/10)`);
    }
  }

  if (aiAnalysis.authorization_status === 'NOT_AUTHORIZED') {
    score += 35;
    reasons.push('Work not authorized by scope');
  } else if (aiAnalysis.authorization_status === 'UNCLEAR') {
    score += 15;
    reasons.push('Authorization unclear');
  }

  if (aiAnalysis.suggested_work_package) {
    score += 15;
    reasons.push(`Wrong allocation - should be ${aiAnalysis.suggested_work_package}`);
  }

  if (aiAnalysis.anomaly_detected) {
    score += 20;
    reasons.push(`Anomaly: ${aiAnalysis.anomaly_description || 'Unknown'}`);
  }

  // Historical comparison (30% weight) - placeholder for future enhancement
  // TODO: Compare against historical averages for this lawyer/work type

  score = Math.min(score, 100);

  // Determine action based on enhanced score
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

  return {
    risk_score: score,
    recommended_action,
    ai_reasoning: reasons.length > 0 ? reasons.join(' | ') : 'No issues detected'
  };
}

/**
 * AI Analyzer: Narrative Quality (Phase 2)
 */
async function analyzeNarrativeQuality(
  lineItems: any[],
  lovableApiKey: string
): Promise<Map<string, any>> {
  const results = new Map();

  // Process in batches of 10 items
  for (let i = 0; i < lineItems.length; i += 10) {
    const batch = lineItems.slice(i, i + 10);

    const prompt = `You are an expert legal invoice reviewer. Analyze these ${batch.length} invoice line item narratives for quality.

LINE ITEMS:
${batch.map((item, idx) => `
${idx + 1}. ID: ${item.id}
   Hours: ${item.hours_worked || 0}h at €${item.hourly_rate || 0}
   Lawyer: ${item.lawyer_name || 'Unknown'} (${item.seniority_level || 'Unknown'})
   Narrative: "${item.narrative || 'No narrative'}"
`).join('\n')}

For EACH line item, evaluate:
1. **Specificity**: Does it describe specific work performed?
2. **Clarity**: Clear what was done and why?
3. **Completeness**: Justifies the hours billed?
4. **Professional**: Meets legal billing standards?

FLAG THESE ISSUES:
- Vague terms: "various", "general", "miscellaneous", "routine"
- Missing details: no mention of what was reviewed/drafted/analyzed
- Copy-paste text: very similar to other entries
- Insufficient detail: 5h for "phone call", 8h for "email"
- Passive voice without specifics: "matter was reviewed"

Respond with a JSON object with this structure:
{
  "items": [
    {
      "quality_score": 1-10,
      "issues": ["issue1", "issue2"],
      "confidence": 0.0-1.0
    }
  ]
}`;

    try {
      const data = await callLovableAIWithRetry(lovableApiKey, prompt);
      const content = data.choices[0].message.content;
      const parsed = JSON.parse(content);

      // Map results back to line item IDs
      batch.forEach((item, idx) => {
        results.set(item.id, parsed.items?.[idx] || {});
      });
    } catch (error) {
      console.error('Error in narrative quality analysis:', error);
      // Set empty results for this batch
      batch.forEach(item => results.set(item.id, {}));
    }
  }

  return results;
}

/**
 * AI Analyzer: Scope Authorization (Phase 2)
 */
async function checkScopeAuthorization(
  lineItems: any[],
  workPackages: any[],
  lovableApiKey: string
): Promise<Map<string, any>> {
  const results = new Map();

  for (let i = 0; i < lineItems.length; i += 10) {
    const batch = lineItems.slice(i, i + 10);

    const prompt = `You are a legal project manager. Check if these line items match approved work scopes.

APPROVED WORK PACKAGES:
${workPackages.map(wp => `
- ${wp.timesheet_code}: ${wp.title}
  Description: ${wp.description || 'No description'}
  IN SCOPE: ${JSON.stringify(wp.in_scope || [])}
  OUT OF SCOPE: ${JSON.stringify(wp.out_of_scope || [])}
`).join('\n')}

LINE ITEMS TO CHECK:
${batch.map((item, idx) => `
${idx + 1}. ID: ${item.id}
   Code: ${item.timesheet_code || 'None'}
   Narrative: "${item.narrative || 'No narrative'}"
`).join('\n')}

For each item, determine:
- Is the work described AUTHORIZED by the work package scope?
- If not authorized, is it explicitly OUT OF SCOPE?
- If unclear, explain why
- Provide a confidence score (0.0-1.0) for your assessment

Respond with JSON:
{
  "items": [
    {
      "status": "AUTHORIZED" | "NOT_AUTHORIZED" | "UNCLEAR",
      "reasoning": "explanation",
      "confidence": 0.0-1.0
    }
  ]
}`;

    try {
      const data = await callLovableAIWithRetry(lovableApiKey, prompt);
      const content = data.choices[0].message.content;
      const parsed = JSON.parse(content);

      batch.forEach((item, idx) => {
        results.set(item.id, parsed.items?.[idx] || {});
      });
    } catch (error) {
      console.error('Error in scope authorization check:', error);
      batch.forEach(item => results.set(item.id, {}));
    }
  }

  return results;
}

/**
 * AI Analyzer: Work Package Allocation (Phase 2)
 */
async function validateWorkPackageAllocation(
  lineItems: any[],
  workPackages: any[],
  lovableApiKey: string
): Promise<Map<string, any>> {
  const results = new Map();

  for (let i = 0; i < lineItems.length; i += 10) {
    const batch = lineItems.slice(i, i + 10);

    const prompt = `You are a legal timesheet auditor. Verify timesheet codes match work descriptions.

AVAILABLE WORK PACKAGES:
${workPackages.map(wp => `- ${wp.timesheet_code}: ${wp.title} - ${wp.description || 'No description'}`).join('\n')}

LINE ITEMS:
${batch.map((item, idx) => `
${idx + 1}. ID: ${item.id}
   Assigned Code: ${item.timesheet_code || 'None'}
   Work: "${item.narrative || 'No narrative'}"
`).join('\n')}

For each item:
- Is the timesheet code CORRECT for the work described?
- If wrong, which code SHOULD it be?
- Explain your reasoning
- Provide a confidence score (0.0-1.0) for your assessment

Respond with JSON:
{
  "items": [
    {
      "is_correct": true/false,
      "suggested_code": "CODE" or null,
      "reasoning": "explanation",
      "confidence": 0.0-1.0
    }
  ]
}`;

    try {
      const data = await callLovableAIWithRetry(lovableApiKey, prompt);
      const content = data.choices[0].message.content;
      const parsed = JSON.parse(content);

      batch.forEach((item, idx) => {
        results.set(item.id, parsed.items?.[idx] || {});
      });
    } catch (error) {
      console.error('Error in work package allocation validation:', error);
      batch.forEach(item => results.set(item.id, {}));
    }
  }

  return results;
}

/**
 * AI Analyzer: Anomaly Detection (Phase 2)
 */
async function detectAnomalies(
  lineItems: any[],
  lovableApiKey: string
): Promise<Map<string, any>> {
  const results = new Map();

  // Calculate averages for context
  const avgHours = lineItems.reduce((sum, i) => sum + (i.hours_worked || 0), 0) / lineItems.length;
  const avgRate = lineItems.reduce((sum, i) => sum + (i.hourly_rate || 0), 0) / lineItems.length;

  for (let i = 0; i < lineItems.length; i += 10) {
    const batch = lineItems.slice(i, i + 10);

    const prompt = `You are a legal billing anomaly detector. Flag unusual patterns.

CONTEXT:
- Average hours per entry: ${avgHours.toFixed(1)}h
- Average rate: €${avgRate.toFixed(0)}

LINE ITEMS:
${batch.map((item, idx) => `
${idx + 1}. ID: ${item.id}
   ${item.hours_worked || 0}h × €${item.hourly_rate || 0} = €${item.line_amount || 0}
   ${item.seniority_level || 'Unknown'} - ${item.lawyer_name || 'Unknown'}
   Work: "${item.narrative || 'No narrative'}"
`).join('\n')}

FLAG ANOMALIES:
- Excessive hours for simple tasks (>4h for email/call)
- Too few hours for complex tasks (<2h for "drafted agreement")
- Rate mismatch with seniority (junior at partner rate)
- Duplicate work by different lawyers
- Seniority mismatch with task complexity
- Rounded durations (exactly 8.0, 10.0 hours)
- Out-of-hours work patterns (weekends, late nights)

For each item:
- Determine if NORMAL or ANOMALY
- If anomaly, provide detailed explanation
- Provide a confidence score (0.0-1.0) for your assessment

Respond with JSON:
{
  "items": [
    {
      "is_anomaly": true/false,
      "description": "explanation if anomaly",
      "confidence": 0.0-1.0
    }
  ]
}`;

    try {
      const data = await callLovableAIWithRetry(lovableApiKey, prompt);
      const content = data.choices[0].message.content;
      const parsed = JSON.parse(content);

      batch.forEach((item, idx) => {
        results.set(item.id, parsed.items?.[idx] || {});
      });
    } catch (error) {
      console.error('Error in anomaly detection:', error);
      batch.forEach(item => results.set(item.id, {}));
    }
  }

  return results;
}

/**
 * Call Lovable AI with retry logic for rate limiting
 */
async function callLovableAIWithRetry(
  apiKey: string,
  prompt: string,
  maxRetries = 3
): Promise<any> {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'google/gemini-2.5-flash',
          messages: [
            { role: 'system', content: 'You are a legal invoice analysis expert. Always respond with valid JSON only.' },
            { role: 'user', content: prompt }
          ],
          response_format: { type: 'json_object' },
          temperature: 0.3
        }),
      });

      if (response.status === 429) {
        console.warn(`Rate limited, attempt ${attempt}/${maxRetries}`);
        await new Promise(resolve => setTimeout(resolve, 2000 * attempt));
        continue;
      }

      if (response.status === 402) {
        console.error('Lovable AI credits exhausted');
        throw new Error('PAYMENT_REQUIRED: Add credits to continue AI analysis');
      }

      if (!response.ok) {
        const errorText = await response.text();
        console.error('AI API error:', response.status, errorText);
        throw new Error(`AI API error: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      if (attempt === maxRetries) throw error;
      console.warn(`Attempt ${attempt} failed, retrying...`, error);
      await new Promise(resolve => setTimeout(resolve, 1000 * attempt));
    }
  }

  throw new Error('Max retries exceeded');
}
