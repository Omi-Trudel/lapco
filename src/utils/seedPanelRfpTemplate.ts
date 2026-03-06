/**
 * One-time seed utility to insert the Panel RFP template into company_templates.
 * Call this from the browser console or an admin button.
 */
import { supabase } from '@/integrations/supabase/client';
import { PANEL_RFP_TEMPLATE } from '@/data/panelRfpTemplate';

export async function seedPanelRfpTemplate(organizationId: string, userId: string) {
  // Check if already exists
  const { data: existing } = await (supabase as any)
    .from('company_templates')
    .select('id')
    .eq('name', 'Law Firm Panel RFP: 3-Tier Selection')
    .eq('organization_id', organizationId)
    .maybeSingle();

  if (existing) {
    console.log('Panel RFP template already exists:', existing.id);
    return { success: true, id: existing.id, alreadyExists: true };
  }

  const { data, error } = await (supabase as any)
    .from('company_templates')
    .insert({
      name: 'Law Firm Panel RFP: 3-Tier Selection',
      description: '9 Sections, 35 Work Packages, 267 Questions. Comprehensive panel review template for law firm selection across 3 tiers. Sources: Barclays Global Legal Panel Review, CLOC Panel RFP Template.',
      matter_type: 'panel_review',
      phases: PANEL_RFP_TEMPLATE,
      status_template: 'active',
      organization_id: organizationId,
      created_by: userId,
    })
    .select('id')
    .single();

  if (error) {
    console.error('Failed to seed Panel RFP template:', error);
    return { success: false, error };
  }

  console.log('Panel RFP template seeded successfully:', data.id);
  return { success: true, id: data.id };
}
