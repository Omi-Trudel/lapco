export interface ProposalItem {
  phase_id: string;
  code: string;
  label: string;
  fee_model: 'Aufwand' | 'Festpreis' | 'Cap';
  item_price: number | null;
  hours_estimate?: number;
  comparison_relevant: boolean;
}

export interface Proposal {
  id: string;
  mask: string;
  submitted_at: string;
  currency: string;
  total_price: number;
  items: ProposalItem[];
  rate_matrix: Record<string, number>;
  terms: {
    payment_terms: string;
    cap: number | null;
    exclusions: string[];
  };
}

export interface ProposalMetrics {
  comparison_value: number | null;
  total_price: number | null;
  normalized_estimate: number | null;
  blended_rate: number | null;
  completeness: 'complete' | 'incomplete' | 'missing';
}

export interface MetricsResult {
  proposalMetrics: Record<string, ProposalMetrics>;
  delta: {
    min: number | null;
    max: number | null;
    abs: number | null;
    pct: number | null;
  };
}

// Role distribution weights for blended rate calculation
const ROLE_WEIGHTS = {
  "Equity Partner": 0.1,
  "Partner": 0.2,
  "Associate 9": 0.3,
  "Associate 8": 0.2,
  "Associate 7": 0.1,
  "Associate 6": 0.05,
  "Associate 5": 0.025,
  "Associate 4": 0.015,
  "Associate 3": 0.01,
  "Associate 2": 0.005,
  "Associate 1": 0.005
};

export function calculateComparisonValue(proposal: Proposal): number | null {
  const relevantItems = proposal.items.filter(item => 
    item.comparison_relevant && item.item_price !== null
  );
  
  if (relevantItems.length === 0) return null;
  
  return relevantItems.reduce((sum, item) => sum + (item.item_price || 0), 0);
}

export function calculateNormalizedEstimate(proposal: Proposal): number | null {
  let total = 0;
  let hasValidItems = false;

  for (const item of proposal.items) {
    let itemValue = 0;

    if (item.fee_model === 'Festpreis' || item.fee_model === 'Cap') {
      if (item.item_price !== null) {
        itemValue = item.item_price;
        hasValidItems = true;
      }
    } else if (item.fee_model === 'Aufwand') {
      if (item.hours_estimate && Object.keys(proposal.rate_matrix).length > 0) {
        // Calculate weighted blended rate
        const weightedRate = calculateWeightedBlendedRate(proposal.rate_matrix);
        if (weightedRate > 0) {
          itemValue = item.hours_estimate * weightedRate;
          hasValidItems = true;
        }
      }
    }

    total += itemValue;
  }

  return hasValidItems ? total : null;
}

export function calculateWeightedBlendedRate(rateMatrix: Record<string, number>): number {
  let weightedSum = 0;
  let totalWeight = 0;

  for (const [role, rate] of Object.entries(rateMatrix)) {
    const weight = ROLE_WEIGHTS[role] || 0;
    weightedSum += rate * weight;
    totalWeight += weight;
  }

  return totalWeight > 0 ? weightedSum / totalWeight : 0;
}

export function calculateBlendedRate(proposal: Proposal): number | null {
  const normalizedEstimate = calculateNormalizedEstimate(proposal);
  const totalHours = proposal.items
    .filter(item => item.hours_estimate)
    .reduce((sum, item) => sum + (item.hours_estimate || 0), 0);

  if (!normalizedEstimate || totalHours === 0) return null;
  
  return normalizedEstimate / totalHours;
}

export function calculateCompleteness(proposal: Proposal): 'complete' | 'incomplete' | 'missing' {
  const relevantItems = proposal.items.filter(item => item.comparison_relevant);
  const completeItems = relevantItems.filter(item => {
    if (item.fee_model === 'Festpreis' || item.fee_model === 'Cap') {
      return item.item_price !== null;
    } else if (item.fee_model === 'Aufwand') {
      return item.hours_estimate && Object.keys(proposal.rate_matrix).length > 0;
    }
    return false;
  });

  const completeness = completeItems.length / relevantItems.length;
  
  if (completeness === 1) return 'complete';
  if (completeness > 0.5) return 'incomplete';
  return 'missing';
}

export function calculateMetrics(proposals: Proposal[], selectedMetric: string): MetricsResult {
  const proposalMetrics: Record<string, ProposalMetrics> = {};
  
  // Calculate metrics for each proposal
  for (const proposal of proposals) {
    proposalMetrics[proposal.id] = {
      comparison_value: calculateComparisonValue(proposal),
      total_price: proposal.total_price,
      normalized_estimate: calculateNormalizedEstimate(proposal),
      blended_rate: calculateBlendedRate(proposal),
      completeness: calculateCompleteness(proposal)
    };
  }

  // Calculate delta for selected metric
  const values = Object.values(proposalMetrics)
    .map(metrics => metrics[selectedMetric as keyof ProposalMetrics])
    .filter((value): value is number => value !== null);

  let delta = {
    min: null as number | null,
    max: null as number | null,
    abs: null as number | null,
    pct: null as number | null
  };

  if (values.length > 0) {
    const min = Math.min(...values);
    const max = Math.max(...values);
    delta = {
      min,
      max,
      abs: max - min,
      pct: min > 0 ? ((max - min) / min) * 100 : 0
    };
  }

  return {
    proposalMetrics,
    delta
  };
}