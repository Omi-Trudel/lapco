/**
 * TypeScript types for WIP tracking and timesheet management
 */

export interface TimesheetItem {
  id: string;
  mandate_id: string;
  work_package_id: string;
  timesheet_code: string;
  entry_date: string;
  lawyer_name: string;
  seniority_level: string;
  narrative: string;
  hours_worked: number;
  hourly_rate: number;
  billing_amount: number;
  currency: string;
  anbieter_id: string;
  external_user_id: string | null;
  import_batch_id: string | null;
  imported_at: string;
  imported_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface TimesheetImportBatch {
  id: string;
  mandate_id: string;
  anbieter_id: string;
  import_date: string;
  imported_by: string | null;
  source_file_name: string | null;
  total_items: number;
  total_billing_amount: number;
  status: 'completed' | 'failed' | 'partial';
  error_log: any;
  created_at: string;
}

export interface WIPSummary {
  work_package_id: string;
  total_billed: number;
  item_count: number;
  last_entry_date: string | null;
  last_import_date: string | null;
}

export interface TimesheetFilters {
  startDate?: string;
  endDate?: string;
  lawyerNames?: string[];
  seniorityLevels?: string[];
  minHours?: number;
  maxHours?: number;
}
