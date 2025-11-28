import { supabase } from '@/integrations/supabase/client';
import { format, startOfMonth, endOfMonth, startOfYear, endOfYear, startOfQuarter, endOfQuarter, subMonths, addMonths, subYears } from 'date-fns';
import { de } from 'date-fns/locale';
import type { 
  MatterDashboardFilters, 
  MatterDashboardRow, 
  MatterDashboardKPIs,
  MonthlySpendData,
  MatterTypeData,
  RegionalData,
  BidderParticipationData,
  PricingTypeData
} from '@/types/matterDashboard';

export class MatterDashboardService {
  static async fetchMatterDashboardData(
    organizationId: string,
    filters: MatterDashboardFilters
  ) {
    let query = supabase
      .from('mandates')
      .select(`
        id,
        title,
        matter_type,
        created_at,
        rfps!rfps_mandate_id_fkey!inner (
          id,
          created_at,
          step_data,
          rfp_invitations (
            id,
            status,
            accepted_at,
            anbieter_id,
            ttl_fixed_cap,
            anbieter:anbieter_id (
              name
            )
          )
        )
      `)
      .eq('status', 'active')
      .eq('is_proposal_template', false)
      .eq('organization_id', organizationId);

    // Apply mandate selection filter
    if (filters.selectedMandateId) {
      query = query.eq('id', filters.selectedMandateId);
    }

    // Apply time filters
    query = this.applyTimeFilters(query, filters);

    // Apply matter name filter
    if (filters.matterName) {
      query = query.ilike('title', `%${filters.matterName}%`);
    }

    // Apply matter type filter
    if (filters.matterTypes.length > 0) {
      query = query.in('matter_type', filters.matterTypes);
    }

    const { data: matters, error } = await query;

    if (error) throw error;

    // Fetch work package data for all matters
    const mandateIds = matters?.map(m => m.id) || [];
    const workPackages = await this.fetchWorkPackages(mandateIds);

    // Fetch approved billed totals per mandate
    const billedTotalsMap = new Map<string, number>();
    for (const matter of matters || []) {
      const { data: approvedWip } = await supabase
        .rpc('get_approved_wip_by_mandate', { _mandate_id: matter.id });
      
      // Sum all approved amounts for this mandate
      const totalBilled = (approvedWip || []).reduce(
        (sum: number, item: any) => sum + parseFloat(item.approved_total || 0), 0
      );
      billedTotalsMap.set(matter.id, totalBilled);
    }

    // Transform to dashboard rows
    const rows = this.transformToRows(matters, workPackages, filters, billedTotalsMap);

    // Calculate KPIs
    const kpis = this.calculateKPIs(rows, filters);

    // Fetch monthly spend data
    const monthlySpend = await this.fetchMonthlySpendData(organizationId, filters);

    // Aggregate analytics data
    const matterTypeData = this.aggregateMatterTypeData(rows);
    const regionalData = this.aggregateRegionalData(rows);
    const bidderParticipation = this.aggregateBidderParticipationByLawFirm(matters);
    const pricingTypeData = this.aggregatePricingTypeData(workPackages);

    return {
      matters: rows,
      kpis,
      monthlySpend,
      matterTypeData,
      regionalData,
      bidderParticipation,
      pricingTypeData
    };
  }

  private static applyTimeFilters(query: any, filters: MatterDashboardFilters) {
    const { timePeriodType, specificMonth, specificYear, specificQuarter, customDateFrom, customDateTo } = filters;
    
    if (timePeriodType === 'all-time') return query;
    
    if (timePeriodType === 'month' && specificMonth) {
      const date = new Date(specificMonth + '-01');
      const start = startOfMonth(date);
      const end = endOfMonth(date);
      
      return query
        .gte('rfps.created_at', start.toISOString())
        .lte('rfps.created_at', end.toISOString());
    }
    
    if (timePeriodType === 'year' && specificYear) {
      const date = new Date(`${specificYear}-01-01`);
      const start = startOfYear(date);
      const end = endOfYear(date);
      
      return query
        .gte('rfps.created_at', start.toISOString())
        .lte('rfps.created_at', end.toISOString());
    }

    if (timePeriodType === 'quarter' && specificQuarter) {
      // Format: "2025-Q1"
      const [year, quarter] = specificQuarter.split('-Q');
      const quarterNum = parseInt(quarter);
      const date = new Date(`${year}-${(quarterNum - 1) * 3 + 1}-01`);
      const start = startOfQuarter(date);
      const end = endOfQuarter(date);
      
      return query
        .gte('rfps.created_at', start.toISOString())
        .lte('rfps.created_at', end.toISOString());
    }
    
    if (timePeriodType === 'custom' && customDateFrom && customDateTo) {
      return query
        .gte('rfps.created_at', customDateFrom)
        .lte('rfps.created_at', customDateTo);
    }
    
    return query;
  }

