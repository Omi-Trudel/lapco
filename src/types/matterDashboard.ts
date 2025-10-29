export type TimePeriodType = 'month' | 'quarter' | 'year' | 'custom' | 'all-time';

export interface MatterDashboardFilters {
  selectedMandateId: string | null;
  matterName: string;
  matterTypes: string[];
  regions: string[];
  priorities: string[];
  
  // Time period filters
  timePeriodType: TimePeriodType;
  specificMonth?: string;
  specificQuarter?: string;
  specificYear?: string;
  customDateFrom?: string | null;
  customDateTo?: string | null;
  
  // Comparison
  compareWith?: {
    enabled: boolean;
    timePeriodType: 'month' | 'quarter' | 'year';
    specificPeriod: string;
  };
}

export interface MatterDashboardKPIs {
  total_matters: number;
  total_budget: number;
  total_wip: number;
  wip_budget_ratio: number;
  total_bidders_invited: number;
  total_bids_submitted: number;
  period_label: string;
  
  comparison?: {
    total_matters_change: number;
    total_budget_change: number;
    total_wip_change: number;
    period_label: string;
  };
}

export interface MonthlySpendData {
  month: string;
  budget: number;
  wip: number;
  matter_count: number;
}

export interface MatterDashboardRow {
  mandate_id: string;
  mandate_title: string;
  matter_type: string;
  region: string;
  rfp_sent_date: string;
  deadline: string;
  days_to_deadline: number;
  total_invited: number;
  total_submitted: number;
  selected_bidder: string | null;
  billing_type: string;
  total_budget: number;
  total_wip: number;
  budget_usage_percent: number;
  priority: 'high' | 'medium' | 'low';
}

export interface MatterTypeData {
  matter_type: string;
  budget: number;
  matter_count: number;
}

export interface RegionalData {
  region: string;
  budget: number;
  wip: number;
  matter_count: number;
}

export interface BidderParticipationData {
  anbieter_name: string;
  anbieter_id: string;
  invitation_count: number;
  submission_count: number;
  acceptance_count: number;
}

export interface PricingTypeData {
  pricing_type: string;
  budget: number;
  work_package_count: number;
}
