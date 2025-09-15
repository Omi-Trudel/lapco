/**
 * Unified WorkPackage type definitions for the entire application
 * This replaces all scattered interface definitions to eliminate data format fragmentation
 */

export interface StandardWorkPackage {
  id: string;
  title: string;
  description: string;
  
  // Phase/Bucket assignment
  phase_id?: string;
  bucket_id?: string;
  position: number;
  
  // Status and ownership
  status: "open" | "in_progress" | "done";
  owner_id?: string | null;
  deadline?: string | null;
  
  // Scope definition (always arrays, never null)
  in_scope: string[];
  out_of_scope: string[];
  questions: string[];
  assumptions: string;
  
  // Pricing information
  pricing_type: "aufwand" | "festpreis" | "cap";
  fee_model?: "Aufwand" | "Festpreis" | "Cap"; // Legacy compatibility
  pricing?: string; // Legacy compatibility
  currency: string;
  
  // Financial details
  pricing_details: {
    currency: string;
    hourly_rates: Record<string, number>;
    total_amount: number | null;
    cap_amount: number | null;
  };
  
  // Additional fields
  external_comments?: string;
  created_at?: string;
  updated_at?: string;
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