  private static async fetchWorkPackages(mandateIds: string[]) {
    if (mandateIds.length === 0) return [];

    const { data, error } = await supabase
      .from('mandate_work_packages')
      .select('mandate_id, pricing_type, pricing_details')
      .in('mandate_id', mandateIds);

    if (error) throw error;
    return data || [];
  }

  private static transformToRows(matters: any[], workPackages: any[], filters: MatterDashboardFilters, billedTotalsMap: Map<string, number>): MatterDashboardRow[] {
    return matters.map(matter => {
      const rfp = matter.rfps[0];
      const invitations = rfp?.rfp_invitations || [];
      const region = rfp?.step_data?.tracking?.region || 'Nicht angegeben';
      const deadline = rfp?.step_data?.deadline || '';
      
      // Calculate days to deadline
      const daysToDeadline = deadline 
        ? Math.ceil((new Date(deadline).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))
        : 0;

      // Find selected bidder
      const selectedInvitation = invitations.find((inv: any) => inv.status === 'accepted');
      const selectedBidder = selectedInvitation?.anbieter?.name || null;

      // Get TBV (Total Bid Value) from accepted invitation
      const totalBudget = selectedInvitation?.ttl_fixed_cap || 0;
      
      // Calculate billing type from work packages
      const matterWorkPackages = workPackages.filter(wp => wp.mandate_id === matter.id);
      const billingType = this.determineBillingType(matterWorkPackages);

      // Priority calculation (based on deadline urgency and budget)
      const priority = this.calculatePriority(daysToDeadline, totalBudget);

      // Apply region filter
      if (filters.regions.length > 0 && !filters.regions.includes(region)) {
        return null;
      }

      // Apply priority filter
      if (filters.priorities.length > 0 && !filters.priorities.includes(priority)) {
        return null;
      }

      const totalWip = billedTotalsMap.get(matter.id) || 0;
      
      return {
        mandate_id: matter.id,
        mandate_title: matter.title,
        matter_type: matter.matter_type || 'Nicht angegeben',
        region,
        rfp_sent_date: rfp?.created_at || '',
        deadline,
        days_to_deadline: daysToDeadline,
        total_invited: invitations.length,
        total_submitted: invitations.filter((inv: any) => inv.status === 'submitted' || inv.status === 'accepted').length,
        selected_bidder: selectedBidder,
        billing_type: billingType,
        total_budget: totalBudget,
        total_wip: totalWip,
        budget_usage_percent: totalBudget > 0 ? (totalWip / totalBudget) * 100 : 0,
        priority
      };
    }).filter(Boolean) as MatterDashboardRow[];
  }

  private static calculateTotalBudget(workPackages: any[]): number {
    return workPackages.reduce((total, wp) => {
      const pricingDetails = wp.pricing_details || {};
      const pricingType = (wp.pricing_type || '').toLowerCase();
      
      // Festpreis: Sum all total_amount values
      if (pricingType === 'festpreis' && pricingDetails.total_amount) {
        return total + parseFloat(pricingDetails.total_amount);
      }
      
      // Cap: Sum all cap_amount values
      if (pricingType === 'cap' && pricingDetails.cap_amount) {
        return total + parseFloat(pricingDetails.cap_amount);
      }
      
      // Aufwand: Sum all indicative_amount values (indikativer Gesamtbetrag)
      if (pricingType === 'aufwand' && pricingDetails.indicative_amount) {
        return total + parseFloat(pricingDetails.indicative_amount);
      }
      
      return total;
    }, 0);
  }

