export interface WorkPackageDetail {
  id: string;
  title: string;
  description?: string;
  phase_id: string;
  in_scope: string[];
  out_of_scope: string[];
  questions: string[];
  pricing_type: 'festpreis' | 'aufwand';
  pricing_details?: any;
  annahme?: string;
}

export interface AnbieterSubmission {
  anbieter_id: string;
  anbieter_name: string;
  submission_data: {
    [work_package_id: string]: {
      fixed_fee?: number;
      hourly_rates?: { [role: string]: number };
      question_answers?: { [question: string]: string };
      assumptions?: string;
      cap_amount?: number;
      hours_estimate?: number;
      status: 'submitted' | 'draft' | 'not_provided';
    }
  };
  overall_status: 'submitted' | 'draft';
  submitted_at?: string;
}

export interface EnhancedRFPComparison {
  rfp_id: string;
  mandate_id: string;
  mandate_title: string;
  matter_type: string;
  phases: Array<{
    id: string;
    name: string;
    position: number;
    work_packages: WorkPackageDetail[];
  }>;
  anbieter_submissions: AnbieterSubmission[];
  selected_anbieter: Array<{
    id: string;
    name: string;
    logo_url?: string;
    total_festpreis_amount?: number;
  }>;
}

export interface TableRow {
  id: string;
  type: 'phase' | 'work_package' | 'questions' | 'comments' | 'pricing' | 'question_item' | 'pricing_item';
  level: number; // 0=Phase, 1=Work Package, 2=Section, 3=Item
  parent_id: string | null;
  title: string;
  description?: string;
  expandable: boolean;
  anbieter_data: Array<{
    text?: string;
    // Explicit pricing types (replaces overloaded 'amount')
    fixedPrice?: number;      // For Festpreis rows
    hourlyRate?: number;      // For hourly rate rows
    estimatedTotal?: number;  // For Indikative Gesamtsumme rows
    capAmount?: number;       // For Cap rows
    rate?: string;
    status?: 'submitted' | 'draft' | 'not_provided';
    pricing_summary?: string;
    // Rate card compliance fields (only for hourly rates)
    bidRate?: number | null;
    rateCardRate?: number | null;
    comparisonResult?: 'exact' | 'under' | 'over' | null;
  } | null>;
}

export interface AnbieterColumn {
  id: string;
  name: string;
  logo_url?: string;
  overall_status: 'submitted' | 'draft';
  total_festpreis_amount?: number;
}

export interface ExcelStyleTableData {
  rfp_id: string;
  mandate_title: string;
  matter_type: string;
  anbieter_columns: AnbieterColumn[];
  rows: TableRow[];
}