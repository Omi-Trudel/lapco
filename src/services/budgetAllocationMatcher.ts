import { supabase } from '@/integrations/supabase/client';

export interface BudgetCheckResult {
  hasApprovedBudget: boolean;
  allocationExists: boolean;
  allocationId?: string;
  allocationName?: string;
  availableAmount?: number;
  requiredAmount: number;
  willAutoCreate: boolean;
  warning?: string;
}

export class BudgetAllocationMatcher {
  /**
   * Check if budget allocation exists for a mandate before awarding
   */
  static async checkBudgetForMandate(
    organizationId: string,
    matterType: string,
    tbvAmount: number
  ): Promise<BudgetCheckResult> {
    const fiscalYear = new Date().getFullYear();

    // Check if approved budget exists
    const { data: annualBudget } = await supabase
      .from('annual_budgets')
      .select('id, total_budget')
      .eq('organization_id', organizationId)
      .eq('fiscal_year', fiscalYear)
      .eq('status', 'approved')
      .maybeSingle();

    if (!annualBudget) {
      return {
        hasApprovedBudget: false,
        allocationExists: false,
        requiredAmount: tbvAmount,
        willAutoCreate: false,
        warning: `Kein genehmigtes Budget für ${fiscalYear} vorhanden. Budget-Tracking wird übersprungen.`
      };
    }

    // Check for existing allocation with new schema
    const { data: allocation } = await supabase
      .from('budget_allocations')
      .select('id, matter_type, allocated_amount, reserved_amount, consumed_amount')
      .eq('annual_budget_id', annualBudget.id)
      .eq('matter_type', matterType)
      .maybeSingle();

    if (allocation) {
      const available = allocation.allocated_amount - allocation.reserved_amount - allocation.consumed_amount;
      
      return {
        hasApprovedBudget: true,
        allocationExists: true,
        allocationId: allocation.id,
        allocationName: allocation.matter_type,
        availableAmount: available,
        requiredAmount: tbvAmount,
        willAutoCreate: false,
        warning: available < tbvAmount 
          ? `Budget-Überschreitung: Verfügbar €${available.toLocaleString()}, benötigt €${tbvAmount.toLocaleString()}`
          : undefined
      };
    }

    // No specific allocation exists, will auto-create
    return {
      hasApprovedBudget: true,
      allocationExists: false,
      requiredAmount: tbvAmount,
      willAutoCreate: true,
      warning: `Neue Budget-Allokation wird automatisch erstellt für ${matterType}`
    };
  }

  /**
   * Get budget commitment details for a mandate
   */
  static async getCommitmentForMandate(mandateId: string) {
    const { data, error } = await supabase
      .from('budget_commitments')
      .select(`
        *,
        budget_allocation:budget_allocations(
          id,
          matter_type,
          region,
          allocated_amount,
          reserved_amount,
          consumed_amount
        ),
        mandate:mandates(
          title,
          matter_type
        )
      `)
      .eq('mandate_id', mandateId)
      .eq('status', 'active')
      .maybeSingle();

    if (error) throw error;
    return data;
  }

  /**
   * Standardize matter type (client-side version)
   */
  static standardizeMatterType(matterType: string): string {
    const normalized = matterType.toLowerCase().trim();
    
    const mappings: Record<string, string> = {
      'm&a': 'M&A',
      'm & a': 'M&A',
      'ma': 'M&A',
      'mergers & acquisitions': 'M&A',
      'mergers and acquisitions': 'M&A',
      'litigation': 'Litigation',
      'dispute resolution': 'Litigation',
      'disputes': 'Litigation',
      'contract': 'Contract',
      'contracts': 'Contract',
      'commercial contracts': 'Contract',
      'compliance': 'Compliance',
      'regulatory': 'Compliance',
      'employment': 'Employment',
      'labor': 'Employment',
      'labour': 'Employment',
      'ip': 'IP',
      'intellectual property': 'IP',
      'patents': 'IP',
      'real estate': 'Real Estate',
      'property': 'Real Estate',
      'corporate': 'Corporate',
      'corporate law': 'Corporate',
      'audit': 'Audit',
      'prüfung': 'Audit',
      'revision': 'Audit',
      'antitrust': 'Antitrust',
      'kartell': 'Antitrust',
      'kartellrecht': 'Antitrust',
      'competition': 'Antitrust',
      'competition law': 'Antitrust',
      'wettbewerbsrecht': 'Antitrust'
    };

    return mappings[normalized] || matterType.split(' ').map(word => 
      word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
    ).join(' ');
  }
}
