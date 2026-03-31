// Extended mandate type definitions for access management
import type { MandateStatus } from '@/types/index';

export interface MandateMember {
  member_id: string;
  user_id: string;
  user_name: string;
  user_email: string;
  role: 'viewer' | 'editor';
  created_at: string;
}

export interface MandateWithMembers {
  id: string;
  title: string;
  description: string | null;
  matter_type?: string | null;
  status: "active" | "rfpd" | "archived" | "instructed";
  owner_id: string;
  created_at: string;
  organization_id?: string;
  template_id?: string;
  confidential?: boolean;
  owner?: {
    display_name: string | null;
  } | null;
  rfp_status?: string | null;
  members?: MandateMember[];
}

export interface AccessManagementFormData {
  title: string;
  description: string;
  matter_type: string;
  owner_id: string;
  status: "active" | "rfpd" | "archived" | "instructed";
  confidential: boolean;
  access_users: string[];
}