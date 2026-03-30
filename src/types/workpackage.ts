/**
 * Unified WorkPackage type definitions for the entire application
 * This replaces all scattered interface definitions to eliminate data format fragmentation
 */

export interface Activity {
  id: string;
  work_package_id: string;
  description: string;
  status: "open" | "done";
  created_at?: string;
  updated_at?: string;
}

export interface Question {
  id: string;
  text: string;
  type: "text" | "checkbox" | "multiple_choice";
  options?: string[]; // For multiple choice questions
  required?: boolean;
  document_upload_enabled?: boolean; // Buyer opt-in: allow bidder to upload document for this question
}

export interface StandardWorkPackage {
  id: string;
  title: string;
  description: string;
  
  // Phase/Bucket assignment
  phase_id?: string;
  bucket_id?: string;
  position: number;
  
  // Status and ownership - Enhanced for mandate context
  status: "open" | "in_progress" | "done";

  owner_id?: string | null;
  owner?: string; // Legacy compatibility - display name
  deadline?: string | null;
  due_date?: string; // Legacy compatibility
  
  // Activities management - optional for backward compatibility
  activities?: Activity[];
  
  // Scope definition (always arrays, never null)
  in_scope: string[];
  out_of_scope: string[];
  questions: Question[]; // Enhanced to support structured questions
  assumptions: string;
  
  // Pricing information
  pricing_type: "aufwand" | "festpreis" | "cap" | "monthly_retainer";
  fee_model?: "Aufwand" | "Festpreis" | "Cap"; // Legacy compatibility
  pricing?: string; // Legacy compatibility
  currency: string;
  
  // Enhanced financial details with 10 seniority levels
  pricing_details: {
    currency: string;
    hourly_rates: {
      equity_partner?: number | null;
      partner?: number | null;
      counsel?: number | null;
      senior_associate?: number | null;
      associate?: number | null;
      junior_associate?: number | null;
      associate_8?: number | null; // Legacy levels
      associate_7?: number | null;
      associate_6?: number | null;
      associate_5?: number | null;
      associate_4?: number | null;
      associate_3?: number | null;
      associate_2?: number | null;
      associate_1?: number | null;
    };
    total_amount: number | null;
    cap_amount: number | null;
    
    /**
     * INDICATIVE AMOUNT - Optional orientation field for "aufwand" pricing
     * 
     * Allows bidders to provide an estimated total cost for hourly-billed work packages.
     * This field is FOR ORIENTATION ONLY and is NOT binding or used in calculations.
     * 
     * - Only visible/editable when pricing_type === "aufwand"
     * - Only editable by bidders in external submission interface
     * - Read-only for buyers in proposal comparison
     * - Stored as number (EUR) or null if not provided
     */
    indicative_amount?: number | null;
    monthly_retainer_amount?: number | null;
    monthly_retainer_hours?: number | null;
  };
  
  // Additional fields
  external_comments?: string;
  created_at?: string;
  updated_at?: string;
  
  // Timesheet code for WIP tracking
  timesheet_code?: string; // Format: {PhaseNumber}.{WorkPackageNumber} - Stored in DB for import mapping
  
  // WIP Tracking (for hourly billed work packages)
  wip_total_billed?: number | null; // Cached total from timesheet_items
  wip_last_updated_at?: string | null; // Last timesheet import date
}

export interface StandardBucket {
  id: string;
  title: string;
  position: number;
  color: string;
}

export interface TemplateData {
  buckets: StandardBucket[];
  workPackages: StandardWorkPackage[];
}

/**
 * Legacy type mapping for backward compatibility
 * These will be gradually replaced
 */
export type WorkPackageTemplate = StandardWorkPackage;
export type BucketTemplate = StandardBucket;