import React, { useState, useMemo, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Header } from '@/components/layout/Header';
import { Sidebar } from '@/components/layout/Sidebar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ProposalColumn } from '@/components/proposals/ProposalColumn';
import { ProposalTableView } from '@/components/proposals/ProposalTableView';
import { ComparisonStyleTable } from '@/components/proposals/ComparisonStyleTable';
import { MarketIntelligencePanel } from '@/components/proposals/MarketIntelligencePanel';
import { DeltaBar } from '@/components/proposals/DeltaBar';
import { Heatmap } from '@/components/proposals/Heatmap';
import { WhatIfPanel } from '@/components/proposals/WhatIfPanel';
import { ExportDialog } from '@/components/proposals/ExportDialog';
import { RFPSelector } from '@/components/proposals/RFPSelector';
import { useToast } from '@/hooks/use-toast';
import { ProposalService, type ProposalData, type ProposalComparison, type MarketBenchmark } from '@/services/proposalService';
import { proposalData } from '@/data/proposalFixtures';
import { calculateMetrics } from '@/lib/proposalCalculations';
import { Download, Eye, EyeOff, Brain, Calculator, Filter, ArrowLeft, MessageSquare, Target } from 'lucide-react';

type MetricType = 'comparison_value' | 'total_price' | 'normalized_estimate' | 'blended_rate';

