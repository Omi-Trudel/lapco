import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Brain, AlertTriangle, CheckCircle, Info } from 'lucide-react';
import { Proposal, ProposalMetrics } from '@/lib/proposalCalculations';

interface AIInsightBoxProps {
  proposal: Proposal;
  metrics: ProposalMetrics;
}

// Deterministic rule-based analysis for MVP
function analyzeProposal(proposal: Proposal, metrics: ProposalMetrics) {
  const insights: Array<{ type: 'info' | 'warning' | 'success'; text: string }> = [];
  let score = 75; // Base score

  // Check completeness
  if (metrics.completeness === 'complete') {
    insights.push({ type: 'success', text: 'Vollständiges Angebot mit allen erforderlichen Preisangaben' });
    score += 15;
  } else if (metrics.completeness === 'incomplete') {
    insights.push({ type: 'warning', text: 'Angebot unvollständig - einige Preisangaben fehlen' });
    score -= 10;
  } else {
    insights.push({ type: 'warning', text: 'Größere Lücken in der Preisstruktur erkannt' });
    score -= 20;
  }

  // Check for caps
  if (proposal.terms.cap) {
    insights.push({ type: 'info', text: `Kostendeckelung bei ${new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(proposal.terms.cap)}` });
    score += 10;
  }

  // Check exclusions
  if (proposal.terms.exclusions.length > 0) {
    insights.push({ type: 'warning', text: `${proposal.terms.exclusions.length} Leistungsausschlüsse beachten` });
    score -= 5 * proposal.terms.exclusions.length;
  }

  // Payment terms analysis
  if (proposal.terms.payment_terms.includes('30 days')) {
    insights.push({ type: 'success', text: 'Standard Zahlungsbedingungen (30 Tage)' });
  } else if (proposal.terms.payment_terms.includes('signing')) {
    insights.push({ type: 'warning', text: 'Vorauszahlung erforderlich bei Vertragsunterzeichnung' });
    score -= 5;
  }

  // Rate matrix analysis
  const hasRates = Object.keys(proposal.rate_matrix).length > 0;
  if (hasRates) {
    const rates = Object.values(proposal.rate_matrix);
    const avgRate = rates.reduce((sum, rate) => sum + rate, 0) / rates.length;
    
    if (avgRate > 350) {
      insights.push({ type: 'warning', text: 'Überdurchschnittliche Stundensätze erkannt' });
      score -= 10;
    } else if (avgRate < 250) {
      insights.push({ type: 'success', text: 'Wettbewerbsfähige Stundensätze' });
      score += 5;
    }
  }

  // Ensure score is within bounds
  score = Math.max(0, Math.min(100, score));

  return {
    insights: insights.slice(0, 3), // Max 3 insights
    score
  };
}

const getInsightIcon = (type: string) => {
  switch (type) {
    case 'success': return <CheckCircle className="h-3 w-3 text-accent" />;
    case 'warning': return <AlertTriangle className="h-3 w-3 text-warning" />;
    default: return <Info className="h-3 w-3 text-primary" />;
  }
};

export function AIInsightBox({ proposal, metrics }: AIInsightBoxProps) {
  const analysis = analyzeProposal(proposal, metrics);

  return (
    <Card className="bg-primary-soft/50 border-primary/20">
      <CardContent className="p-3">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <Brain className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium">KI-Analyse (Placeholder)</span>
          </div>
          <Badge variant="outline" className="text-xs">
            Score: {analysis.score}/100
          </Badge>
        </div>
        
        <div className="space-y-2">
          {analysis.insights.map((insight, index) => (
            <div key={index} className="flex items-start gap-2">
              {getInsightIcon(insight.type)}
              <span className="text-xs text-foreground flex-1">{insight.text}</span>
            </div>
          ))}
        </div>
        
        {analysis.insights.length === 0 && (
          <div className="text-xs text-muted-foreground italic">
            Keine besonderen Auffälligkeiten erkannt
          </div>
        )}
      </CardContent>
    </Card>
  );
}