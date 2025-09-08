import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { 
  ChevronDown, 
  ChevronRight, 
  TrendingDown, 
  TrendingUp, 
  Minus, 
  Eye, 
  MessageSquare, 
  Download,
  AlertTriangle,
  CheckCircle,
  Clock,
  DollarSign,
  BarChart3,
  Calculator,
  Target
} from 'lucide-react';
import { Proposal } from '@/lib/proposalCalculations';
import { proposalData } from '@/data/proposalFixtures';

interface PersuItStyleTableProps {
  proposals: Proposal[];
  phases: Array<{ id: string; name: string }>;
  rfpTitle?: string;
  matterType?: string;
}

export const PersuItStyleTable: React.FC<PersuItStyleTableProps> = ({
  proposals,
  phases,
  rfpTitle = "M6 - Strategic Acquisition",
  matterType = "M&A Transaction"
}) => {
  const [expandedPhases, setExpandedPhases] = useState<Set<string>>(new Set());
  const [showRateMatrix, setShowRateMatrix] = useState(false);
  const [showTermsGrid, setShowTermsGrid] = useState(false);

  const togglePhase = (phaseId: string) => {
    const newExpanded = new Set(expandedPhases);
    if (newExpanded.has(phaseId)) {
      newExpanded.delete(phaseId);
    } else {
      newExpanded.add(phaseId);
    }
    setExpandedPhases(newExpanded);
  };

  const formatCurrency = (amount: number | null | undefined) => {
    if (amount == null) return 'N/A';
    return new Intl.NumberFormat('de-DE', {
      style: 'currency',
      currency: 'EUR'
    }).format(amount);
  };

  const calculateItemValue = (item: any, proposal: Proposal) => {
    if (item.fee_model === 'Festpreis') {
      return item.item_price;
    } else if (item.fee_model === 'Aufwand' && item.hours_estimate) {
      // Use average rate from rate matrix
      const rates = Object.values(proposal.rate_matrix);
      if (rates.length > 0) {
        const avgRate = rates.reduce((sum, rate) => sum + rate, 0) / rates.length;
        return item.hours_estimate * avgRate;
      }
    }
    return null;
  };

  const getPriceVariance = (price: number, allPrices: number[]) => {
    const avgPrice = allPrices.reduce((sum, p) => sum + p, 0) / allPrices.length;
    const variance = ((price - avgPrice) / avgPrice) * 100;
    
    if (Math.abs(variance) < 10) return { icon: <Minus className="h-4 w-4 text-muted-foreground" />, color: 'text-muted-foreground' };
    if (variance > 0) return { icon: <TrendingUp className="h-4 w-4 text-destructive" />, color: 'text-destructive' };
    return { icon: <TrendingDown className="h-4 w-4 text-success" />, color: 'text-success' };
  };

  // Calculate financial summaries
  const totalPrices = proposals.map(p => p.total_price);
  const minPrice = Math.min(...totalPrices);
  const maxPrice = Math.max(...totalPrices);
  const avgPrice = totalPrices.reduce((sum, p) => sum + p, 0) / totalPrices.length;
  const savingsPotential = maxPrice - minPrice;

  // Get phase totals for each proposal
  const getPhaseTotal = (phaseId: string, proposal: Proposal) => {
    const phaseItems = proposal.items.filter(item => item.phase_id === phaseId);
    return phaseItems.reduce((sum, item) => {
      const value = calculateItemValue(item, proposal);
      return sum + (value || 0);
    }, 0);
  };

  // Identify negotiation opportunities
  const negotiationOpportunities = proposals.map(proposal => {
    const isHighPriced = proposal.total_price > avgPrice * 1.15;
    const hasIncompleteRates = Object.keys(proposal.rate_matrix).length < 4;
    const hasHighRates = Object.values(proposal.rate_matrix).some(rate => rate > 400);
    
    return {
      proposalId: proposal.id,
      isHighPriced,
      hasIncompleteRates,
      hasHighRates,
      opportunities: [
        ...(isHighPriced ? ['Preisverhandlung möglich'] : []),
        ...(hasIncompleteRates ? ['Fehlende Stundensätze nachfordern'] : []),
        ...(hasHighRates ? ['Überdurchschnittliche Sätze'] : [])
      ]
    };
  });

  return (
    <div className="space-y-6">
      {/* Master Header */}
      <Card className="shadow-card">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-2xl">{rfpTitle}</CardTitle>
              <p className="text-muted-foreground">{matterType} | {proposals.length} Angebote eingereicht</p>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={() => setShowRateMatrix(!showRateMatrix)}>
                <BarChart3 className="h-4 w-4 mr-2" />
                Stundensätze
              </Button>
              <Button variant="outline" size="sm" onClick={() => setShowTermsGrid(!showTermsGrid)}>
                <Calculator className="h-4 w-4 mr-2" />
                Konditionen
              </Button>
              <Button variant="outline" size="sm">
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div className="text-center">
              <div className="text-sm text-muted-foreground">Bestes Angebot</div>
              <div className="text-xl font-semibold text-success">{formatCurrency(minPrice)}</div>
            </div>
            <div className="text-center">
              <div className="text-sm text-muted-foreground">Durchschnitt</div>
              <div className="text-xl font-semibold">{formatCurrency(avgPrice)}</div>
            </div>
            <div className="text-center">
              <div className="text-sm text-muted-foreground">Höchstes Angebot</div>
              <div className="text-xl font-semibold text-destructive">{formatCurrency(maxPrice)}</div>
            </div>
            <div className="text-center">
              <div className="text-sm text-muted-foreground">Einsparpotenzial</div>
              <div className="text-xl font-semibold text-success">{formatCurrency(savingsPotential)}</div>
            </div>
            <div className="text-center">
              <div className="text-sm text-muted-foreground">Preisspanne</div>
              <div className="text-xl font-semibold">{((savingsPotential / avgPrice) * 100).toFixed(1)}%</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Work Package Comparison Matrix */}
      <Card className="shadow-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5" />
            Arbeitspaket-Vergleich
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-80">Arbeitspaket</TableHead>
                  {proposals.map((proposal) => (
                    <TableHead key={proposal.id} className="text-center min-w-40">
                      <div className="flex flex-col items-center gap-1">
                        <Badge variant="outline">{proposal.mask}</Badge>
                        <div className="text-xs text-muted-foreground font-normal">
                          {formatCurrency(proposal.total_price)}
                        </div>
                      </div>
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {phases.map((phase) => {
                  const phaseItems = proposalData.proposals[0]?.items.filter(item => item.phase_id === phase.id) || [];
                  const isExpanded = expandedPhases.has(phase.id);
                  
                  return (
                    <React.Fragment key={phase.id}>
                      {/* Phase Header Row */}
                      <TableRow className="bg-muted/50 hover:bg-muted/70">
                        <TableCell>
                          <Collapsible>
                            <CollapsibleTrigger 
                              className="flex items-center gap-2 w-full text-left font-semibold"
                              onClick={() => togglePhase(phase.id)}
                            >
                              {isExpanded ? (
                                <ChevronDown className="h-4 w-4" />
                              ) : (
                                <ChevronRight className="h-4 w-4" />
                              )}
                              {phase.name}
                            </CollapsibleTrigger>
                          </Collapsible>
                        </TableCell>
                        {proposals.map((proposal) => {
                          const phaseTotal = getPhaseTotal(phase.id, proposal);
                          const allPhaseTotals = proposals.map(p => getPhaseTotal(phase.id, p)).filter(t => t > 0);
                          const variance = allPhaseTotals.length > 1 ? getPriceVariance(phaseTotal, allPhaseTotals) : null;
                          
                          return (
                            <TableCell key={proposal.id} className="text-center">
                              <div className="flex items-center justify-center gap-2">
                                <span className="font-semibold">{formatCurrency(phaseTotal)}</span>
                                {variance && variance.icon}
                              </div>
                            </TableCell>
                          );
                        })}
                      </TableRow>
                      
                      {/* Work Package Detail Rows */}
                      <Collapsible open={isExpanded}>
                        <CollapsibleContent>
                          {phaseItems.map((workPackage) => (
                            <TableRow key={workPackage.code} className="hover:bg-muted/30">
                              <TableCell className="pl-8">
                                <div>
                                  <div className="font-medium">{workPackage.label}</div>
                                  <div className="text-xs text-muted-foreground">{workPackage.code}</div>
                                </div>
                              </TableCell>
                              {proposals.map((proposal) => {
                                const item = proposal.items.find(i => i.code === workPackage.code);
                                if (!item) {
                                  return (
                                    <TableCell key={proposal.id} className="text-center">
                                      <Badge variant="secondary" className="text-xs">Nicht enthalten</Badge>
                                    </TableCell>
                                  );
                                }
                                
                                const itemValue = calculateItemValue(item, proposal);
                                
                                return (
                                  <TableCell key={proposal.id} className="text-center">
                                    <div className="space-y-1">
                                      <div className="font-medium">
                                        {item.fee_model === 'Festpreis' 
                                          ? formatCurrency(item.item_price)
                                          : `${item.hours_estimate}h`
                                        }
                                      </div>
                                      <Badge 
                                        variant={item.fee_model === 'Festpreis' ? 'default' : 'outline'}
                                        className="text-xs"
                                      >
                                        {item.fee_model}
                                      </Badge>
                                      {item.fee_model === 'Aufwand' && itemValue && (
                                        <div className="text-xs text-muted-foreground">
                                          ≈ {formatCurrency(itemValue)}
                                        </div>
                                      )}
                                    </div>
                                  </TableCell>
                                );
                              })}
                            </TableRow>
                          ))}
                        </CollapsibleContent>
                      </Collapsible>
                    </React.Fragment>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Rate Matrix Comparison */}
      {showRateMatrix && (
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              Stundensatz-Vergleich
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Seniorität</TableHead>
                    {proposals.map((proposal) => (
                      <TableHead key={proposal.id} className="text-center">
                        {proposal.mask}
                      </TableHead>
                    ))}
                    <TableHead className="text-center">Durchschnitt</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {['Equity Partner', 'Partner', 'Associate 9', 'Associate 8', 'Associate 1'].map((role) => {
                    const roleRates = proposals.map(p => p.rate_matrix[role]).filter(r => r != null);
                    const avgRate = roleRates.length > 0 ? roleRates.reduce((sum, r) => sum + r, 0) / roleRates.length : null;
                    
                    return (
                      <TableRow key={role}>
                        <TableCell className="font-medium">{role}</TableCell>
                        {proposals.map((proposal) => {
                          const rate = proposal.rate_matrix[role];
                          const variance = rate && avgRate ? getPriceVariance(rate, roleRates) : null;
                          
                          return (
                            <TableCell key={proposal.id} className="text-center">
                              {rate ? (
                                <div className="flex items-center justify-center gap-2">
                                  <span>{formatCurrency(rate)}</span>
                                  {variance && variance.icon}
                                </div>
                              ) : (
                                <Badge variant="secondary" className="text-xs">N/A</Badge>
                              )}
                            </TableCell>
                          );
                        })}
                        <TableCell className="text-center font-medium">
                          {avgRate ? formatCurrency(avgRate) : 'N/A'}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Terms & Conditions Grid */}
      {showTermsGrid && (
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calculator className="h-5 w-5" />
              Konditionen-Vergleich
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Kondition</TableHead>
                    {proposals.map((proposal) => (
                      <TableHead key={proposal.id} className="text-center">
                        {proposal.mask}
                      </TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow>
                    <TableCell className="font-medium">Zahlungsbedingungen</TableCell>
                    {proposals.map((proposal) => (
                      <TableCell key={proposal.id} className="text-center">
                        {proposal.terms.payment_terms}
                      </TableCell>
                    ))}
                  </TableRow>
                  <TableRow>
                    <TableCell className="font-medium">Honorar-Cap</TableCell>
                    {proposals.map((proposal) => (
                      <TableCell key={proposal.id} className="text-center">
                        {proposal.terms.cap ? formatCurrency(proposal.terms.cap) : (
                          <Badge variant="outline" className="text-xs">Kein Cap</Badge>
                        )}
                      </TableCell>
                    ))}
                  </TableRow>
                  <TableRow>
                    <TableCell className="font-medium">Ausschlüsse</TableCell>
                    {proposals.map((proposal) => (
                      <TableCell key={proposal.id} className="text-center">
                        {proposal.terms.exclusions.length > 0 ? (
                          <div className="space-y-1">
                            {proposal.terms.exclusions.map((exclusion, idx) => (
                              <Badge key={idx} variant="outline" className="text-xs block">
                                {exclusion}
                              </Badge>
                            ))}
                          </div>
                        ) : (
                          <Badge variant="secondary" className="text-xs">Keine</Badge>
                        )}
                      </TableCell>
                    ))}
                  </TableRow>
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Negotiation Intelligence Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card className="shadow-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="h-5 w-5" />
                Finanz-Zusammenfassung
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center p-4 bg-muted/30 rounded-lg">
                  <div className="text-sm text-muted-foreground">Günstigster Anbieter</div>
                  <div className="text-lg font-semibold text-success">
                    {proposals.find(p => p.total_price === minPrice)?.mask}
                  </div>
                  <div className="text-sm">{formatCurrency(minPrice)}</div>
                </div>
                <div className="text-center p-4 bg-muted/30 rounded-lg">
                  <div className="text-sm text-muted-foreground">Beste Konditionen</div>
                  <div className="text-lg font-semibold">
                    {proposals.find(p => p.terms.cap)?.mask || 'N/A'}
                  </div>
                  <div className="text-sm">Mit Honorar-Cap</div>
                </div>
                <div className="text-center p-4 bg-muted/30 rounded-lg">
                  <div className="text-sm text-muted-foreground">Vollständigste Sätze</div>
                  <div className="text-lg font-semibold">
                    {proposals.reduce((best, p) => 
                      Object.keys(p.rate_matrix).length > Object.keys(best.rate_matrix).length ? p : best
                    ).mask}
                  </div>
                  <div className="text-sm">
                    {Math.max(...proposals.map(p => Object.keys(p.rate_matrix).length))} Sätze
                  </div>
                </div>
                <div className="text-center p-4 bg-muted/30 rounded-lg">
                  <div className="text-sm text-muted-foreground">Verhandlungshebel</div>
                  <div className="text-lg font-semibold text-warning">
                    {negotiationOpportunities.filter(n => n.opportunities.length > 0).length}
                  </div>
                  <div className="text-sm">Chancen identifiziert</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="shadow-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5" />
              Verhandlungschancen
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {negotiationOpportunities.map((opp) => {
                if (opp.opportunities.length === 0) return null;
                const proposal = proposals.find(p => p.id === opp.proposalId);
                if (!proposal) return null;
                
                return (
                  <div key={opp.proposalId} className="p-3 border rounded-lg">
                    <div className="font-medium mb-2">{proposal.mask}</div>
                    <div className="space-y-1">
                      {opp.opportunities.map((opportunity, idx) => (
                        <div key={idx} className="flex items-center gap-2 text-sm">
                          <div className="w-2 h-2 rounded-full bg-warning"></div>
                          {opportunity}
                        </div>
                      ))}
                    </div>
                    <div className="mt-3 flex gap-2">
                      <Button size="sm" variant="outline">
                        <MessageSquare className="h-4 w-4 mr-1" />
                        Verhandeln
                      </Button>
                      <Button size="sm" variant="outline">
                        <Eye className="h-4 w-4 mr-1" />
                        Details
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};