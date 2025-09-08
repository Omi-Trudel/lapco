import React, { useState, useEffect } from 'react';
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
  DollarSign,
  BarChart3,
  Calculator,
  Target,
  HelpCircle,
  Euro,
  Users
} from 'lucide-react';
import { EnhancedProposalService, type EnhancedRFPComparison } from '@/services/enhancedProposalService';
import { useToast } from '@/hooks/use-toast';

interface PersuItStyleTableProps {
  rfpId: string;
  rfpTitle?: string;
  matterType?: string;
}

export const PersuItStyleTable: React.FC<PersuItStyleTableProps> = ({
  rfpId,
  rfpTitle = "RFP Comparison",
  matterType = "Legal Matter"
}) => {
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
        title: 'Fehler beim Laden',
        description: 'Vergleichsdaten konnten nicht geladen werden.',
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
    if (amount == null) return 'Nicht angegeben';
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
        return <Badge variant="default" className="text-xs"><CheckCircle className="h-3 w-3 mr-1" />Eingereicht</Badge>;
      case 'draft':
        return <Badge variant="outline" className="text-xs"><Clock className="h-3 w-3 mr-1" />Entwurf</Badge>;
      default:
        return <Badge variant="secondary" className="text-xs"><AlertTriangle className="h-3 w-3 mr-1" />Nicht bereitgestellt</Badge>;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-muted-foreground">Lade Vergleichsdaten...</p>
        </div>
      </div>
    );
  }

  if (!comparisonData) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <AlertTriangle className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground">Keine Vergleichsdaten verfügbar</p>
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
              <p className="text-muted-foreground">{comparisonData.matter_type} | {selected_anbieter.length} Anbieter ausgewählt</p>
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
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-sm text-muted-foreground">Anbieter ausgewählt</div>
              <div className="text-xl font-semibold text-primary">{selected_anbieter.length}</div>
            </div>
            <div className="text-center">
              <div className="text-sm text-muted-foreground">Eingereicht</div>
              <div className="text-xl font-semibold text-success">
                {anbieter_submissions.filter(s => s.overall_status === 'submitted').length}
              </div>
            </div>
            <div className="text-center">
              <div className="text-sm text-muted-foreground">In Bearbeitung</div>
              <div className="text-xl font-semibold text-warning">
                {anbieter_submissions.filter(s => s.overall_status === 'draft').length}
              </div>
            </div>
            <div className="text-center">
              <div className="text-sm text-muted-foreground">Phasen</div>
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
            Arbeitspaket-Vergleich
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-80">Phase / Arbeitspaket</TableHead>
                  {selected_anbieter.map((anbieter) => {
                    const submission = anbieter_submissions.find(s => s.anbieter_id === anbieter.id);
                    return (
                      <TableHead key={anbieter.id} className="text-center min-w-48">
                        <div className="flex flex-col items-center gap-1">
                          <div className="font-semibold">{anbieter.name}</div>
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
                                {phase.work_packages.length} Arbeitspakete
                              </Badge>
                            </CollapsibleTrigger>
                          </Collapsible>
                        </TableCell>
                        {selected_anbieter.map((anbieter) => (
                          <TableCell key={anbieter.id} className="text-center">
                            <div className="font-medium text-muted-foreground">
                              Phase {phase.position}
                            </div>
                          </TableCell>
                        ))}
                      </TableRow>
                      
                      {/* Work Package Rows */}
                      <Collapsible open={isPhaseExpanded}>
                        <CollapsibleContent>
                          {phase.work_packages.map((workPackage) => {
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
                                          <div className="text-xs text-muted-foreground flex items-center gap-2 mt-1">
                                            <Badge variant="outline" className="text-xs">
                                              {workPackage.pricing_type === 'festpreis' ? 'Festpreis' : 'Aufwand'}
                                            </Badge>
                                            {workPackage.questions.length > 0 && (
                                              <Badge variant="outline" className="text-xs">
                                                <HelpCircle className="h-3 w-3 mr-1" />
                                                {workPackage.questions.length} Fragen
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
                                      <TableCell key={anbieter.id} className="text-center">
                                        {wpData ? (
                                          <div className="space-y-1">
                                            {workPackage.pricing_type === 'festpreis' && wpData.fixed_fee && (
                                              <div className="font-semibold text-success">
                                                <Euro className="h-4 w-4 inline mr-1" />
                                                {formatCurrency(wpData.fixed_fee)}
                                              </div>
                                            )}
                                            {workPackage.pricing_type === 'aufwand' && wpData.hours_estimate && (
                                              <div className="font-semibold text-primary">
                                                <Clock className="h-4 w-4 inline mr-1" />
                                                {wpData.hours_estimate} Std.
                                              </div>
                                            )}
                                            {getStatusBadge(wpData.status)}
                                          </div>
                                        ) : (
                                          getStatusBadge('not_provided')
                                        )}
                                      </TableCell>
                                    );
                                  })}
                                </TableRow>
                                
                                {/* Detailed Work Package Data */}
                                <Collapsible open={isWpExpanded}>
                                  <CollapsibleContent>
                                    {/* Fixed Fee Row */}
                                    {workPackage.pricing_type === 'festpreis' && (
                                      <TableRow className="bg-muted/20">
                                        <TableCell className="pl-16 text-sm text-muted-foreground">
                                          <Euro className="h-4 w-4 inline mr-2" />
                                          Festpreis
                                        </TableCell>
                                        {selected_anbieter.map((anbieter) => {
                                          const submission = anbieter_submissions.find(s => s.anbieter_id === anbieter.id);
                                          const wpData = submission?.submission_data[workPackage.id];
                                          
                                          return (
                                            <TableCell key={anbieter.id} className="text-center">
                                              {wpData?.fixed_fee ? formatCurrency(wpData.fixed_fee) : 'Nicht angegeben'}
                                            </TableCell>
                                          );
                                        })}
                                      </TableRow>
                                    )}
                                    
                                    {/* Hourly Rates Row */}
                                    {workPackage.pricing_type === 'aufwand' && (
                                      <>
                                        <TableRow className="bg-muted/20">
                                          <TableCell className="pl-16 text-sm text-muted-foreground">
                                            <Clock className="h-4 w-4 inline mr-2" />
                                            Stundenschätzung
                                          </TableCell>
                                          {selected_anbieter.map((anbieter) => {
                                            const submission = anbieter_submissions.find(s => s.anbieter_id === anbieter.id);
                                            const wpData = submission?.submission_data[workPackage.id];
                                            
                                            return (
                                              <TableCell key={anbieter.id} className="text-center">
                                                {wpData?.hours_estimate ? `${wpData.hours_estimate} Stunden` : 'Nicht angegeben'}
                                              </TableCell>
                                            );
                                          })}
                                        </TableRow>
                                        
                                        <TableRow className="bg-muted/20">
                                          <TableCell className="pl-16 text-sm text-muted-foreground">
                                            <Users className="h-4 w-4 inline mr-2" />
                                            Stundensätze
                                          </TableCell>
                                          {selected_anbieter.map((anbieter) => {
                                            const submission = anbieter_submissions.find(s => s.anbieter_id === anbieter.id);
                                            const wpData = submission?.submission_data[workPackage.id];
                                            
                                            return (
                                              <TableCell key={anbieter.id} className="text-center">
                                                {wpData?.hourly_rates && Object.keys(wpData.hourly_rates).length > 0 ? (
                                                  <div className="text-xs space-y-1">
                                                    {Object.entries(wpData.hourly_rates).map(([role, rate]) => (
                                                      <div key={role} className="flex justify-between">
                                                        <span>{role}:</span>
                                                        <span className="font-medium">{formatCurrency(Number(rate))}</span>
                                                      </div>
                                                    ))}
                                                  </div>
                                                ) : 'Nicht angegeben'}
                                              </TableCell>
                                            );
                                          })}
                                        </TableRow>
                                      </>
                                    )}
                                    
                                    {/* Questions & Answers */}
                                    {workPackage.questions.map((question, qIndex) => (
                                      <TableRow key={qIndex} className="bg-muted/10">
                                        <TableCell className="pl-16 text-sm text-muted-foreground">
                                          <HelpCircle className="h-4 w-4 inline mr-2" />
                                          {question}
                                        </TableCell>
                                        {selected_anbieter.map((anbieter) => {
                                          const submission = anbieter_submissions.find(s => s.anbieter_id === anbieter.id);
                                          const wpData = submission?.submission_data[workPackage.id];
                                          const answer = wpData?.question_answers?.[question];
                                          
                                          return (
                                            <TableCell key={anbieter.id} className="text-center text-sm">
                                              {answer || 'Nicht beantwortet'}
                                            </TableCell>
                                          );
                                        })}
                                      </TableRow>
                                    ))}
                                    
                                    {/* Assumptions */}
                                    <TableRow className="bg-muted/10">
                                      <TableCell className="pl-16 text-sm text-muted-foreground">
                                        Annahmen
                                      </TableCell>
                                      {selected_anbieter.map((anbieter) => {
                                        const submission = anbieter_submissions.find(s => s.anbieter_id === anbieter.id);
                                        const wpData = submission?.submission_data[workPackage.id];
                                        
                                        return (
                                          <TableCell key={anbieter.id} className="text-center text-sm">
                                            {wpData?.assumptions || 'Keine Annahmen'}
                                          </TableCell>
                                        );
                                      })}
                                    </TableRow>
                                  </CollapsibleContent>
                                </Collapsible>
                              </React.Fragment>
                            );
                          })}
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

      {/* Summary Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calculator className="h-5 w-5" />
              Zusammenfassung
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center p-3 bg-success/10 rounded-lg">
                <span className="text-sm font-medium">Eingereichte Angebote</span>
                <span className="font-semibold text-success">
                  {anbieter_submissions.filter(s => s.overall_status === 'submitted').length} von {selected_anbieter.length}
                </span>
              </div>
              <div className="flex justify-between items-center p-3 bg-primary/10 rounded-lg">
                <span className="text-sm font-medium">Verfügbare Phasen</span>
                <span className="font-semibold text-primary">{phases.length}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-muted rounded-lg">
                <span className="text-sm font-medium">Arbeitspakete gesamt</span>
                <span className="font-semibold">
                  {phases.reduce((sum, phase) => sum + phase.work_packages.length, 0)}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5" />
              Anbieter Status
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {anbieter_submissions.map((submission) => {
                const anbieter = selected_anbieter.find(a => a.id === submission.anbieter_id);
                const submittedWpCount = Object.values(submission.submission_data)
                  .filter(wp => wp.status === 'submitted').length;
                const totalWpCount = phases.reduce((sum, phase) => sum + phase.work_packages.length, 0);
                
                return (
                  <div key={submission.anbieter_id} className="flex justify-between items-center p-3 border rounded-lg">
                    <div>
                      <div className="font-medium text-sm">{anbieter?.name}</div>
                      <div className="text-xs text-muted-foreground">
                        {submittedWpCount} von {totalWpCount} Arbeitspaketen
                      </div>
                    </div>
                    {getStatusBadge(submission.overall_status)}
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