  private static determineBillingType(workPackages: any[]): string {
    const types = new Set(workPackages.map(wp => wp.pricing_type));
    
    if (types.size === 0) return 'Nicht angegeben';
    if (types.size === 1) return Array.from(types)[0];
    return 'Mehrere';
  }

  private static calculatePriority(daysToDeadline: number, budget: number): 'high' | 'medium' | 'low' {
    if (daysToDeadline < 7 || budget > 500000) return 'high';
    if (daysToDeadline < 14 || budget > 250000) return 'medium';
    return 'low';
  }

  private static calculateKPIs(rows: MatterDashboardRow[], filters: MatterDashboardFilters): MatterDashboardKPIs {
    const totalMatters = rows.length;
    const totalBudget = rows.reduce((sum, row) => sum + row.total_budget, 0);
    const totalWip = rows.reduce((sum, row) => sum + row.total_wip, 0);
    const totalBiddersInvited = rows.reduce((sum, row) => sum + row.total_invited, 0);
    const totalBidsSubmitted = rows.reduce((sum, row) => sum + row.total_submitted, 0);

    return {
      total_matters: totalMatters,
      total_budget: totalBudget,
      total_wip: totalWip,
      wip_budget_ratio: totalBudget > 0 ? (totalWip / totalBudget) * 100 : 0,
      total_bidders_invited: totalBiddersInvited,
      total_bids_submitted: totalBidsSubmitted,
      period_label: this.formatPeriodLabel(filters)
    };
  }

  private static async fetchMonthlySpendData(
    organizationId: string,
    filters: MatterDashboardFilters
  ): Promise<MonthlySpendData[]> {
    // Calculate rolling 12-month period: 6 months before current + current + 6 months after
    const currentDate = new Date();
    const startDate = subMonths(currentDate, 6);
    const endDate = addMonths(currentDate, 6);
    
    // Initialize 13 months with zero values
    const monthsMap = new Map<string, MonthlySpendData>();
    
    for (let i = -6; i <= 6; i++) {
      const monthDate = addMonths(currentDate, i);
      const monthKey = format(monthDate, 'MMM yy', { locale: de });
      monthsMap.set(monthKey, {
        month: monthKey,
        budget: 0,
        wip: 0,
        matter_count: 0
      });
    }
    
    // Fetch matters with RFPs (apply mandate filter if selected)
    let monthlyQuery = supabase
      .from('mandates')
      .select(`
        id,
        created_at,
        rfps!rfps_mandate_id_fkey!inner (
          id,
          created_at,
          step_data,
          rfp_invitations (
            ttl_fixed_cap,
            status,
            accepted_at
          )
        )
      `)
      .eq('status', 'active')
      .eq('is_proposal_template', false)
      .eq('organization_id', organizationId);
    
    // Apply mandate selection filter
    if (filters.selectedMandateId) {
      monthlyQuery = monthlyQuery.eq('id', filters.selectedMandateId);
    }
    
    const { data: matters, error } = await monthlyQuery;
    
    if (error) throw error;
    
    // Fetch work packages for these matters
    const mandateIds = matters?.map(m => m.id) || [];
    if (mandateIds.length === 0) {
      return Array.from(monthsMap.values());
    }
    
    const workPackages = await this.fetchWorkPackages(mandateIds);
    
    // Create a map of work packages by mandate_id
    const workPackagesByMandate = new Map<string, any[]>();
    workPackages.forEach(wp => {
      if (!workPackagesByMandate.has(wp.mandate_id)) {
        workPackagesByMandate.set(wp.mandate_id, []);
      }
      workPackagesByMandate.get(wp.mandate_id)!.push(wp);
    });
    
    // Fetch approved billed data from timesheet_line_items
    const { data: billedData } = await supabase
      .from('timesheet_line_items')
      .select(`
        timesheet_code,
        line_amount,
        created_at,
        invoices!inner (
          mandate_id
        )
      `)
      .eq('status', 'approved')
      .order('created_at', { ascending: true });
    
    // Budget & WIP calculation for each month
    for (let i = -6; i <= 6; i++) {
      const monthDate = addMonths(currentDate, i);
      const monthStart = startOfMonth(monthDate);
      const monthEnd = endOfMonth(monthDate);
      const monthKey = format(monthDate, 'MMM yy', { locale: de });
      
      let monthBudget = 0;
      let monthWIP = 0;
      let activeMattersCount = 0;
      
      matters?.forEach(matter => {
        const rfpDate = new Date(matter.rfps[0].created_at);
        
        // A matter is active from RFP creation onwards (until archived)
        // einreichungsfrist is just the bidding deadline, not the end of the matter
        const isActive = rfpDate <= monthEnd;
        
        if (isActive) {
          // Add budget (TBV) for this mandate (constant horizontal line)
          const rfpInvitations = matter.rfps[0]?.rfp_invitations || [];
          const selectedInvitation = rfpInvitations.find((inv: any) => inv.status === 'accepted');
          const matterBudget = selectedInvitation?.ttl_fixed_cap || 0;
          monthBudget += matterBudget;
          activeMattersCount++;
          
          // Calculate cumulative Billed for this mandate up to month end
          const matterBilledItems = billedData?.filter(
            item => item.invoices?.mandate_id === matter.id && 
                    new Date(item.created_at) <= monthEnd
          ) || [];
          
          const matterBilled = matterBilledItems.reduce(
            (sum, item) => sum + (item.line_amount || 0), 
            0
          );
          
          monthWIP += matterBilled;
        }
      });
      
      // Update month data
      const monthData = monthsMap.get(monthKey);
      if (monthData) {
        monthData.budget = monthBudget;
        monthData.wip = monthWIP;
        monthData.matter_count = activeMattersCount;
      }
    }
    
    // Log warning if no billed data exists
    if (!billedData || billedData.length === 0) {
      console.warn('[Legal Spend Chart] Keine Rechnungsdaten gefunden. Billed = 0.');
    }
    
    // Convert to array in chronological order
    return Array.from(monthsMap.values());
  }

