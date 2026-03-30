import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { RateMatrixPopover } from './RateMatrixPopover';
import { AIInsightBox } from './AIInsightBox';
import { Proposal, ProposalMetrics } from '@/lib/proposalCalculations';
import { Star, ChevronDown, ChevronRight, AlertCircle, CheckCircle2, Clock } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ProposalColumnProps {
  proposal: Proposal;
  phases: Array<{ id: string; name: string }>;
  rank: number;
  metrics: ProposalMetrics;
  selectedMetric: string;
  metricLabel: string;
  showRates: boolean;
  isShortlisted: boolean;
  onShortlist: () => void;
}

const getRankBadgeColor = (rank: number) => {
  switch (rank) {
    case 1: return 'bg-yellow-500 text-white'; // Gold
    case 2: return 'bg-gray-400 text-white'; // Silver  
    case 3: return 'bg-amber-600 text-white'; // Bronze
    default: return 'bg-muted text-muted-foreground';
  }
};

const getCompletenessIcon = (completeness: string) => {
  switch (completeness) {
    case 'complete': return <CheckCircle2 className="h-4 w-4 text-accent" />;
    case 'incomplete': return <Clock className="h-4 w-4 text-warning" />;
    case 'missing': return <AlertCircle className="h-4 w-4 text-destructive" />;
  }
};

const formatCurrency = (amount: number | null) => {
  if (amount === null) return 'N/A';
  return new Intl.NumberFormat('de-DE', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount);
};

export function ProposalColumn({
  proposal,
  phases,
  rank,
  metrics,
  selectedMetric,
  metricLabel,
  showRates,
  isShortlisted,
  onShortlist
}: ProposalColumnProps) {
  const { t } = useTranslation(['proposals']);
  const [expandedPhases, setExpandedPhases] = useState<string[]>([]);

  const togglePhase = (phaseId: string) => {
    setExpandedPhases(prev =>
      prev.includes(phaseId)
        ? prev.filter(id => id !== phaseId)
        : [...prev, phaseId]
    );
  };

  const selectedMetricValue = metrics[selectedMetric as keyof Omit<ProposalMetrics, 'completeness'>] as number | null;

  return (
    <div className="w-80 flex-shrink-0">
      <Card className="h-full">
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Badge className={cn("w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold", getRankBadgeColor(rank))}>
                {rank}
              </Badge>
              <div>
                <CardTitle className="text-lg">{proposal.mask}</CardTitle>
                <p className="text-sm text-muted-foreground">
                  {new Date(proposal.submitted_at).toLocaleDateString('de-DE')}
                </p>
              </div>
            </div>
            <Button
              variant={isShortlisted ? "default" : "outline"}
              size="sm"
              onClick={onShortlist}
            >
              <Star className={cn("h-4 w-4", isShortlisted && "fill-current")} />
            </Button>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Summary Card */}
          <Card className="bg-muted/50">
            <CardContent className="p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">{metricLabel}</span>
                {getCompletenessIcon(metrics.completeness)}
              </div>
              <div className="text-2xl font-bold">
                {formatCurrency(selectedMetricValue)}
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                 <div>
                   <span className="text-muted-foreground">Total Price:</span>
                   <br />
                   <span className="font-medium">
                     {formatCurrency(proposal.total_price)}
                   </span>
                 </div>
                <div>
                  <span className="text-muted-foreground">Comparison:</span>
                  <br />
                  <span className="font-medium">{formatCurrency(metrics.comparison_value)}</span>
                </div>
              </div>
              {metrics.blended_rate && (
                <div className="pt-2 border-t">
                  <span className="text-xs text-muted-foreground">Blended Rate:</span>
                  <br />
                  <span className="text-sm font-medium">{formatCurrency(metrics.blended_rate)}/h</span>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Phase Details */}
          <div className="space-y-2">
            {phases.map(phase => {
              const phaseItems = proposal.items.filter(item => item.phase_id === phase.id);
              if (phaseItems.length === 0) return null;

              const isExpanded = expandedPhases.includes(phase.id);

              return (
                <Collapsible key={phase.id} open={isExpanded} onOpenChange={() => togglePhase(phase.id)}>
                  <CollapsibleTrigger asChild>
                    <Button
                      variant="ghost"
                      className="w-full justify-between h-auto p-3 text-left"
                    >
                      <span className="font-medium">{phase.name}</span>
                      {isExpanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                    </Button>
                  </CollapsibleTrigger>
                  <CollapsibleContent className="space-y-2 pl-4">
                    {phaseItems.map(item => (
                      <div key={item.code} className="flex justify-between items-center py-2 border-b border-border/50 last:border-0">
                        <div className="flex-1">
                          <div className="text-sm font-medium">{item.label}</div>
                          <div className="flex items-center gap-2">
                            <Badge variant="outline" className="text-xs">
                              {item.fee_model}
                            </Badge>
                            {item.comparison_relevant && (
                              <Badge variant="secondary" className="text-xs">Relevant</Badge>
                            )}
                          </div>
                        </div>
                        <div className="text-right">
                          {item.item_price ? (
                            <div className="font-medium">{formatCurrency(item.item_price)}</div>
                          ) : item.fee_model === 'Aufwand' && item.hours_estimate ? (
                            <div className="space-y-1">
                              <div className="text-sm text-muted-foreground">{item.hours_estimate}h</div>
                              {showRates && Object.keys(proposal.rate_matrix).length > 0 && (
                                <RateMatrixPopover rateMatrix={proposal.rate_matrix} />
                              )}
                            </div>
                          ) : (
                            <div className="text-sm text-muted-foreground">N/A</div>
                          )}
                        </div>
                      </div>
                    ))}
                  </CollapsibleContent>
                </Collapsible>
              );
            })}
          </div>

          {/* Terms Panel */}
          <Card className="bg-muted/30">
            <CardContent className="p-3">
              <div className="text-sm font-medium mb-2">{t('proposals:comparisonTable.conditions')}</div>
              <div className="space-y-1 text-xs">
                <div>
                  <span className="text-muted-foreground">{t('proposals:comparisonTable.payment')}:</span> {proposal.terms.payment_terms}
                </div>
                {proposal.terms.cap && (
                  <div>
                    <span className="text-muted-foreground">Cap:</span> {formatCurrency(proposal.terms.cap)}
                  </div>
                )}
                {proposal.terms.exclusions.length > 0 && (
                  <div>
                    <span className="text-muted-foreground">{t('proposals:comparisonTable.exclusions')}:</span>
                    <ul className="list-disc list-inside mt-1">
                      {proposal.terms.exclusions.map((exclusion, index) => (
                        <li key={index} className="text-muted-foreground">{exclusion}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* AI Insight Box */}
          <AIInsightBox proposal={proposal} metrics={metrics} />

          {/* Actions */}
          <div className="space-y-2">
            <Button variant="outline" className="w-full" size="sm">
              Nachfrage stellen
            </Button>
            <Button variant="outline" className="w-full" size="sm">
              Reverse Auction starten
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}