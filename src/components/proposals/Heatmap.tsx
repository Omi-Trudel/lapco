import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Proposal } from '@/lib/proposalCalculations';
import { cn } from '@/lib/utils';

interface HeatmapProps {
  proposals: Proposal[];
  phases: Array<{ id: string; name: string }>;
  selectedMetric: string;
}

const formatCurrency = (amount: number | null) => {
  if (amount === null) return 'N/A';
  return new Intl.NumberFormat('de-DE', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount);
};

const getHeatmapColor = (percentile: number) => {
  if (percentile <= 0.25) return 'bg-accent/20 text-accent-foreground'; // Green (low cost)
  if (percentile <= 0.75) return 'bg-warning/20 text-warning-foreground'; // Yellow (medium cost)
  return 'bg-destructive/20 text-destructive-foreground'; // Red (high cost)
};

export function Heatmap({ proposals, phases, selectedMetric }: HeatmapProps) {
  const { t } = useTranslation(['proposals']);
  const heatmapData = useMemo(() => {
    // Group all items by phase and code
    const itemGroups: Record<string, { label: string; values: Array<{ proposalId: string; value: number | null }> }> = {};
    
    // First pass: collect all unique items
    proposals.forEach(proposal => {
      proposal.items.forEach(item => {
        const key = `${item.phase_id}-${item.code}`;
        if (!itemGroups[key]) {
          itemGroups[key] = {
            label: item.label,
            values: []
          };
        }
      });
    });

    // Second pass: populate values for each proposal
    Object.keys(itemGroups).forEach(key => {
      proposals.forEach(proposal => {
        const item = proposal.items.find(i => `${i.phase_id}-${i.code}` === key);
        let value: number | null = null;
        
        if (item) {
          if (item.item_price !== null) {
            value = item.item_price;
          } else if (item.fee_model === 'Aufwand' && item.hours_estimate && Object.keys(proposal.rate_matrix).length > 0) {
            // Simplified calculation for heatmap - use Partner rate as default
            const partnerRate = proposal.rate_matrix['Partner'] || proposal.rate_matrix['Equity Partner'] || 0;
            if (partnerRate > 0) {
              value = item.hours_estimate * partnerRate;
            }
          }
        }
        
        itemGroups[key].values.push({
          proposalId: proposal.id,
          value
        });
      });
    });

    // Calculate percentiles for each item group
    const processedGroups = Object.entries(itemGroups).map(([key, group]) => {
      const validValues = group.values.map(v => v.value).filter((v): v is number => v !== null);
      validValues.sort((a, b) => a - b);
      
      const valuesWithPercentiles = group.values.map(valueData => {
        if (valueData.value === null) return { ...valueData, percentile: null };
        
        const rank = validValues.findIndex(v => v >= valueData.value!) + 1;
        const percentile = validValues.length > 1 ? rank / validValues.length : 0.5;
        
        return {
          ...valueData,
          percentile
        };
      });

      const [phaseId, code] = key.split('-');
      const phase = phases.find(p => p.id === phaseId);
      
      return {
        key,
        phaseId,
        phaseName: phase?.name || phaseId,
        code,
        label: group.label,
        values: valuesWithPercentiles
      };
    });

    // Group by phase for display
    const groupedByPhase = phases.map(phase => ({
      phase,
      items: processedGroups.filter(item => item.phaseId === phase.id)
    })).filter(group => group.items.length > 0);

    return groupedByPhase;
  }, [proposals, phases]);

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Heatmap - Preisvergleich nach Items</CardTitle>
        <div className="flex items-center gap-4 text-sm">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-accent/20 border border-accent rounded"></div>
            <span>Günstig (0-25%)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-warning/20 border border-warning rounded"></div>
            <span>Mittel (25-75%)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-destructive/20 border border-destructive rounded"></div>
            <span>Teuer (75-100%)</span>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="overflow-auto">
        <div className="space-y-6">
          {heatmapData.map(({ phase, items }) => (
            <div key={phase.id}>
              <h3 className="font-semibold text-lg mb-3 border-b pb-2">{phase.name}</h3>
              
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-1/3">{t('proposals:comparisonTable.workPackage')}</TableHead>
                    {proposals.map(proposal => (
                      <TableHead key={proposal.id} className="text-center min-w-28">
                        {proposal.mask}
                      </TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {items.map(item => (
                    <TableRow key={item.key}>
                      <TableCell className="font-medium">{item.label}</TableCell>
                      {item.values.map(valueData => {
                        const proposal = proposals.find(p => p.id === valueData.proposalId)!;
                        const colorClass = valueData.percentile !== null 
                          ? getHeatmapColor(valueData.percentile)
                          : 'bg-muted text-muted-foreground';
                        
                        return (
                          <TableCell 
                            key={valueData.proposalId}
                            className={cn("text-center font-medium", colorClass)}
                            title={`${proposal.mask}: ${formatCurrency(valueData.value)}${valueData.percentile ? ` (${Math.round(valueData.percentile * 100)}. Perzentil)` : ''}`}
                          >
                            {formatCurrency(valueData.value)}
                          </TableCell>
                        );
                      })}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}