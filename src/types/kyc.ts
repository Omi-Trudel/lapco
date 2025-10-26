export type KYCDocumentCategory = 
  | 'company_information'
  | 'legal_compliance'
  | 'procurement_instructions'
  | 'industry_context'
  | 'templates_forms'
  | 'technology_tools'
  | 'historical_precedents';

export type KYCVisibilityLevel = 'all_firms' | 'preferred_only' | 'specific_firms';

export type KYCLanguage = 'DE' | 'EN' | 'MULTI';

export interface KYCDocument {
  id: string;
  organization_id: string;
  category: KYCDocumentCategory;
  subcategory?: string;
  title: string;
  description?: string;
  file_name: string;
  file_url: string;
  file_size?: number;
  mime_type?: string;
  version_number: number;
  visibility_level: KYCVisibilityLevel;
  specific_anbieter_ids?: string[];
  language: KYCLanguage;
  expiry_date?: string;
  is_mandatory: boolean;
  requires_acknowledgment: boolean;
  tags?: string[];
  related_document_ids?: string[];
  uploaded_by?: string;
  created_at: string;
  updated_at: string;
}

export interface KYCDocumentAcknowledgment {
  id: string;
  document_id: string;
  anbieter_id: string;
  external_user_id?: string;
  acknowledged_at: string;
  acknowledged_by_name?: string;
  acknowledged_by_email?: string;
  ip_address?: string;
  user_agent?: string;
  document_version: number;
}

export interface KYCDocumentVersion {
  id: string;
  document_id: string;
  version_number: number;
  file_url: string;
  file_name: string;
  change_summary?: string;
  uploaded_by?: string;
  created_at: string;
}

export interface KYCDocumentMetadata {
  category: KYCDocumentCategory;
  subcategory?: string;
  title: string;
  description?: string;
  visibility_level: KYCVisibilityLevel;
  specific_anbieter_ids?: string[];
  language?: KYCLanguage;
  expiry_date?: string;
  is_mandatory?: boolean;
  requires_acknowledgment?: boolean;
  tags?: string[];
  related_document_ids?: string[];
}

export interface KYCDocumentFilters {
  category?: KYCDocumentCategory[];
  language?: KYCLanguage;
  visibility_level?: KYCVisibilityLevel;
  file_type?: string;
  date_range?: { from: Date; to: Date };
  mandatory_only?: boolean;
  search_query?: string;
}

export interface KYCDocumentStats {
  total_documents: number;
  by_category: Record<KYCDocumentCategory, number>;
  mandatory_count: number;
  expiring_soon_count: number;
  pending_acknowledgments: number;
}

export const CATEGORY_LABELS: Record<KYCDocumentCategory, { title: string; description: string }> = {
  company_information: {
    title: 'Unternehmensinformationen',
    description: 'Unternehmensstruktur, Geschäftsmodell und Richtlinien'
  },
  legal_compliance: {
    title: 'Recht & Compliance',
    description: 'Verhaltenskodex, Compliance-Richtlinien und rechtliche Anforderungen'
  },
  procurement_instructions: {
    title: 'Beschaffung & Anweisungen',
    description: 'Leitlinien für externe Rechtsberater und Abrechnungsanweisungen'
  },
  industry_context: {
    title: 'Branche & Marktkontext',
    description: 'Branchenübersichten und strategische Prioritäten'
  },
  templates_forms: {
    title: 'Vorlagen & Formulare',
    description: 'Engagement Letters, NDAs und Berichtsvorlagen'
  },
  technology_tools: {
    title: 'Technologie & Tools',
    description: 'System-Anleitungen und Sicherheitsanforderungen'
  },
  historical_precedents: {
    title: 'Historische Präzedenzfälle',
    description: 'Best Practices, Fallstudien und FAQs'
  }
};

export const VISIBILITY_LABELS: Record<KYCVisibilityLevel, string> = {
  all_firms: 'Alle Kanzleien',
  preferred_only: 'Nur bevorzugte Lieferanten',
  specific_firms: 'Spezifische Kanzleien'
};

export const LANGUAGE_LABELS: Record<KYCLanguage, string> = {
  DE: 'Deutsch',
  EN: 'Englisch',
  MULTI: 'Mehrsprachig'
};