  private static aggregateMatterTypeData(rows: MatterDashboardRow[]): MatterTypeData[] {
    const grouped = rows.reduce((acc, row) => {
      if (!acc[row.matter_type]) {
        acc[row.matter_type] = { budget: 0, matter_count: 0 };
      }
      acc[row.matter_type].budget += row.total_budget;
      acc[row.matter_type].matter_count += 1;
      return acc;
    }, {} as Record<string, { budget: number; matter_count: number }>);

    return Object.entries(grouped).map(([matter_type, data]) => ({
      matter_type,
      budget: data.budget,
      matter_count: data.matter_count
    }));
  }

  private static aggregateRegionalData(rows: MatterDashboardRow[]): RegionalData[] {
    const grouped = rows.reduce((acc, row) => {
      if (!acc[row.region]) {
        acc[row.region] = { budget: 0, wip: 0, matter_count: 0 };
      }
      acc[row.region].budget += row.total_budget;
      acc[row.region].wip += row.total_wip;
      acc[row.region].matter_count += 1;
      return acc;
    }, {} as Record<string, { budget: number; wip: number; matter_count: number }>);

    return Object.entries(grouped).map(([region, data]) => ({
      region,
      budget: data.budget,
      wip: data.wip,
      matter_count: data.matter_count
    }));
  }

  private static aggregateBidderParticipationByLawFirm(matters: any[]): BidderParticipationData[] {
    const bidderMap = new Map<string, {
      anbieter_name: string;
      anbieter_id: string;
      invitation_count: number;
      submission_count: number;
      acceptance_count: number;
    }>();

    matters.forEach(matter => {
      const rfp = matter.rfps?.[0];
      const invitations = rfp?.rfp_invitations || [];
      
      invitations.forEach((invitation: any) => {
        const anbieter_id = invitation.anbieter_id;
        const anbieter_name = invitation.anbieter?.name || 'Unbekannt';
        
        if (!bidderMap.has(anbieter_id)) {
          bidderMap.set(anbieter_id, {
            anbieter_name,
            anbieter_id,
            invitation_count: 0,
            submission_count: 0,
            acceptance_count: 0,
          });
        }
        
        const bidder = bidderMap.get(anbieter_id)!;
        bidder.invitation_count += 1;
        
        if (invitation.status === 'submitted' || invitation.status === 'accepted') {
          bidder.submission_count += 1;
        }
        
        if (invitation.status === 'accepted') {
          bidder.acceptance_count += 1;
        }
      });
    });

    return Array.from(bidderMap.values())
      .sort((a, b) => b.invitation_count - a.invitation_count);
  }