export default function ProposalComparison() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  // URL parameters
  const rfpId = searchParams.get('rfpId');
  
  // Component state
  const [selectedMetric, setSelectedMetric] = useState<MetricType>('comparison_value');
  const [showRates, setShowRates] = useState(false);
  const [showWhatIf, setShowWhatIf] = useState(false);
  const [showExport, setShowExport] = useState(false);
  const [shortlistedProposals, setShortlistedProposals] = useState<string[]>([]);
  
  // Real data state
  const [proposalComparison, setProposalComparison] = useState<ProposalComparison | null>(null);
  const [marketBenchmarks, setMarketBenchmarks] = useState<MarketBenchmark[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedProposal, setSelectedProposal] = useState<ProposalData | null>(null);

  // Load real proposal data
  useEffect(() => {
    if (rfpId) {
      loadProposalData();
    }
  }, [rfpId]);

  const loadProposalData = async () => {
    if (!rfpId) return;
    
    setLoading(true);
    try {
      const { data: comparison, error } = await ProposalService.getProposalsForRFP(rfpId);
      if (error) throw new Error(error);
      
      setProposalComparison(comparison);
      
      // Load market benchmarks
      if (comparison?.matter_type) {
        const { data: benchmarks } = await ProposalService.getMarketBenchmarks(comparison.matter_type);
        setMarketBenchmarks(benchmarks || []);
      }
    } catch (error: any) {
      console.error('Error loading proposal data:', error);
      toast({
        title: 'Fehler beim Laden',
        description: 'Angebotsdaten konnten nicht geladen werden.',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleRFPSelect = (selectedRfpId: string | null) => {
    if (selectedRfpId) {
      setSearchParams({ rfpId: selectedRfpId });
    } else {
      setSearchParams({});
      setProposalComparison(null);
    }
  };

  // Only use real data, no fixtures
  const currentProposals = proposalComparison ? 
    proposalComparison.proposals.map(p => ({
      id: p.id,
      firm: p.anbieter.name,
      submitted_at: p.submitted_at || p.created_at,
      status: p.status === 'submitted' ? 'complete' : 'incomplete',
      mask: p.anbieter.name,
      currency: 'EUR',
      total_price: p.pricing_data?.total_fixed_price || 0,
      rate_matrix: p.pricing_data?.hourly_rates?.reduce((acc: any, rate: number, idx: number) => {
        acc[`role_${idx}`] = rate;
        return acc;
      }, {}) || {},
      items: [], // TODO: Transform work package submissions to items
      terms: {
        payment_terms: 'Net 30',
        cap: p.pricing_data?.total_fixed_price || null,
        exclusions: []
      }
    })) : [];

  const metrics = useMemo(() => {
    return calculateMetrics(currentProposals, selectedMetric);
  }, [currentProposals, selectedMetric]);

  const sortedProposals = useMemo(() => {
    return [...currentProposals].sort((a, b) => {
      const aMetric = metrics.proposalMetrics[a.id]?.[selectedMetric];
      const bMetric = metrics.proposalMetrics[b.id]?.[selectedMetric];
      
      if (aMetric === null && bMetric === null) return 0;
      if (aMetric === null) return 1;
      if (bMetric === null) return -1;
      
      return aMetric - bMetric;
    });
  }, [currentProposals, metrics, selectedMetric]);

  const handleShortlist = (proposalId: string) => {
    setShortlistedProposals(prev => 
      prev.includes(proposalId) 
        ? prev.filter(id => id !== proposalId)
        : [...prev, proposalId]
    );
  };

  const handleViewProposal = (proposal: ProposalData) => {
    setSelectedProposal(proposal);
    // TODO: Open proposal detail modal
    toast({
      title: 'Angebot öffnen',
      description: `Detailansicht für ${proposal.anbieter.name} wird geöffnet.`
    });
  };

  const handleNegotiate = (proposal: ProposalData) => {
    toast({
      title: 'Verhandlung starten',
      description: `Verhandlung mit ${proposal.anbieter.name} wird eingeleitet.`
    });
  };

  const handleBackToRFPs = () => {
    navigate('/rfps');
  };

  const metricLabels = {
    comparison_value: 'Comparison Value',
    total_price: 'Total Price', 
    normalized_estimate: 'Normalized Estimate',
    blended_rate: 'Blended Rate'
  };

  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        
        <ScrollArea className="flex-1 w-full">
          <div className="p-6 space-y-6 min-w-max">
            {/* RFP Selector */}
            <RFPSelector selectedRFPId={rfpId} onRFPSelect={handleRFPSelect} />
            
            {rfpId && (
              <>
                {/* Page Title & Toolbar */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <Button variant="outline" onClick={handleBackToRFPs}>
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Zurück zu RFPs
                </Button>
                <div>
                  <h1 className="text-2xl font-semibold text-foreground">Angebotsvergleich</h1>
                  <p className="text-sm text-muted-foreground">
                    {proposalComparison ? 
                      `${proposalComparison.total_proposals} Angebote • ${proposalComparison.mandate_title}` :
                      'Laden...'
                    }
                  </p>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <Select value={selectedMetric} onValueChange={(value: MetricType) => setSelectedMetric(value)}>
                  <SelectTrigger className="w-48">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(metricLabels).map(([key, label]) => (
                      <SelectItem key={key} value={key}>{label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowRates(!showRates)}
                >
                  {showRates ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  {showRates ? 'Raten ausblenden' : 'Raten anzeigen'}
                </Button>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowWhatIf(true)}
                >
                  <Calculator className="h-4 w-4" />
                  What-If
                </Button>

                <Button
                  variant="outline"
                  size="sm"
                >
                  <Brain className="h-4 w-4" />
                  KI-Analyse
                </Button>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => navigate(`/rfps?rfpId=${rfpId}`)}
                  disabled={!rfpId}
                >
                  <Target className="h-4 w-4" />
                  RFP Details
                </Button>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowExport(true)}
                >
                  <Download className="h-4 w-4" />
                  Export
                </Button>
              </div>
            </div>

            {/* Status Summary */}
            {proposalComparison && (
              <Card className="shadow-card">
                <CardContent className="pt-6">
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-primary">{proposalComparison.total_proposals}</div>
                      <div className="text-sm text-muted-foreground">Eingeladen</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-success">{proposalComparison.submitted_proposals}</div>
                      <div className="text-sm text-muted-foreground">Eingereicht</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-warning">{proposalComparison.draft_proposals}</div>
                      <div className="text-sm text-muted-foreground">In Bearbeitung</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold">{proposalComparison.completion_rate}%</div>
                      <div className="text-sm text-muted-foreground">Vollständigkeitsrate</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Delta Summary */}
            <DeltaBar 
              proposals={sortedProposals}
              metrics={metrics}
              selectedMetric={selectedMetric}
              metricLabel={metricLabels[selectedMetric]}
            />

                {/* Main Content */}
                <div className="min-h-[600px]">
                  <Tabs defaultValue="comparison" className="h-full flex flex-col">
                     <TabsList className="grid w-full grid-cols-5">
                       <TabsTrigger value="comparison">Comparison</TabsTrigger>
                       <TabsTrigger value="table">Tabellenansicht</TabsTrigger>
                       <TabsTrigger value="columns">Spaltenansicht</TabsTrigger>
                       <TabsTrigger value="intelligence">Marktintelligenz</TabsTrigger>
                       <TabsTrigger value="heatmap">Heatmap</TabsTrigger>
                     </TabsList>
                    
                    <TabsContent value="comparison" className="flex-1 mt-4">
                      <ComparisonStyleTable
                        rfpId={rfpId}
                        rfpTitle={proposalComparison?.mandate_title || `RFP ${rfpId || 'M6'} - Strategic Acquisition`}
                        matterType={proposalComparison?.matter_type || "M&A Transaction"}
                      />
                    </TabsContent>
                    
                    <TabsContent value="table" className="flex-1 mt-4">
                      {proposalComparison && !loading ? (
                        <ProposalTableView
                          proposals={proposalComparison.proposals}
                          onViewProposal={handleViewProposal}
                          onNegotiate={handleNegotiate}
                        />
                      ) : loading ? (
                        <div className="flex items-center justify-center h-64">
                          <div className="text-center">
                            <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
                            <p className="text-muted-foreground">Lade Angebotsdaten...</p>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-center justify-center h-64">
                          <div className="text-center">
                            <p className="text-muted-foreground mb-4">Keine Angebotsdaten verfügbar</p>
                            <Button onClick={loadProposalData} disabled={!rfpId}>
                              Daten neu laden
                            </Button>
                          </div>
                        </div>
                      )}
                    </TabsContent>
                    
                    <TabsContent value="columns" className="flex-1 mt-4">
                      <ScrollArea className="h-[500px] w-full">
                        <div className="flex gap-4 min-w-max p-1">
                          {sortedProposals.map((proposal, index) => (
                            <ProposalColumn
                              key={proposal.id}
                              proposal={proposal}
                              phases={proposalData.phases}
                              rank={index + 1}
                              metrics={metrics.proposalMetrics[proposal.id]}
                              selectedMetric={selectedMetric}
                              metricLabel={metricLabels[selectedMetric]}
                              showRates={showRates}
                              isShortlisted={shortlistedProposals.includes(proposal.id)}
                              onShortlist={() => handleShortlist(proposal.id)}
                            />
                          ))}
                        </div>
                      </ScrollArea>
                    </TabsContent>
                    
                    <TabsContent value="intelligence" className="flex-1 mt-4">
                      {proposalComparison && (
                        <MarketIntelligencePanel
                          proposals={proposalComparison.proposals}
                          benchmarks={marketBenchmarks}
                          matterType={proposalComparison.matter_type}
                        />
                      )}
                    </TabsContent>
                    
                    <TabsContent value="heatmap" className="flex-1 mt-4">
                      <ScrollArea className="h-[500px] w-full">
                        <Heatmap 
                          proposals={sortedProposals}
                          phases={proposalData.phases}
                          selectedMetric={selectedMetric}
                        />
                      </ScrollArea>
                    </TabsContent>
                  </Tabs>
                </div>
              </>
            )}
          </div>
        </ScrollArea>
      </div>

      {/* Modals */}
      <WhatIfPanel 
        open={showWhatIf}
        onOpenChange={setShowWhatIf}
        proposals={proposalData.proposals}
        phases={proposalData.phases}
      />

      <ExportDialog
        open={showExport}
        onOpenChange={setShowExport}
        proposals={proposalData.proposals}
        phases={proposalData.phases}
        metrics={metrics}
      />
    </div>
  );
}