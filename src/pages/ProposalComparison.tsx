import React, { useState, useMemo } from 'react';
import { Header } from '@/components/layout/Header';
import { Sidebar } from '@/components/layout/Sidebar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ProposalColumn } from '@/components/proposals/ProposalColumn';
import { DeltaBar } from '@/components/proposals/DeltaBar';
import { Heatmap } from '@/components/proposals/Heatmap';
import { WhatIfPanel } from '@/components/proposals/WhatIfPanel';
import { ExportDialog } from '@/components/proposals/ExportDialog';
import { proposalData } from '@/data/proposalFixtures';
import { calculateMetrics } from '@/lib/proposalCalculations';
import { Download, Eye, EyeOff, Brain, Calculator, Filter } from 'lucide-react';

type MetricType = 'comparison_value' | 'total_price' | 'normalized_estimate' | 'blended_rate';

export default function ProposalComparison() {
  const [selectedMetric, setSelectedMetric] = useState<MetricType>('comparison_value');
  const [showRates, setShowRates] = useState(false);
  const [showWhatIf, setShowWhatIf] = useState(false);
  const [showExport, setShowExport] = useState(false);
  const [shortlistedProposals, setShortlistedProposals] = useState<string[]>([]);

  const metrics = useMemo(() => {
    return calculateMetrics(proposalData.proposals, selectedMetric);
  }, [selectedMetric]);

  const sortedProposals = useMemo(() => {
    return [...proposalData.proposals].sort((a, b) => {
      const aMetric = metrics.proposalMetrics[a.id]?.[selectedMetric];
      const bMetric = metrics.proposalMetrics[b.id]?.[selectedMetric];
      
      if (aMetric === null && bMetric === null) return 0;
      if (aMetric === null) return 1;
      if (bMetric === null) return -1;
      
      return aMetric - bMetric;
    });
  }, [proposalData.proposals, metrics, selectedMetric]);

  const handleShortlist = (proposalId: string) => {
    setShortlistedProposals(prev => 
      prev.includes(proposalId) 
        ? prev.filter(id => id !== proposalId)
        : [...prev, proposalId]
    );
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
            {/* Page Title & Toolbar */}
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-semibold text-foreground">Angebotsvergleich</h1>
                <p className="text-sm text-muted-foreground">
                  {proposalData.proposals.length} Angebote • M&A-Mandat
                </p>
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
                  onClick={() => setShowExport(true)}
                >
                  <Download className="h-4 w-4" />
                  Export
                </Button>
              </div>
            </div>

            {/* Delta Summary */}
            <DeltaBar 
              proposals={sortedProposals}
              metrics={metrics}
              selectedMetric={selectedMetric}
              metricLabel={metricLabels[selectedMetric]}
            />

            {/* Main Content */}
            <div className="min-h-[600px]">
              <Tabs defaultValue="columns" className="h-full flex flex-col">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="columns">Spaltenansicht</TabsTrigger>
                  <TabsTrigger value="heatmap">Heatmap</TabsTrigger>
                </TabsList>
                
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