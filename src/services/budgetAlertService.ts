import { supabase } from '@/integrations/supabase/client';
import type { BudgetAllocation } from '@/types/budget';

interface AlertThreshold {
  level: 'warning' | 'critical';
  percentage: number;
}

const ALERT_THRESHOLDS: AlertThreshold[] = [
  { level: 'warning', percentage: 75 },
  { level: 'critical', percentage: 90 }
];

export class BudgetAlertService {
  /**
   * Check all allocations for threshold breaches and send alerts
   */
  static async checkAndSendAlerts(budgetId: string) {
    // Get budget info
    const { data: budget, error: budgetError } = await supabase
      .from('annual_budgets')
      .select('*')
      .eq('id', budgetId)
      .single();

    if (budgetError) throw budgetError;

    // Get all allocations
    const { data: allocations, error: allocationsError } = await supabase
      .from('budget_allocations')
      .select('*')
      .eq('annual_budget_id', budgetId);

    if (allocationsError) throw allocationsError;

    // Check each allocation
    const alerts: any[] = [];
    
    for (const allocation of allocations) {
      const utilization = this.calculateUtilization(allocation);
      
      // Check if threshold is breached
      for (const threshold of ALERT_THRESHOLDS) {
        if (utilization >= threshold.percentage) {
          // Check if alert was already sent recently (last 24 hours)
          const shouldSend = await this.shouldSendAlert(
            allocation.id,
            threshold.level,
            utilization
          );

          if (shouldSend) {
            alerts.push({
              allocation_id: allocation.id,
              matter_type: allocation.matter_type,
              region: allocation.region,
              utilization_pct: utilization,
              allocated_amount: allocation.allocated_amount,
              consumed_amount: allocation.consumed_amount,
              reserved_amount: allocation.reserved_amount,
              organization_id: budget.organization_id,
              fiscal_year: budget.fiscal_year,
              threshold_level: threshold.level
            });
          }
          break; // Only alert for the highest threshold breached
        }
      }
    }

    // Send alerts via edge function
    for (const alert of alerts) {
      await this.sendAlert(alert);
      await this.recordAlert(alert);
    }

    return alerts;
  }

  /**
   * Calculate utilization percentage for an allocation
   */
  private static calculateUtilization(allocation: BudgetAllocation): number {
    const total = allocation.allocated_amount;
    const used = (allocation.reserved_amount || 0) + (allocation.consumed_amount || 0);
    return total > 0 ? (used / total) * 100 : 0;
  }

  /**
   * Check if an alert should be sent (not sent in last 24 hours)
   */
  private static async shouldSendAlert(
    allocationId: string,
    level: string,
    currentUtilization: number
  ): Promise<boolean> {
    const twentyFourHoursAgo = new Date();
    twentyFourHoursAgo.setHours(twentyFourHoursAgo.getHours() - 24);

    const { data, error } = await supabase
      .from('budget_alert_history')
      .select('*')
      .eq('allocation_id', allocationId)
      .eq('alert_level', level)
      .gte('sent_at', twentyFourHoursAgo.toISOString())
      .limit(1);

    if (error && error.code !== 'PGRST116') {
      console.error('Error checking alert history:', error);
      return false;
    }

    return !data || data.length === 0;
  }

  /**
   * Send alert via edge function
   */
  private static async sendAlert(alert: any) {
    try {
      const { data, error } = await supabase.functions.invoke('send-budget-alert', {
        body: { alert }
      });

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Failed to send budget alert:', error);
      throw error;
    }
  }

  /**
   * Record that an alert was sent
   */
  private static async recordAlert(alert: any) {
    const { error } = await supabase
      .from('budget_alert_history')
      .insert({
        allocation_id: alert.allocation_id,
        alert_level: alert.threshold_level,
        utilization_at_alert: alert.utilization_pct,
        sent_at: new Date().toISOString()
      });

    if (error) {
      console.error('Failed to record alert history:', error);
    }
  }

  /**
   * Manually trigger alert for an allocation (for testing)
   */
  static async triggerManualAlert(allocationId: string) {
    const { data: allocation, error: allocError } = await supabase
      .from('budget_allocations')
      .select(`
        *,
        annual_budget:annual_budgets(*)
      `)
      .eq('id', allocationId)
      .single();

    if (allocError) throw allocError;

    const utilization = this.calculateUtilization(allocation);
    const budget = allocation.annual_budget;

    const alert = {
      allocation_id: allocation.id,
      matter_type: allocation.matter_type,
      region: allocation.region,
      utilization_pct: utilization,
      allocated_amount: allocation.allocated_amount,
      consumed_amount: allocation.consumed_amount,
      reserved_amount: allocation.reserved_amount,
      organization_id: budget.organization_id,
      fiscal_year: budget.fiscal_year,
      threshold_level: utilization >= 90 ? 'critical' : 'warning'
    };

    await this.sendAlert(alert);
    await this.recordAlert(alert);

    return alert;
  }
}
