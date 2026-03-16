import React from 'react';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  TrendingUp, 
  TrendingDown, 
  AlertTriangle, 
  Award, 
  Target,
  BarChart3,
  Lightbulb
} from 'lucide-react';
import type { ProposalData, MarketBenchmark } from '@/services/proposalService';

interface MarketIntelligencePanelProps {
  proposals: ProposalData[];
  benchmarks: MarketBenchmark[];
  matterType: string;
}

export const MarketIntelligencePanel: React.FC<MarketIntelligencePanelProps> = ({
  proposals,
  benchmarks,
  matterType
}) => {
  const { t } = useTranslation(['proposals']);
  // Calculate market insights
  const submittedProposals = proposals.filter(p => p.status === 'submitted');
  const prices = submittedProposals
    .map(p => p.pricing_data?.total_fixed_price)
    .filter(price => price != null)
    .sort((a, b) => a - b);

  const avgPrice = prices.length > 0 ? prices.reduce((sum, price) => sum + price, 0) / prices.length : 0;
  const minPrice = prices[0] || 0;
  const maxPrice = prices[prices.length - 1] || 0;
  const priceSpread = maxPrice - minPrice;
  const savingsPotential = maxPrice > 0 ? ((maxPrice - minPrice) / maxPrice) * 100 : 0;

  // Identify outliers (proposals beyond 1 standard deviation)
  const stdDev = prices.length > 1 ? Math.sqrt(
    prices.reduce((sum, price) => sum + Math.pow(price - avgPrice, 2), 0) / prices.length
  ) : 0;
  
  const outliers = submittedProposals.filter(proposal => {
    const price = proposal.pricing_data?.total_fixed_price;
    return price != null && Math.abs(price - avgPrice) > stdDev;
  });

  // Find best value proposals (low price + high completion)
  const bestValueProposals = submittedProposals
    .filter(p => p.pricing_data?.total_fixed_price != null)
    .sort((a, b) => {
      const aScore = (1 - (a.pricing_data.total_fixed_price - minPrice) / priceSpread) * 0.7 + 
                     (a.progress_percentage / 100) * 0.3;
      const bScore = (1 - (b.pricing_data.total_fixed_price - minPrice) / priceSpread) * 0.7 + 
                     (b.progress_percentage / 100) * 0.3;
      return bScore - aScore;
    })
    .slice(0, 3);

  // Negotiation opportunities
  const negotiationOpportunities = submittedProposals.filter(proposal => {
    const price = proposal.pricing_data?.total_fixed_price;
    return price != null && price > avgPrice * 1.1; // 10% above average
  });

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('de-DE', {
      style: 'currency',
      currency: 'EUR'
    }).format(amount);
  };

  const formatPercentage = (value: number) => {
    return `${value.toFixed(1)}%`;
  };

  return (
    <div className="space-y-6">
      {/* Market Overview */}
      <Card className="shadow-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            {t('proposals:marketIntelligence.title')} - {matterType}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-muted/50 rounded-lg">
              <div className="text-sm text-muted-foreground mb-1">{t('proposals:marketIntelligence.averagePrice')}</div>
              <div className="text-xl font-semibold">{formatCurrency(avgPrice)}</div>
            </div>
            <div className="text-center p-4 bg-muted/50 rounded-lg">
              <div className="text-sm text-muted-foreground mb-1">{t('proposals:marketIntelligence.priceRange')}</div>
              <div className="text-xl font-semibold">{formatCurrency(priceSpread)}</div>
            </div>
            <div className="text-center p-4 bg-success/10 rounded-lg">
              <div className="text-sm text-muted-foreground mb-1">{t('proposals:marketIntelligence.savingsPotential')}</div>
              <div className="text-xl font-semibold text-success">
                {formatPercentage(savingsPotential)}
              </div>
            </div>
            <div className="text-center p-4 bg-muted/50 rounded-lg">
              <div className="text-sm text-muted-foreground mb-1">{t('proposals:marketIntelligence.proposalsReceived')}</div>
              <div className="text-xl font-semibold">
                {submittedProposals.length}/{proposals.length}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Best Value Recommendations */}
      <Card className="shadow-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Award className="h-5 w-5 text-primary" />
            {t('proposals:marketIntelligence.bestValue')}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {bestValueProposals.map((proposal, index) => (
              <div key={proposal.id} className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                <div className="flex items-center gap-3">
                  <Badge variant={index === 0 ? "default" : "outline"}>
                    #{index + 1}
                  </Badge>
                  <div>
                    <div className="font-medium">{proposal.anbieter.name}</div>
                    <div className="text-sm text-muted-foreground">
                      {formatCurrency(proposal.pricing_data?.total_fixed_price || 0)}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-medium">
                    {proposal.progress_percentage}% {t('proposals:marketIntelligence.complete')}
                  </div>
                  <Progress value={proposal.progress_percentage} className="w-20 h-2 mt-1" />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Market Outliers */}
      {outliers.length > 0 && (
        <Card className="shadow-card">
          <CardHeader>
          <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-warning" />
              {t('proposals:marketIntelligence.marketOutliers')}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {outliers.map((proposal) => {
                const price = proposal.pricing_data?.total_fixed_price || 0;
                const variance = ((price - avgPrice) / avgPrice) * 100;
                const isHighOutlier = variance > 0;
                
                return (
                  <div key={proposal.id} className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                    <div className="flex items-center gap-3">
                      {isHighOutlier ? (
                        <TrendingUp className="h-4 w-4 text-destructive" />
                      ) : (
                        <TrendingDown className="h-4 w-4 text-success" />
                      )}
                      <div>
                        <div className="font-medium">{proposal.anbieter.name}</div>
                        <div className="text-sm text-muted-foreground">
                          {formatCurrency(price)}
                        </div>
                      </div>
                    </div>
                    <Badge variant={isHighOutlier ? "destructive" : "default"}>
                      {isHighOutlier ? '+' : ''}{formatPercentage(variance)}
                    </Badge>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Negotiation Opportunities */}
      {negotiationOpportunities.length > 0 && (
        <Card className="shadow-card">
          <CardHeader>
          <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5 text-primary" />
              {t('proposals:marketIntelligence.negotiationOpportunities')}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {negotiationOpportunities.map((proposal) => {
                const price = proposal.pricing_data?.total_fixed_price || 0;
                const potentialSavings = price - minPrice;
                
                return (
                  <div key={proposal.id} className="flex items-center justify-between p-3 bg-warning/10 rounded-lg">
                    <div>
                      <div className="font-medium">{proposal.anbieter.name}</div>
                      <div className="text-sm text-muted-foreground">
                        {t('proposals:marketIntelligence.potentialSavings')}: {formatCurrency(potentialSavings)}
                      </div>
                    </div>
                    <Badge variant="outline" className="bg-warning/20">
                      {t('proposals:marketIntelligence.negotiationRecommended')}
                    </Badge>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Key Insights */}
      <Card className="shadow-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lightbulb className="h-5 w-5 text-primary" />
            {t('proposals:marketIntelligence.keyInsights')}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 text-sm">
            <div className="flex items-start gap-2">
              <div className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0"></div>
              <span>
                <strong>{submittedProposals.length}</strong> {t('proposals:marketIntelligence.providersSubmitted', { total: proposals.length })}
              </span>
            </div>
            {savingsPotential > 20 && (
              <div className="flex items-start gap-2">
                <div className="w-2 h-2 bg-success rounded-full mt-2 flex-shrink-0"></div>
                <span>
                  Hohe Preisspanne von <strong>{formatPercentage(savingsPotential)}</strong> deutet auf signifikante Verhandlungschancen hin.
                </span>
              </div>
            )}
            {outliers.length > 0 && (
              <div className="flex items-start gap-2">
                <div className="w-2 h-2 bg-warning rounded-full mt-2 flex-shrink-0"></div>
                <span>
                  <strong>{outliers.length}</strong> Angebot(e) weichen deutlich vom Marktdurchschnitt ab.
                </span>
              </div>
            )}
            {negotiationOpportunities.length > 0 && (
              <div className="flex items-start gap-2">
                <div className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0"></div>
                <span>
                  <strong>{negotiationOpportunities.length}</strong> Anbieter könnten für Verhandlungen geeignet sein.
                </span>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};