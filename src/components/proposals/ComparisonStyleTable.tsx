import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { 
  ChevronDown, 
  ChevronRight, 
  Download,
  AlertTriangle,
  CheckCircle,
  Clock,
  
  BarChart3,
  Calculator,
  Target,
  HelpCircle,
  Euro,
  Users,
  X
} from 'lucide-react';
import { EnhancedProposalService } from '@/services/enhancedProposalService';
import type { EnhancedRFPComparison } from '@/types/proposal';
import { useToast } from '@/hooks/use-toast';
import { getMatterTypeDisplayName } from '@/utils/matterTypeMapper';

interface ComparisonStyleTableProps {
  rfpId: string | null;
  rfpTitle?: string;
  matterType?: string;
}

export const ComparisonStyleTable: React.FC<ComparisonStyleTableProps> = ({
  rfpId,
  rfpTitle = "RFP Comparison",
  matterType = "Legal Matter"
}) => {
  const { t } = useTranslation(['proposals', 'common']);
  const { toast } = useToast();
  const [comparisonData, setComparisonData] = useState<EnhancedRFPComparison | null>(null);
  const [loading, setLoading] = useState(true);
  const [expandedPhases, setExpandedPhases] = useState<Set<string>>(new Set());
  const [expandedWorkPackages, setExpandedWorkPackages] = useState<Set<string>>(new Set());
  const [showRateMatrix, setShowRateMatrix] = useState(false);
  const [showTermsGrid, setShowTermsGrid] = useState(false);

  useEffect(() => {
    loadComparisonData();
  }, [rfpId]);

  const loadComparisonData = async () => {
    setLoading(true);
    try {
      const { data, error } = await EnhancedProposalService.getRFPComparisonData(rfpId);
      if (error) throw new Error(error);
      setComparisonData(data);
    } catch (error: any) {
      console.error('Error loading comparison data:', error);
      toast({
        title: t('proposals:comparisonTable.loadError'),
        description: t('proposals:comparisonTable.loadErrorDesc'),
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  const togglePhase = (phaseId: string) => {
    const newExpanded = new Set(expandedPhases);
    if (newExpanded.has(phaseId)) {
      newExpanded.delete(phaseId);
    } else {
      newExpanded.add(phaseId);
    }
    setExpandedPhases(newExpanded);
  };

  const toggleWorkPackage = (workPackageId: string) => {
    const newExpanded = new Set(expandedWorkPackages);
    if (newExpanded.has(workPackageId)) {
      newExpanded.delete(workPackageId);
    } else {
      newExpanded.add(workPackageId);
    }
    setExpandedWorkPackages(newExpanded);
  };

  const formatCurrency = (amount: number | null | undefined) => {
    if (amount == null) return t('proposals:comparisonTable.notProvided');
    return new Intl.NumberFormat('de-DE', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const getStatusBadge = (status: 'submitted' | 'draft' | 'not_provided') => {
    switch (status) {
      case 'submitted':
        return <Badge variant="default" className="text-xs bg-green-100 text-green-800 border-green-200"><CheckCircle className="h-3 w-3 mr-1" />{t('proposals:comparisonTable.submitted')}</Badge>;
      case 'draft':
        return <Badge variant="outline" className="text-xs bg-yellow-100 text-yellow-800 border-yellow-200"><Clock className="h-3 w-3 mr-1" />{t('proposals:comparisonTable.draft')}</Badge>;
      case 'not_provided':
        return <Badge variant="secondary" className="text-xs bg-gray-100 text-gray-600 border-gray-200"><AlertTriangle className="h-3 w-3 mr-1" />{t('proposals:status.notProvided')}</Badge>;
      default:
        return <Badge variant="secondary" className="text-xs bg-gray-100 text-gray-600 border-gray-200"><AlertTriangle className="h-3 w-3 mr-1" />n/a</Badge>;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-muted-foreground">{t('proposals:comparisonTable.loadingComparison')}</p>
        </div>
      </div>
    );
  }

  if (!comparisonData) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <AlertTriangle className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground mb-4">{t('proposals:comparisonTable.noComparisonData')}</p>
          <p className="text-sm text-muted-foreground">
            {!rfpId ? t('proposals:comparisonTable.selectRfp') : t('proposals:comparisonTable.errorLoadingRfp')}
          </p>
        </div>
      </div>
    );
  }

  const { selected_anbieter, anbieter_submissions, phases } = comparisonData;

  return (
    <div className="space-y-6">
      {/* Master Header */}
      <Card className="shadow-card">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-2xl">{comparisonData.mandate_title}</CardTitle>
              <p className="text-muted-foreground">{getMatterTypeDisplayName(comparisonData.matter_type)} | {selected_anbieter.length} {t('proposals:comparisonTable.providersSelected')}</p>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={() => setShowRateMatrix(!showRateMatrix)}>
                <BarChart3 className="h-4 w-4 mr-2" />
                {t('proposals:comparisonTable.hourlyRates')}
              </Button>
              <Button variant="outline" size="sm" onClick={() => setShowTermsGrid(!showTermsGrid)}>
                <Calculator className="h-4 w-4 mr-2" />
                {t('proposals:comparisonTable.conditions')}
              </Button>
              <Button variant="outline" size="sm">
                <Download className="h-4 w-4 mr-2" />
                {t('proposals:actions.export')}
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-sm text-muted-foreground">{t('proposals:comparisonTable.providersSelected')}</div>
              <div className="text-xl font-semibold text-primary">{selected_anbieter.length}</div>
            </div>
            <div className="text-center">
              <div className="text-sm text-muted-foreground">{t('proposals:comparisonTable.submitted')}</div>
              <div className="text-xl font-semibold text-success">
                {anbieter_submissions.filter(s => s.overall_status === 'submitted').length}
              </div>
            </div>
            <div className="text-center">
              <div className="text-sm text-muted-foreground">{t('proposals:comparisonTable.inProgress')}</div>
              <div className="text-xl font-semibold text-warning">
                {anbieter_submissions.filter(s => s.overall_status === 'draft').length}
              </div>
            </div>
            <div className="text-center">
              <div className="text-sm text-muted-foreground">{t('proposals:comparisonTable.phases')}</div>
              <div className="text-xl font-semibold">{phases.length}</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Work Package Comparison Matrix */}
      <Card className="shadow-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5" />
            {t('proposals:comparisonTable.workPackageComparison')}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table className="table-fixed">
              <colgroup>
                <col className="w-[30%]" />
                {selected_anbieter.map((anbieter) => (
                  <col key={anbieter.id} className="w-[35%]" />
                ))}
              </colgroup>
              <TableHeader>
                <TableRow>
                  <TableHead className="text-left">{t('proposals:comparisonTable.phaseWorkPackage')}</TableHead>
                  {selected_anbieter.map((anbieter) => {
                    const submission = anbieter_submissions.find(s => s.anbieter_id === anbieter.id);
                    return (
                      <TableHead key={anbieter.id} className="text-center">
                        <div className="flex flex-col items-center gap-1">
                          <div className="font-semibold whitespace-nowrap">{anbieter.name}</div>
                          {submission && getStatusBadge(submission.overall_status)}
                        </div>
                      </TableHead>
                    );
                  })}
                </TableRow>
              </TableHeader>
              <TableBody>
                {phases.map((phase) => {
                  const isPhaseExpanded = expandedPhases.has(phase.id);
                  
                  return (
                    <React.Fragment key={phase.id}>
                      {/* Phase Header Row */}
                      <TableRow className="bg-muted/50 hover:bg-muted/70">
                        <TableCell>
                          <Collapsible>
                            <CollapsibleTrigger 
                              className="flex items-center gap-2 w-full text-left font-semibold text-base"
                              onClick={() => togglePhase(phase.id)}
                            >
                              {isPhaseExpanded ? (
                                <ChevronDown className="h-5 w-5" />
                              ) : (
                                <ChevronRight className="h-5 w-5" />
                              )}
                              {phase.name}
                              <Badge variant="outline" className="ml-2 text-xs">
                                {phase.work_packages.length} {t('proposals:comparisonTable.workPackages')}
                              </Badge>
                            </CollapsibleTrigger>
                          </Collapsible>
                        </TableCell>
                        {selected_anbieter.map((anbieter) => (
                          <TableCell key={anbieter.id} className="text-center">
                            <div className="font-medium text-muted-foreground whitespace-nowrap">
                              Phase {phase.position}
                            </div>
                          </TableCell>
                        ))}
                      </TableRow>
                      
                      {/* Work Package Rows */}
                      {isPhaseExpanded && phase.work_packages.map((workPackage) => {
                            const isWpExpanded = expandedWorkPackages.has(workPackage.id);
                            
                            return (
                              <React.Fragment key={workPackage.id}>
                                {/* Work Package Header */}
                                <TableRow className="hover:bg-muted/30 border-l-4 border-l-primary/20">
                                  <TableCell className="pl-8">
                                    <Collapsible>
                                      <CollapsibleTrigger 
                                        className="flex items-center gap-2 w-full text-left"
                                        onClick={() => toggleWorkPackage(workPackage.id)}
                                      >
                                        {isWpExpanded ? (
                                          <ChevronDown className="h-4 w-4" />
                                        ) : (
                                          <ChevronRight className="h-4 w-4" />
                                        )}
                                        <div>
                                          <div className="font-medium">{workPackage.title}</div>
                                          {workPackage.description && (
                                            <div className="text-xs text-muted-foreground mt-1">{workPackage.description}</div>
                                          )}
                                          <div className="text-xs text-muted-foreground flex items-center gap-2 mt-1">
                                            <Badge variant="outline" className="text-xs">
                                              {workPackage.pricing_type === 'festpreis' ? t('proposals:comparisonTable.fixedPrice') : t('proposals:comparisonTable.timeAndMaterial')}
                                            </Badge>
                                            {workPackage.questions.length > 0 && (
                                              <Badge variant="outline" className="text-xs">
                                                <HelpCircle className="h-3 w-3 mr-1" />
                                                {workPackage.questions.length} {t('proposals:comparisonTable.questions')}
                                              </Badge>
                                            )}
                                          </div>
                                        </div>
                                      </CollapsibleTrigger>
                                    </Collapsible>
                                  </TableCell>
                                    {selected_anbieter.map((anbieter) => {
                                      const submission = anbieter_submissions.find(s => s.anbieter_id === anbieter.id);
                                      const wpData = submission?.submission_data[workPackage.id];
                                      
                                      return (
                                        <TableCell key={anbieter.id} className="text-center align-top">
                                          <div className="flex flex-col items-center gap-2 min-h-[60px] justify-center">
                                            {wpData ? (
                                              <>
                                                {workPackage.pricing_type === 'festpreis' && wpData.fixed_fee && (
                                                  <div className="font-semibold text-success flex items-center whitespace-nowrap">
                                                    <Euro className="h-4 w-4 mr-1" />
                                                    {formatCurrency(wpData.fixed_fee)}
                                                  </div>
                                                )}
                                                {workPackage.pricing_type === 'aufwand' && wpData.hours_estimate && (
                                                  <div className="font-semibold text-primary flex items-center whitespace-nowrap">
                                                    <Clock className="h-4 w-4 mr-1" />
                                                    {wpData.hours_estimate} {t('proposals:comparisonTable.hours')}
                                                  </div>
                                                )}
                                                <div>{getStatusBadge(wpData.status)}</div>
                                              </>
                                            ) : (
                                              <>
                                                <div className="text-muted-foreground text-xs">n/a</div>
                                                <div>{getStatusBadge('not_provided')}</div>
                                              </>
                                            )}
                                          </div>
                                        </TableCell>
                                      );
                                    })}
                                </TableRow>
                                
                                 {/* Work Package Content Details */}
                                 {isWpExpanded && (
                                   <>
                                     {/* Pricing Row - Fixed Fee */}
                                    {workPackage.pricing_type === 'festpreis' && (
                                      <TableRow className="bg-blue-50/50">
                                        <TableCell className="pl-16 text-sm font-medium text-blue-700">
                                          <Euro className="h-4 w-4 inline mr-2" />
                                          {t('proposals:comparisonTable.fixedPrice')}
                                        </TableCell>
                                         {selected_anbieter.map((anbieter) => {
                                           const submission = anbieter_submissions.find(s => s.anbieter_id === anbieter.id);
                                           const wpData = submission?.submission_data[workPackage.id];
                                           
                                           return (
                                             <React.Fragment key={anbieter.id}>
                                               <TableCell className="text-center align-top border-r">
                                                 <div className="font-semibold text-blue-700">
                                                   {wpData?.fixed_fee ? formatCurrency(wpData.fixed_fee) : 'n/a'}
                                                 </div>
                                               </TableCell>
                                               <TableCell className="text-center align-top">
                                                 <div className="text-xs text-muted-foreground">
                                                   {wpData?.status ? getStatusBadge(wpData.status) : '-'}
                                                 </div>
                                               </TableCell>
                                             </React.Fragment>
                                           );
                                         })}
                                      </TableRow>
                                    )}
                                    
                                    {/* Pricing Rows - Hourly Rates by Seniority */}
                                    {workPackage.pricing_type === 'aufwand' && (() => {
                                      // Standard seniority levels
                                      const standardSeniorityLevels = [
                                        'Partner', 'Equity Partner', 'Senior Associate', 'Associate',
                                        'Associate 1', 'Associate 2', 'Associate 3', 'Associate 4',
                                        'Associate 5', 'Associate 6', 'Associate 7', 'Associate 8'
                                      ];
                                      
                                      // Find which levels have actual data
                                      const activeLevels = new Set<string>();
                                      selected_anbieter.forEach(anbieter => {
                                        const submission = anbieter_submissions.find(s => s.anbieter_id === anbieter.id);
                                        const wpData = submission?.submission_data[workPackage.id];
                                        if (wpData?.hourly_rates) {
                                          Object.keys(wpData.hourly_rates).forEach(level => {
                                            const rate = wpData.hourly_rates[level];
                                            if (rate && rate > 0) {
                                              activeLevels.add(level);
                                            }
                                          });
                                        }
                                      });
                                      
                                      // Show only levels that have data
                                      const levelsToShow = standardSeniorityLevels.filter(level => activeLevels.has(level));
                                      
                                      return levelsToShow.map(seniorityLevel => (
                                        <TableRow key={seniorityLevel} className="bg-green-50/50">
                                          <TableCell className="pl-16 text-sm font-medium text-green-700">
                                            <Users className="h-4 w-4 inline mr-2" />
                                            {seniorityLevel}
                                          </TableCell>
                                           {selected_anbieter.map((anbieter) => {
                                             const submission = anbieter_submissions.find(s => s.anbieter_id === anbieter.id);
                                             const wpData = submission?.submission_data[workPackage.id];
                                             const rate = wpData?.hourly_rates?.[seniorityLevel];
                                             
                                             return (
                                               <React.Fragment key={anbieter.id}>
                                                 <TableCell className="text-center align-top border-r">
                                                   <div className="font-semibold text-green-700">
                                                     {rate && rate > 0 ? `${formatCurrency(rate)}/${t('proposals:comparisonTable.hours')}` : 'n/a'}
                                                   </div>
                                                 </TableCell>
                                                 <TableCell className="text-center align-top">
                                                   <div className="text-xs text-muted-foreground">
                                                     {wpData?.status ? getStatusBadge(wpData.status) : '-'}
                                                   </div>
                                                 </TableCell>
                                               </React.Fragment>
                                             );
                                           })}
                                        </TableRow>
                                      ));
                                    })()}

                                       {/* Question Rows */}
                                       {workPackage.questions.map((question, qIndex) => {
                                         // Handle both string and Question object formats
                                         const questionObj = question as any;
                                         const questionText = questionObj?.text || String(question) || `Question ${qIndex + 1}`;
                                         
                                         return (
                                           <TableRow key={`${workPackage.id}-q-${qIndex}`} className="bg-orange-50/50">
                                             <TableCell className="pl-16 text-sm font-medium text-orange-700">
                                               <HelpCircle className="h-4 w-4 inline mr-2" />
                                               {questionText}
                                             </TableCell>
                                              {selected_anbieter.map((anbieter) => {
                                                const submission = anbieter_submissions.find(s => s.anbieter_id === anbieter.id);
                                                const wpData = submission?.submission_data[workPackage.id];
                                                // Use question ID for lookup instead of question object
                                                const questionKey = questionObj?.id || String(question) || `question_${qIndex}`;
                                                const answer = wpData?.question_answers?.[questionKey] || wpData?.question_answers?.[`question_${qIndex}`];
                                            
                                            return (
                                              <React.Fragment key={anbieter.id}>
                                                <TableCell className="text-center align-top border-r">
                                                  <div className="text-sm text-orange-700">
                                                    {answer || 'n/a'}
                                                  </div>
                                                </TableCell>
                                                <TableCell className="text-center align-top">
                                                  <div className="text-xs text-muted-foreground">
                                                    {wpData?.status ? getStatusBadge(wpData.status) : '-'}
                                                  </div>
                                                </TableCell>
                                              </React.Fragment>
                                            );
                                           })}
                                          </TableRow>
                                        );
                                      })}
                                   </>
                                 )}
                              </React.Fragment>
                            );
                          })}
                    </React.Fragment>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

    </div>
  );
};