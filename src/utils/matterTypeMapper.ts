/**
 * Maps technical matter_type codes to user-friendly display names
 */

// Static mapping based on current matter_types table
const MATTER_TYPE_DISPLAY_NAMES: Record<string, string> = {
  'antitrust': 'Kartellrecht',
  'audit': 'Audit',
  'capital_markets': 'Capital Markets',
  'compliance': 'Compliance',
  'contract': 'Vertragsrecht',
  'corporate': 'Gesellschaftsrecht',
  'employment': 'Arbeitsrecht',
  'esg': 'ESG',
  'general': 'Allgemeines Recht',
  'ip': 'Intellectual Property',
  'litigation': 'Streitbeilegung',
  'ma': 'M&A',
  'panel': 'Panel',
  'platform_gig_economy': 'Platform & Gig Economy Law',
  'real_estate': 'Immobilienrecht',
  'regulatory': 'Regulatory',
  'tax': 'Steuerrecht'
};

/**
 * Converts a matter_type code to its display name
 * @param matterTypeCode - Technical code like 'ma', 'litigation'
 * @returns User-friendly display name like 'M&A', 'Streitbeilegung'
 */
export function getMatterTypeDisplayName(
  matterTypeCode: string | null | undefined,
  t?: (key: string, fallback?: string) => string
): string {
  if (!matterTypeCode) {
    return t ? t('common:matterTypeUndefined', 'Nicht definiert') : 'Nicht definiert';
  }
  if (t) {
    return t(`common:matterTypes.${matterTypeCode}`, MATTER_TYPE_DISPLAY_NAMES[matterTypeCode] || matterTypeCode);
  }
  return MATTER_TYPE_DISPLAY_NAMES[matterTypeCode] || matterTypeCode;
}

/**
 * For use with React Query - fetches matter_name from matter_types table
 * This is for dynamic loading if needed in the future
 */
export async function fetchMatterTypeDisplayName(
  supabase: any, 
  matterTypeCode: string
): Promise<string> {
  const { data } = await supabase
    .from('matter_types')
    .select('matter_name')
    .eq('matter_type', matterTypeCode)
    .single();
  
  return data?.matter_name || matterTypeCode;
}