  private static aggregatePricingTypeData(workPackages: any[]): PricingTypeData[] {
    const pricingMap = new Map<string, { budget: number; count: number }>();
    
    // Iterate through all work packages
    workPackages.forEach(wp => {
      const pricingType = (wp.pricing_type || 'nicht angegeben').toLowerCase();
      const pricingDetails = wp.pricing_details || {};
      
      if (!pricingMap.has(pricingType)) {
        pricingMap.set(pricingType, { budget: 0, count: 0 });
      }
      
      const entry = pricingMap.get(pricingType)!;
      entry.count += 1;
      
      // Calculate budget per pricing type (same logic as calculateTotalBudget)
      if (pricingType === 'festpreis' && pricingDetails.total_amount) {
        entry.budget += parseFloat(pricingDetails.total_amount);
      } else if (pricingType === 'cap' && pricingDetails.cap_amount) {
        entry.budget += parseFloat(pricingDetails.cap_amount);
      } else if (pricingType === 'aufwand' && pricingDetails.indicative_amount) {
        entry.budget += parseFloat(pricingDetails.indicative_amount);
      }
    });
    
    // Convert to array with German labels
    const labelMap: Record<string, string> = {
      'festpreis': 'Festpreis',
      'cap': 'Cap',
      'aufwand': 'Aufwand',
      'nicht angegeben': 'Nicht angegeben'
    };
    
    return Array.from(pricingMap.entries())
      .map(([type, data]) => ({
        pricing_type: labelMap[type] || type,
        budget: data.budget,
        work_package_count: data.count
      }))
      .filter(item => item.budget > 0) // Only show types with actual budget
      .sort((a, b) => b.budget - a.budget); // Sort by budget descending
  }

  static formatPeriodLabel(filters: MatterDashboardFilters): string {
    switch(filters.timePeriodType) {
      case 'month':
        return filters.specificMonth 
          ? format(new Date(filters.specificMonth + '-01'), 'MMMM yyyy', { locale: de })
          : 'Monat wählen';
      case 'year':
        return filters.specificYear || 'Jahr wählen';
      case 'quarter':
        return filters.specificQuarter || 'Quartal wählen';
      case 'custom':
        if (filters.customDateFrom && filters.customDateTo) {
          return `${format(new Date(filters.customDateFrom), 'dd.MM.yyyy')} - ${format(new Date(filters.customDateTo), 'dd.MM.yyyy')}`;
        }
        return 'Zeitraum wählen';
      case 'all-time':
        return 'Alle Zeiträume';
      default:
        return '';
    }
  }

  static exportToCSV(rows: MatterDashboardRow[], filters: MatterDashboardFilters) {
    const headers = [
      'Mandat',
      'Mandatstyp',
      'Region',
      'RfP gesendet',
      'Frist',
      'Tage bis Frist',
      'Bieter eingeladen',
      'Angebote eingereicht',
      'Ausgewählter Bieter',
      'Abrechnungsart',
      'Budget (€)',
      'WIP (€)',
      'Budget-Auslastung (%)',
      'Priorität'
    ];

    const csvRows = rows.map(row => [
      row.mandate_title,
      row.matter_type,
      row.region,
      row.rfp_sent_date ? format(new Date(row.rfp_sent_date), 'dd.MM.yyyy') : '',
      row.deadline ? format(new Date(row.deadline), 'dd.MM.yyyy') : '',
      row.days_to_deadline.toString(),
      row.total_invited.toString(),
      row.total_submitted.toString(),
      row.selected_bidder || '',
      row.billing_type,
      row.total_budget.toFixed(2),
      row.total_wip.toFixed(2),
      row.budget_usage_percent.toFixed(1),
      row.priority
    ]);

    const csvContent = [
      `Matter Dashboard Export - ${this.formatPeriodLabel(filters)}`,
      headers.join(','),
      ...csvRows.map(row => row.join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `matter-dashboard-${format(new Date(), 'yyyy-MM-dd')}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }
}
