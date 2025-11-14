import { useMemo } from 'react';
import type { BudgetAllocation } from '@/types/budget';

export interface BudgetAlert {
  id: string;
  allocation_key: string;
  severity: 'warning' | 'critical';
  message: string;
  utilization_pct: number;
}

export function useBudgetAlerts(allocations: BudgetAllocation[]) {
  return useMemo(() => {
    const alerts: BudgetAlert[] = [];

    allocations.forEach(allocation => {
      const available = allocation.allocated_amount - allocation.reserved_amount - allocation.consumed_amount;
      const utilization = ((allocation.reserved_amount + allocation.consumed_amount) / allocation.allocated_amount) * 100;

      if (utilization >= 90) {
        alerts.push({
          id: allocation.id,
          allocation_key: allocation.allocation_key,
          severity: 'critical',
          message: `${allocation.allocation_key} hat ${utilization.toFixed(0)}% des Budgets verbraucht`,
          utilization_pct: utilization
        });
      } else if (utilization >= 75) {
        alerts.push({
          id: allocation.id,
          allocation_key: allocation.allocation_key,
          severity: 'warning',
          message: `${allocation.allocation_key} hat ${utilization.toFixed(0)}% des Budgets verbraucht`,
          utilization_pct: utilization
        });
      }
    });

    return alerts;
  }, [allocations]);
}
