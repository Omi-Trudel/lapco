import { Provider } from "./provider";

export interface OfficeLocation {
  city: string;
  country: string;
  address?: string;
  is_headquarters: boolean;
}

export interface SocialMedia {
  linkedin?: string;
  twitter?: string;
  xing?: string;
}

export interface Education {
  institution: string;
  degree: string;
  year: number;
}

export interface Publication {
  title: string;
  year: number;
  link?: string;
}

export interface LawFirmProfile {
  id: string;
  slogan?: string;
  founded_year?: number;
  employee_count?: number;
  office_locations: OfficeLocation[];
  languages: string[];
  jurisdictions: string[];
  industry_focus: string[];
  website_url?: string;
  social_media?: SocialMedia;
  certifications: string[];
  created_at: string;
  updated_at: string;
}

export interface PracticeArea {
  id: string;
  law_firm_id: string;
  name: string;
  description: string;
  key_services: string[];
  success_metrics?: Record<string, any>;
  display_order: number;
  is_featured: boolean;
  created_at: string;
  updated_at: string;
}

export type SeniorityLevel = 
  | 'Partner'
  | 'Equity Partner'
  | 'Counsel'
  | 'Associate 1'
  | 'Associate 2'
  | 'Associate 3'
  | 'Associate 4'
  | 'Associate 5'
  | 'Associate 6'
  | 'Associate 7'
  | 'Associate 8';

export interface Lawyer {
  id: string;
  law_firm_id: string;
  first_name: string;
  last_name: string;
  title: string;
  email?: string;
  phone?: string;
  photo_url?: string;
  bio: string;
  practice_areas: string[];
  seniority_level: SeniorityLevel;
  years_experience: number;
  bar_admissions: string[];
  education: Education[];
  languages: string[];
  hourly_rate?: number;
  publications: Publication[];
  awards: string[];
  is_featured: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export interface CaseStudy {
  id: string;
  law_firm_id: string;
  title: string;
  client_name?: string;
  industry: string;
  practice_area: string;
  description: string;
  challenge: string;
  solution: string;
  outcome: string;
  year: number;
  deal_value?: number;
  team_members: string[];
  is_featured: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export interface Award {
  id: string;
  law_firm_id: string;
  award_name: string;
  awarding_body: string;
  category: string;
  year: number;
  rank?: string;
  description: string;
  created_at: string;
  updated_at: string;
}

export type ContentType = 'article' | 'whitepaper' | 'webinar' | 'podcast' | 'event';

export interface ThoughtLeadership {
  id: string;
  law_firm_id: string;
  type: ContentType;
  title: string;
  description: string;
  authors: string[];
  published_date: string;
  url?: string;
  file_url?: string;
  thumbnail_url?: string;
  tags: string[];
  view_count: number;
  created_at: string;
  updated_at: string;
}

export type MediaType = 'image' | 'video' | 'document';

export interface LawFirmMedia {
  id: string;
  law_firm_id: string;
  type: MediaType;
  title: string;
  description?: string;
  file_url: string;
  thumbnail_url?: string;
  category: string;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export interface LawFirmAnalytics {
  id: string;
  law_firm_id: string;
  date: string;
  profile_views: number;
  search_appearances: number;
  rfp_invitations_received: number;
  rfp_responses_submitted: number;
  leads_generated: number;
  contact_requests: number;
  created_at: string;
  updated_at: string;
}

export interface DateRange {
  start: string;
  end: string;
}

export interface LawFirmComplete extends Provider {
  profile?: LawFirmProfile;
  practice_areas: PracticeArea[];
  lawyers: Lawyer[];
  case_studies: CaseStudy[];
  awards: Award[];
  thought_leadership: ThoughtLeadership[];
  media: LawFirmMedia[];
  analytics?: LawFirmAnalytics[];
}

export interface LawFirmSearchFilters {
  practice_area?: string;
  industry?: string;
  jurisdiction?: string;
  language?: string;
  location?: string;
  min_employees?: number;
  max_employees?: number;
  budget_range?: {
    min: number;
    max: number;
  };
}

export interface FilterOptions {
  practice_areas: string[];
  industries: string[];
  jurisdictions: string[];
  languages: string[];
  locations: string[];
}
