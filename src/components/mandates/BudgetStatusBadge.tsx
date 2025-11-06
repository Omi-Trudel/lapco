import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { StandardWorkPackage } from '@/types/workpackage';
import { formatCurrency } from '@/lib/utils';
import { AlertTriangle } from 'lucide-react';

interface BudgetStatusBadgeProps {
  workPackage: StandardWorkPackage;
}

export function BudgetStatusBadge({ workPackage }: BudgetStatusBadgeProps) {
  // Only show for "aufwand" pricing type (hourly billing)
  if (workPackage.pricing_type !== 'aufwand') {
    return null;
  }

  const budget = workPackage.pricing_details?.indicative_amount || 0;
  const wip = typeof workPackage.wip_total_billed === 'number' 
    ? workPackage.wip_total_billed 
    : 0;
  
  if (budget === 0) {
    return (
      <Badge variant="outline" className="text-xs">
        Kein Budget definiert
      </Badge>
    );
  }

  const usagePercent = (wip / budget) * 100;
  
  const statusVariant = 
    usagePercent > 90 ? 'destructive' :
    usagePercent > 70 ? 'default' :
    'secondary';

  const statusColor = 
    usagePercent > 90 ? 'text-destructive' :
    usagePercent > 70 ? 'text-warning' :
    'text-success';

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <div className="space-y-1">
            <Badge variant={statusVariant} className="font-mono text-xs">
              {usagePercent.toFixed(0)}% verbraucht
            </Badge>
            <div className="text-xs text-muted-foreground">
              {formatCurrency(wip)} von {formatCurrency(budget)}
            </div>
            {wip > budget && (
              <div className="flex items-center gap-1 text-xs text-destructive font-medium">
                <AlertTriangle className="h-3 w-3" />
                <span>Budget überschritten</span>
              </div>
            )}
          </div>
        </TooltipTrigger>
        <TooltipContent side="bottom" className="max-w-xs">
          <div className="space-y-1 text-xs">
            <p className="font-medium">Budget-Status</p>
            <p>Verbraucht: {formatCurrency(wip)}</p>
            <p>Budget: {formatCurrency(budget)}</p>
            <p>Verbleibend: {formatCurrency(Math.max(0, budget - wip))}</p>
            {wip > budget && (
              <p className="text-destructive font-medium">
                Überzogen um: {formatCurrency(wip - budget)}
              </p>
            )}
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
