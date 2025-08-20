import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Proposal } from '@/lib/proposalCalculations';
import { cn } from '@/lib/utils';

interface DeltaBarProps {
  proposals: Proposal[];
  metrics: any;
  selectedMetric: string;
  metricLabel: string;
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

const formatPercentage = (pct: number | null) => {
  if (pct === null) return 'N/A';
  return `${pct.toFixed(1)}%`;
};

export function DeltaBar({ proposals, metrics, selectedMetric, metricLabel }: DeltaBarProps) {
  const { delta } = metrics;
  
  if (!delta.min || !delta.max) {
    return (
      <Card>
        <CardContent className="p-4">
          <div className="text-center text-muted-foreground">
            Nicht genügend Daten für Delta-Berechnung
          </div>
        </CardContent>
      </Card>
    );
  }

  // Calculate positions for each proposal
  const range = delta.max - delta.min;
  const proposalPositions = proposals.map(proposal => {
    const value = metrics.proposalMetrics[proposal.id]?.[selectedMetric];
    if (value === null) return null;
    
    const position = range > 0 ? ((value - delta.min) / range) * 100 : 50;
    return {
      proposal,
      value,
      position
    };
  }).filter(Boolean);

  return (
    <Card>
      <CardContent className="p-4">
        <div className="space-y-4">
          {/* Delta Summary */}
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-lg">Delta-Analyse</h3>
              <p className="text-sm text-muted-foreground">{metricLabel}</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <div className="text-sm text-muted-foreground">Spanne absolut</div>
                <div className="font-semibold">{formatCurrency(delta.abs)}</div>
              </div>
              <div className="text-right">
                <div className="text-sm text-muted-foreground">Spanne relativ</div>
                <div className="font-semibold">{formatPercentage(delta.pct)}</div>
              </div>
            </div>
          </div>

          {/* Delta Bar Visualization */}
          <div className="relative">
            {/* Background bar */}
            <div className="h-9 bg-muted rounded-full relative overflow-hidden">
              {/* Gradient background */}
              <div className="absolute inset-0 bg-gradient-to-r from-accent via-warning to-destructive opacity-20"></div>
              
              {/* Min/Max labels */}
              <div className="absolute left-2 top-1/2 -translate-y-1/2 text-xs font-medium text-accent">
                Min: {formatCurrency(delta.min)}
              </div>
              <div className="absolute right-2 top-1/2 -translate-y-1/2 text-xs font-medium text-destructive">
                Max: {formatCurrency(delta.max)}
              </div>
            </div>

            {/* Proposal markers */}
            <div className="relative -mt-9 h-9">
              {proposalPositions.map((item, index) => (
                <div
                  key={item.proposal.id}
                  className="absolute group"
                  style={{ left: `${item.position}%`, transform: 'translateX(-50%)' }}
                >
                  {/* Marker */}
                  <div className={cn(
                    "w-3 h-9 rounded-full border-2 border-background cursor-pointer transition-all hover:scale-110",
                    index === 0 ? "bg-accent" : index === proposalPositions.length - 1 ? "bg-destructive" : "bg-primary"
                  )} />
                  
                  {/* Tooltip */}
                  <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                    <div className="bg-popover border rounded-lg shadow-lg p-2 whitespace-nowrap">
                      <div className="font-medium">{item.proposal.mask}</div>
                      <div className="text-sm text-muted-foreground">{formatCurrency(item.value)}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Legend */}
          <div className="flex items-center justify-center gap-4 text-xs">
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 rounded-full bg-accent"></div>
              <span>Günstigstes Angebot</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 rounded-full bg-destructive"></div>
              <span>Teuerstes Angebot</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}