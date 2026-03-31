import { useMemo } from 'react';
import type { BudgetAllocation } from '@/types/budget';

export interface BudgetAlert {
  id: string;
  matter_type: string;
  severity: 'warning' | 'critical';
  message: string;
  utilization_pct: number;
}

export function useBudgetAlerts(allocations: BudgetAllocation[]) {
  return useMemo(() => {
    const alerts: BudgetAlert[] = [];

    allocations.forEach(allocation => {
      // Skip auto-created placeholder allocations (sized exactly to a single commitment)
      if (allocation.notes?.startsWith('Auto-created for mandate')) {
        return;
      }
      const available = allocation.allocated_amount - allocation.reserved_amount - allocation.consumed_amount;
      const utilization = ((allocation.reserved_amount + allocation.consumed_amount) / allocation.allocated_amount) * 100;

      if (utilization >= 90) {
        alerts.push({
          id: allocation.id,
          matter_type: allocation.matter_type,
          severity: 'critical',
          message: `${allocation.matter_type} hat ${utilization.toFixed(0)}% des Budgets verbraucht`,
          utilization_pct: utilization
        });
      } else if (utilization >= 75) {
        alerts.push({
          id: allocation.id,
          matter_type: allocation.matter_type,
          severity: 'warning',
          message: `${allocation.matter_type} hat ${utilization.toFixed(0)}% des Budgets verbraucht`,
          utilization_pct: utilization
        });
      }
    });

    return alerts;
  }, [allocations]);
}
