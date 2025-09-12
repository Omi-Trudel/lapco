export interface AnbieterOrganization {
  id: string;
  name: string;
  description?: string;
}

export interface ProviderContextType {
  // In-house organizations (existing)
  inhouseOrganizations: Array<{
    org_id: string;
    org_name: string;
    user_role: string;
  }>;
  activeInhouseOrgId: string | null;
  setActiveInhouseOrganization: (orgId: string) => void;
  
  // Anbieter organizations (new)
  anbieterOrganizations: AnbieterOrganization[];
  activeAnbieterId: string | null;
  setActiveAnbieterOrganization: (anbieterId: string) => void;
  
  // Loading and error states
  loading: boolean;
  error: string | null;
  
  // Context type
  isProvider: boolean;
}