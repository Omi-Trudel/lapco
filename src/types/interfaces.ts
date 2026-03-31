/**
 * Centralized type definitions to replace scattered any[] types
 */

import { StandardBucket, StandardWorkPackage } from '@/types/workpackage';
import type { MandateStatus } from '@/types/index';

export interface Specialty {
  id: string;
  name: string;
  category?: string;
}

export interface Mandate {
  id: string;
  title: string;
  description?: string;
  matter_type_id?: string;
  organization_id: string;
  owner_id: string;
  status: 'active' | 'archived' | 'completed';
  created_at: string;
  updated_at: string;
  template_id?: string;
}

export interface MatterType {
  id: string;
  name: string;
  description?: string;
  organization_id: string;
  template_id?: string;
  created_at: string;
  updated_at: string;
}

export interface UserProfile {
  id: string;
  user_id: string;
  display_name?: string;
  email: string;
  user_type: 'inhouse_counsel' | 'external_counsel';
  organization_id?: string;
  created_at: string;
  updated_at: string;
}

export interface Template {
  id: string;
  name: string;
  description?: string;
  matter_type?: string;
  template_type: 'system' | 'company' | 'personal' | 'matter';
  owner_id?: string;
  created_by?: string;
  organization_id?: string;
  status?: 'active' | 'draft' | 'archived' | 'under_review';
  status_template?: 'active' | 'closed';
  phases: {
    buckets: StandardBucket[];
    workPackages: StandardWorkPackage[];
  };
  source_system_template_id?: string;
  source_company_template_id?: string;
  owner_name?: string;
  owner?: { display_name: string | null };
  created_at: string;
  updated_at: string;
}

// Re-export unified types for convenience
export type { StandardWorkPackage, StandardBucket, TemplateData } from './workpackage';