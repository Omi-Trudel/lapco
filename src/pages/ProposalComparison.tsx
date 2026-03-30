import React, { useState, useMemo, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { Header } from '@/components/layout/Header';
import { Sidebar } from '@/components/layout/Sidebar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { ProposalColumn } from '@/components/proposals/ProposalColumn';

import { ExcelStyleComparisonTable } from '@/components/proposals/ExcelStyleComparisonTable';
import { MarketIntelligencePanel } from '@/components/proposals/MarketIntelligencePanel';
import { DeltaBar } from '@/components/proposals/DeltaBar';
import { Heatmap } from '@/components/proposals/Heatmap';
import { WhatIfPanel } from '@/components/proposals/WhatIfPanel';
import { ExportDialog } from '@/components/proposals/ExportDialog';
import { RFPSelector } from '@/components/proposals/RFPSelector';
import { useToast } from '@/hooks/use-toast';
import { EnhancedProposalService } from '@/services/enhancedProposalService';
import { BudgetAllocationMatcher } from '@/services/budgetAllocationMatcher';
import { supabase } from '@/integrations/supabase/client';
import type { EnhancedRFPComparison } from '@/types/proposal';
import { proposalData } from '@/data/proposalFixtures';
import { calculateMetrics } from '@/lib/proposalCalculations';
import { Download, Eye, EyeOff, Brain, Calculator, Filter, ArrowLeft, MessageSquare, Target, Award } from 'lucide-react';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { useTranslation } from 'react-i18next';

type MetricType = 'comparison_value' | 'total_price' | 'normalized_estimate' | 'blended_rate';

export default function ProposalComparison() {
  const { t } = useTranslation(['proposals', 'common']);
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const rfpId = searchParams.get('rfpId');
  
  const [selectedMetric, setSelectedMetric] = useState<MetricType>('total_price');
  const [showRates, setShowRates] = useState(false);
  const [showWhatIf, setShowWhatIf] = useState(false);
  const [showExport, setShowExport] = useState(false);
  const [shortlistedProposals, setShortlistedProposals] = useState<string[]>([]);
  const [selectedWinner, setSelectedWinner] = useState<any | null>(null);
  const [showAwardDialog, setShowAwardDialog] = useState(false);
  const [budgetWarning, setBudgetWarning] = useState<string | null>(null);
  const [budgetCheckPassed, setBudgetCheckPassed] = useState(false);
  
  const [proposalComparison, setProposalComparison] = useState<EnhancedRFPComparison | null>(null);
  const [marketBenchmarks, setMarketBenchmarks] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedProposal, setSelectedProposal] = useState<any | null>(null);

  useEffect(() => {
    if (rfpId) {
      loadProposalData();
    }
  }, [rfpId]);

  const loadProposalData = async () => {
    if (!rfpId) return;
    
    setLoading(true);
    try {
      const { data: comparison, error } = await EnhancedProposalService.getRFPComparisonData(rfpId);
      if (error) throw new Error(error);
      
      if (comparison) {
        // Calculate status breakdown
      }
      
      setProposalComparison(comparison);
    } catch (error: any) {
      console.error('Error loading proposal data:', error);
      toast({
        title: t('proposals:loadError'),
        description: t('proposals:proposalDataError'),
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

  const currentProposals = useMemo(() => {
    if (!proposalComparison) return [];
    
    return proposalComparison.anbieter_submissions.map((submission) => {
      const anbieter = proposalComparison.selected_anbieter.find(a => a.id === submission.anbieter_id);
      
      const items = [];
      let totalPrice = 0;
      const rateMatrix: Record<string, number> = {};
      
      for (const phase of proposalComparison.phases) {
        for (const workPackage of phase.work_packages) {
          const submissionData = submission.submission_data[workPackage.id];
          if (!submissionData || submissionData.status === 'not_provided') continue;
          
          let feeModel: 'Aufwand' | 'Festpreis' | 'Cap' = 'Aufwand';
          let itemPrice: number | null = null;
          let hoursEstimate: number | undefined = undefined;
          
          if (workPackage.pricing_type === 'festpreis' && submissionData.fixed_fee) {
            feeModel = 'Festpreis';
            itemPrice = submissionData.fixed_fee;
          } else if (submissionData.fixed_fee) {
            feeModel = 'Festpreis';
            itemPrice = submissionData.fixed_fee;
          } else if (submissionData.hourly_rates) {
            feeModel = 'Aufwand';
            hoursEstimate = submissionData.hours_estimate;
            const subData = submissionData as any;
            const indicative = subData.indicative_amount 
              || subData.indikative_gesamtsumme 
              || subData.estimated_total;
            if (indicative) {
              itemPrice = typeof indicative === 'number' ? indicative : parseFloat(String(indicative)) || null;
            }
            Object.assign(rateMatrix, submissionData.hourly_rates);
          }
          
          if (submissionData.cap_amount) {
            feeModel = 'Cap';
            itemPrice = typeof submissionData.cap_amount === 'number' 
              ? submissionData.cap_amount 
              : parseFloat(String(submissionData.cap_amount)) || null;
          }
          
          items.push({
            phase_id: phase.id,
            code: workPackage.id,
            label: workPackage.title,
            fee_model: feeModel,
            item_price: itemPrice,
            hours_estimate: hoursEstimate,
            comparison_relevant: true
          });
        }
      }
      
      return {
        id: submission.anbieter_id,
        firm: anbieter?.name || 'Unknown',
        submitted_at: submission.submitted_at || new Date().toISOString(),
        status: submission.overall_status === 'submitted' ? 'complete' : 'incomplete',
        mask: anbieter?.name || 'Unknown',
        currency: 'EUR',
        total_price: items.reduce((sum, item) => sum + (item.item_price || 0), 0),
        rate_matrix: rateMatrix,
        items: items,
        terms: {
          payment_terms: 'Net 30',
          cap: null,
          exclusions: []
        }
      };
    });
  }, [proposalComparison]);

  const statusStats = useMemo(() => {
    if (!proposalComparison) return null;
    
    const totalInvited = proposalComparison.selected_anbieter.length;
    const submittedCount = proposalComparison.anbieter_submissions.filter(s => s.overall_status === 'submitted').length;
    const draftCount = proposalComparison.anbieter_submissions.filter(s => s.overall_status === 'draft').length;
    const pendingCount = Math.max(0, totalInvited - proposalComparison.anbieter_submissions.length);
    const completionRate = totalInvited > 0 ? Math.round((submittedCount / totalInvited) * 100) : 0;
    
    return {
      totalInvited,
      submitted: submittedCount,
      draft: draftCount,
      pending: pendingCount,
      completionRate
    };
  }, [proposalComparison]);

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

  const handleViewProposal = (proposal: any) => {
    setSelectedProposal(proposal);
    toast({
      title: t('proposals:proposalActions.openProposal'),
      description: t('proposals:proposalActions.viewingDetails', { firm: proposal.firm })
    });
  };

  const handleNegotiate = (proposal: any) => {
    toast({
      title: t('proposals:proposalActions.startNegotiation'),
      description: t('proposals:proposalActions.negotiationStarting', { firm: proposal.firm })
    });
  };

  const handleAwardMandate = async (proposal: any) => {
    if (!proposalComparison?.mandate_id) {
      toast({
        title: t('proposals:award.error'),
        description: t('proposals:award.mandateIdNotFound'),
        variant: 'destructive'
      });
      return;
    }
    
    try {
      const { data: mandate } = await supabase
        .from('mandates')
        .select('organization_id, matter_type')
        .eq('id', proposalComparison.mandate_id)
        .single();

      if (mandate?.organization_id && mandate?.matter_type) {
        const budgetCheck = await BudgetAllocationMatcher.checkBudgetForMandate(
          mandate.organization_id,
          mandate.matter_type,
          proposal.totalPrice || 0
        );

        setBudgetWarning(budgetCheck.warning || null);
        setBudgetCheckPassed(budgetCheck.hasApprovedBudget);
      } else {
        setBudgetWarning(t('proposals:awardDialog.budgetWarning'));
        setBudgetCheckPassed(false);
      }
    } catch (error) {
      console.error('Budget check error:', error);
      setBudgetWarning(t('proposals:awardDialog.budgetWarning'));
      setBudgetCheckPassed(false);
    }
    
    setSelectedWinner(proposal);
    setShowAwardDialog(true);
  };

  const confirmAwardMandate = async () => {
    if (!selectedWinner || !proposalComparison?.rfp_id) return;
    
    try {
      const { error } = await EnhancedProposalService.acceptProposal(
        proposalComparison.rfp_id,
        selectedWinner.id
      );
      
      if (error) {
        throw new Error(error);
      }
      
      // Send instruction email to the winning firm
      try {
        const { error: emailError } = await supabase.functions.invoke('send-instruction-email', {
          body: {
            rfpId: proposalComparison.rfp_id,
            anbieterId: selectedWinner.id,
            mandateTitle: proposalComparison.mandate_title || '',
            baseUrl: window.location.origin,
          }
        });
        if (emailError) {
          console.error('Instruction email failed:', emailError);
        }
      } catch (emailErr) {
        console.error('Instruction email invocation error:', emailErr);
      }

      toast({
        title: t('proposals:award.mandateAwarded'),
        description: t('proposals:award.mandateAwardedDesc', { firm: selectedWinner.firm })
      });
      
      setShowAwardDialog(false);
      
      await queryClient.invalidateQueries({ queryKey: ['mandates'] });
      await queryClient.invalidateQueries({ queryKey: ['proposal-comparison'] });
      
      navigate('/mandates');
      
    } catch (error: any) {
      console.error('Error awarding mandate:', error);
      
      toast({
        title: t('proposals:award.awardError'),
        description: error.message || t('proposals:award.awardErrorDesc'),
        variant: 'destructive'
      });
    }
  };

  const handleBackToRFPs = () => {
    navigate('/rfps');
  };

  const metricLabels = {
    comparison_value: t('proposals:metrics.comparisonValue'),
    total_price: t('proposals:metrics.totalPrice'), 
    normalized_estimate: t('proposals:metrics.normalizedEstimate'),
    blended_rate: t('proposals:metrics.blendedRate')
  };

  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        
        <ScrollArea className="flex-1 w-full">
          <div className="p-6 space-y-6 min-w-max">
            <ScrollBar orientation="horizontal" />
            <RFPSelector selectedRFPId={rfpId} onRFPSelect={handleRFPSelect} />
            
            {rfpId && (
              <>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <Button variant="outline" onClick={handleBackToRFPs}>
                      <ArrowLeft className="h-4 w-4 mr-2" />
                      {t('proposals:backToRFPs')}
                    </Button>
                      <div>
                        <h1 className="text-2xl font-semibold text-foreground">{t('proposals:title')}</h1>
                        <p className="text-sm text-muted-foreground">
                          {proposalComparison ? 
                            `${proposalComparison.selected_anbieter.length} ${t('proposals:status.providers')} • ${proposalComparison.mandate_title}` :
                            t('proposals:loading')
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

                    <Button variant="outline" size="sm" onClick={() => setShowRates(!showRates)}>
                      {showRates ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      {showRates ? t('proposals:actions.hideRates') : t('proposals:actions.showRates')}
                    </Button>

                    <Button variant="outline" size="sm" onClick={() => setShowWhatIf(true)}>
                      <Calculator className="h-4 w-4" />
                      {t('proposals:actions.whatIf')}
                    </Button>

                    <Button variant="outline" size="sm">
                      <Brain className="h-4 w-4" />
                      {t('proposals:actions.aiAnalysis')}
                    </Button>

                    <Button variant="outline" size="sm" onClick={() => navigate(`/rfps?rfpId=${rfpId}`)} disabled={!rfpId}>
                      <Target className="h-4 w-4" />
                      {t('proposals:actions.rfpDetails')}
                    </Button>

                    <Button variant="outline" size="sm" onClick={() => setShowExport(true)}>
                      <Download className="h-4 w-4" />
                      {t('proposals:actions.export')}
                    </Button>

                    <Button
                      variant="default"
                      size="sm"
                      onClick={() => {
                        if (sortedProposals.length > 0) {
                          handleAwardMandate(sortedProposals[0]);
                        }
                      }}
                      disabled={!proposalComparison || sortedProposals.length === 0}
                    >
                      <Award className="h-4 w-4 mr-2" />
                      {t('proposals:actions.awardMandate')}
                    </Button>
                  </div>
                </div>

                {/* Status Summary */}
                {proposalComparison && statusStats && (
                  <Card className="shadow-card">
                    <CardContent className="pt-6">
                      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div className="text-center">
                          <div className="text-2xl font-bold text-primary">{statusStats.totalInvited}</div>
                          <div className="text-sm text-muted-foreground">{t('proposals:status.invited')}</div>
                        </div>
                        <div className="text-center">
                          <div className="text-2xl font-bold text-success">
                            {statusStats.submitted}
                          </div>
                          <div className="text-sm text-muted-foreground">{t('proposals:status.submitted')}</div>
                        </div>
                        <div className="text-center">
                          <div className="text-2xl font-bold text-warning">
                            {statusStats.draft + statusStats.pending}
                          </div>
                          <div className="text-sm text-muted-foreground">{t('proposals:status.inProgress')}</div>
                        </div>
                        <div className="text-center">
                          <div className="text-2xl font-bold">
                            {statusStats.completionRate}%
                          </div>
                          <div className="text-sm text-muted-foreground">{t('common:completionRate')}</div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}
                
                {loading && !proposalComparison && (
                  <Card className="shadow-card">
                    <CardContent className="pt-6">
                      <div className="flex items-center justify-center py-8">
                        <div className="animate-spin h-6 w-6 border-2 border-primary border-t-transparent rounded-full mr-3"></div>
                        <span className="text-muted-foreground">{t('common:loadingProposalData')}</span>
                      </div>
                    </CardContent>
                  </Card>
                )}
                
                {!loading && !proposalComparison && rfpId && (
                  <Card className="shadow-card border-destructive/20">
                    <CardContent className="pt-6">
                      <div className="text-center py-8">
                        <div className="text-lg font-medium text-destructive mb-2">{t('common:noDataAvailableLong')}</div>
                        <div className="text-sm text-muted-foreground mb-4">
                          {t('common:couldNotLoadData')}
                        </div>
                        <Button onClick={loadProposalData} variant="outline" size="sm">
                          {t('common:reloadData')}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                )}

                <DeltaBar 
                  proposals={sortedProposals}
                  metrics={metrics}
                  selectedMetric="total_price"
                  metricLabel={t('common:totalBidPrice')}
                />

                <div className="min-h-[600px]">
                  <Tabs defaultValue="comparison" className="h-full flex flex-col">
                     <TabsList className="grid w-full grid-cols-4">
                       <TabsTrigger value="comparison">{t('proposals:comparisonTable.workPackageComparison')}</TabsTrigger>
                       <TabsTrigger value="columns">{t('common:columnView')}</TabsTrigger>
                       <TabsTrigger value="intelligence">{t('common:marketIntelligence')}</TabsTrigger>
                       <TabsTrigger value="heatmap">Heatmap</TabsTrigger>
                     </TabsList>
                    
                    <TabsContent value="comparison" className="flex-1 mt-4">
                      <ExcelStyleComparisonTable
                        rfpId={rfpId}
                        rfpTitle={proposalComparison?.mandate_title || `RFP ${rfpId || 'M6'} - Strategic Acquisition`}
                        matterType={proposalComparison?.matter_type || "M&A Transaction"}
                      />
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
                          proposals={currentProposals as any}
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
          <ScrollBar orientation="horizontal" />
        </ScrollArea>
      </div>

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

      <AlertDialog open={showAwardDialog} onOpenChange={setShowAwardDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('proposals:awardDialog.title')}</AlertDialogTitle>
            <AlertDialogDescription>
              {t('proposals:awardDialog.description', { firm: selectedWinner?.firm })}
              {budgetWarning && (
                <>
                  <br /><br />
                  <div className={`p-3 rounded-md ${budgetCheckPassed ? 'bg-yellow-50 border border-yellow-200' : 'bg-red-50 border border-red-200'}`}>
                    <p className={`text-sm ${budgetCheckPassed ? 'text-yellow-800' : 'text-red-800'}`}>
                      <strong>{t('proposals:awardDialog.budgetWarning')}:</strong> {budgetWarning}
                    </p>
                  </div>
                </>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('proposals:awardDialog.cancel')}</AlertDialogCancel>
            <AlertDialogAction onClick={confirmAwardMandate}>
              {t('proposals:awardDialog.confirm')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
