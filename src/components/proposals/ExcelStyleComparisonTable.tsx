import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow as UITableRow } from '@/components/ui/table';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { 
  ChevronDown, 
  ChevronRight, 
  Download,
  AlertTriangle,
  CheckCircle,
  Clock,
  Euro,
  HelpCircle,
  MessageSquare,
  Calculator,
  Plus,
  Minus,
  Loader2
} from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { ExcelStyleProposalService } from '@/services/excelStyleProposalService';
import { EnhancedProposalService } from '@/services/enhancedProposalService';
import { supabase } from '@/integrations/supabase/client';
import type { ExcelStyleTableData, TableRow as ServiceTableRow } from '@/types/proposal';
import { useToast } from '@/hooks/use-toast';
import { getMatterTypeDisplayName } from '@/utils/matterTypeMapper';

interface ExcelStyleComparisonTableProps {
  rfpId: string | null;
  rfpTitle?: string;
  matterType?: string;
}

export const ExcelStyleComparisonTable: React.FC<ExcelStyleComparisonTableProps> = ({
  rfpId,
  rfpTitle = "RFP Comparison",
  matterType = "Legal Matter"
}) => {
  const { t } = useTranslation(['proposals', 'common']);
  const { toast } = useToast();
  const [tableData, setTableData] = useState<ExcelStyleTableData | null>(null);
  const [loading, setLoading] = useState(true);
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());
  const [allPhasesCollapsed, setAllPhasesCollapsed] = useState(false);
  const [acceptedAnbieterId, setAcceptedAnbieterId] = useState<string | null>(null);
  const [acceptingAnbieterId, setAcceptingAnbieterId] = useState<string | null>(null);

  useEffect(() => {
    loadTableData();
  }, [rfpId]);

  useEffect(() => {
    if (tableData) {
      const visible = tableData.rows.filter(isRowVisible).length;
      console.log('[ExcelStyleComparisonTable] metrics', { providers: tableData.anbieter_columns.length, visibleRows: visible });
    }
  }, [tableData, expandedRows]);

  const loadTableData = async () => {
    
    setLoading(true);
    try {
      const { data, error } = await ExcelStyleProposalService.getExcelStyleTableData(rfpId);
      if (error) throw new Error(error);
      setTableData(data);
      console.log('[ExcelStyleComparisonTable] data loaded', { providers: data?.anbieter_columns.length || 0, providerNames: data?.anbieter_columns.map(a => a.name), rowCount: data?.rows.length || 0 });

      // Check for already accepted proposal by querying invitations
      if (rfpId) {
        const { data: invitations } = await supabase
          .from('rfp_invitations')
          .select('anbieter_id, accepted_at')
          .eq('rfp_id', rfpId)
          .not('accepted_at', 'is', null);
        
        if (invitations && invitations.length > 0) {
          setAcceptedAnbieterId(invitations[0].anbieter_id);
        }
      }

      // Auto-expand all phase rows for better visibility
      if (data?.rows) {
        const phaseIds = data.rows.filter(r => r.type === 'phase').map(r => r.id);
        setExpandedRows(new Set(phaseIds));
        setAllPhasesCollapsed(false);
      }
    } catch (error: any) {
      console.error('[ExcelStyleComparisonTable] load error', error);
      toast({
        title: t('proposals:comparisonTable.loadError'),
        description: t('proposals:comparisonTable.loadErrorDesc'),
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  const toggleRow = (rowId: string) => {
    const newExpanded = new Set(expandedRows);
    if (newExpanded.has(rowId)) {
      // When collapsing, also collapse all children
      newExpanded.delete(rowId);
      if (tableData) {
        const childRows = getChildRows(rowId, tableData.rows);
        childRows.forEach(childId => newExpanded.delete(childId));
      }
    } else {
      newExpanded.add(rowId);
    }
    setExpandedRows(newExpanded);
  };

  const toggleAllPhases = () => {
    if (!tableData) return;
    
    const phaseIds = tableData.rows.filter(r => r.type === 'phase').map(r => r.id);
    const newExpanded = new Set(expandedRows);
    
    if (allPhasesCollapsed) {
      // Expand all phases
      phaseIds.forEach(phaseId => newExpanded.add(phaseId));
      setAllPhasesCollapsed(false);
    } else {
      // Collapse all phases and their children
      phaseIds.forEach(phaseId => {
        newExpanded.delete(phaseId);
        const childRows = getChildRows(phaseId, tableData.rows);
        childRows.forEach(childId => newExpanded.delete(childId));
      });
      setAllPhasesCollapsed(true);
    }
    
    setExpandedRows(newExpanded);
  };

  const getChildRows = (parentId: string, rows: ServiceTableRow[]): string[] => {
    const children: string[] = [];
    
    const findChildren = (currentParentId: string) => {
      rows.forEach(row => {
        if (row.parent_id === currentParentId) {
          children.push(row.id);
          // Recursively find children of children
          findChildren(row.id);
        }
      });
    };
    
    findChildren(parentId);
    return children;
  };

  const isRowVisible = (row: ServiceTableRow): boolean => {
    if (row.level === 0) return true; // Always show top-level phases
    
    // Check if all parents are expanded
    let currentRow = row;
    while (currentRow.parent_id) {
      if (!expandedRows.has(currentRow.parent_id)) {
        return false;
      }
      // Find parent row
      const parentRow = tableData?.rows.find(r => r.id === currentRow.parent_id);
      if (!parentRow) break;
      currentRow = parentRow;
    }
    
    return true;
  };

  const getStatusBadge = (status: 'submitted' | 'draft' | 'not_provided' | undefined) => {
    switch (status) {
      case 'submitted':
        return <Badge variant="default" className="text-xs bg-success/10 text-success border-success/20"><CheckCircle className="h-3 w-3 mr-1" />{t('proposals:comparisonTable.submitted')}</Badge>;
      case 'draft':
        return <Badge variant="outline" className="text-xs bg-warning/10 text-warning border-warning/20"><Clock className="h-3 w-3 mr-1" />{t('proposals:comparisonTable.draft')}</Badge>;
      case 'not_provided':
        return <Badge variant="secondary" className="text-xs bg-muted text-muted-foreground"><AlertTriangle className="h-3 w-3 mr-1" />n/a</Badge>;
      default:
        return <Badge variant="secondary" className="text-xs bg-muted text-muted-foreground">-</Badge>;
    }
  };

  const formatCurrency = (amount: number | null | undefined) => {
    if (amount == null) return 'n/a';
    return new Intl.NumberFormat('de-DE', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  // Translate pricing summary keys from service layer
  const translatePricingSummary = (summary: string): string => {
    if (summary.startsWith('fixed_price:')) {
      const amount = Number(summary.split(':')[1]);
      return t('proposals:comparisonTable.fixedPriceSummary', { amount: amount.toLocaleString('de-DE') });
    }
    if (summary === 'fixed_price_not_provided') return t('proposals:comparisonTable.fixedPriceNotProvided');
    if (summary.startsWith('cap:')) {
      const amount = Number(summary.split(':')[1]);
      return t('proposals:comparisonTable.capSummary', { amount: amount.toLocaleString('de-DE') });
    }
    if (summary === 'cap_not_provided') return t('proposals:comparisonTable.capNotProvided');
    if (summary.startsWith('time_material:')) {
      const amount = Number(summary.split(':')[1]);
      return t('proposals:comparisonTable.timeAndMaterialSummary', { amount: amount.toLocaleString('de-DE') });
    }
    if (summary === 'time_material_rates') return t('proposals:comparisonTable.timeAndMaterialRates');
    if (summary === 'not_provided') return t('proposals:comparisonTable.notProvided');
    return summary;
  };

  // Translate row titles from service layer English keys to current locale
  const translateRowTitle = (title: string): string => {
    const titleMap: Record<string, string> = {
      'questions': t('proposals:comparisonTable.questions'),
      'assumptions_comments': t('proposals:comparisonTable.assumptionsComments'),
      'pricing': t('proposals:comparisonTable.pricing'),
      'fixed_price': t('proposals:comparisonTable.fixedPrice'),
      'indicative_total': t('proposals:comparisonTable.indicativeTotal'),
      'Cap': t('proposals:comparisonTable.cap'),
    };
    return titleMap[title] || title;
  };

  const getRowIcon = (row: ServiceTableRow) => {
    if (!row.expandable) return null;
    
    const isExpanded = expandedRows.has(row.id);
    return isExpanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />;
  };

  const getRowTypeIcon = (row: ServiceTableRow) => {
    switch (row.type) {
      case 'questions':
        return <HelpCircle className="h-4 w-4 text-primary" />;
      case 'comments':
        return <MessageSquare className="h-4 w-4 text-info" />;
      case 'pricing':
        return <Calculator className="h-4 w-4 text-success" />;
      case 'pricing_item':
        return <Euro className="h-4 w-4 text-success" />;
      default:
        return null;
    }
  };

  const renderCellContent = (row: ServiceTableRow, anbieterIndex: number): React.ReactNode => {
    if (!tableData || anbieterIndex >= tableData.anbieter_columns.length) {
      return <span className="text-muted-foreground">-</span>;
    }

    const cellData = row.anbieter_data?.[anbieterIndex];
    const anbieter = tableData.anbieter_columns[anbieterIndex];
    
    // Always show data regardless of submission status - removed status filtering
    
    if (!cellData) {
      return <span className="text-muted-foreground">n/a</span>;
    }

    switch (row.type) {
      case 'phase':
        return getStatusBadge(cellData.status);
        
      case 'work_package':
        return (
          <div className="space-y-1">
            {cellData.pricing_summary && (
              <div className="font-medium text-sm">
                {translatePricingSummary(cellData.pricing_summary)}
                {anbieter.overall_status === 'draft' && cellData.pricing_summary !== 'n/a' && (
                  <span className="ml-1 text-xs text-warning">({t('proposals:comparisonTable.draft')})</span>
                )}
              </div>
            )}
            {getStatusBadge(cellData.status)}
          </div>
        );
        
      case 'question_item':
        return (
          <div className="text-sm">
            {cellData.text && cellData.text !== 'not_provided' ? 
              <span className="text-foreground">{cellData.text}</span> :
              <span className="text-muted-foreground italic">{t('proposals:comparisonTable.noAnswer')}</span>
            }
            {anbieter.overall_status === 'draft' && cellData.text && 
             cellData.text !== 'not_provided' && (
              <span className="ml-1 text-xs text-warning">({t('proposals:comparisonTable.draft')})</span>
            )}
          </div>
        );
        
      case 'pricing_item':
        // Determine what type of pricing item this is based on row title (now English keys)
        const isFixedPrice = row.title === 'fixed_price';
        const isCapAmount = row.title === 'Cap';
        const isIndicativeTotal = row.title === 'indicative_total';
        const isHourlyRate = !isFixedPrice && !isCapAmount && !isIndicativeTotal;
        
        return (
          <div className="font-medium text-sm">
            {/* Fixed Price Display */}
            {isFixedPrice && cellData.fixedPrice !== null && cellData.fixedPrice !== undefined && (
              <>
                {formatCurrency(cellData.fixedPrice)}
                {anbieter.overall_status === 'draft' && (
                  <span className="ml-1 text-xs text-warning">({t('proposals:comparisonTable.draft')})</span>
                )}
              </>
            )}
            
            {/* Cap Amount Display */}
            {isCapAmount && cellData.capAmount !== null && cellData.capAmount !== undefined && (
              <>
                {formatCurrency(cellData.capAmount)}
                {anbieter.overall_status === 'draft' && (
                  <span className="ml-1 text-xs text-warning">({t('proposals:comparisonTable.draft')})</span>
                )}
              </>
            )}
            
            {/* Hourly Rate Display with Rate Card Icons */}
            {isHourlyRate && cellData.hourlyRate !== null && cellData.hourlyRate !== undefined && (
              <>
                <span className="font-mono">
                  €{Number(cellData.hourlyRate).toLocaleString('de-DE')}
                </span>
                {cellData.comparisonResult === 'exact' && (
                  <span className="ml-1" title={t('proposals:comparisonTable.matchesRateCard')}>✅</span>
                )}
                {cellData.comparisonResult === 'under' && (
                  <span className="ml-1" title={t('proposals:comparisonTable.belowRateCard')}>✅</span>
                )}
                {cellData.comparisonResult === 'over' && (
                  <span 
                    className="ml-1" 
                    title={t('proposals:comparisonTable.aboveRateCard', { rate: cellData.rateCardRate?.toLocaleString('de-DE') })}
                  >
                    ⚠️
                  </span>
                )}
                {anbieter.overall_status === 'draft' && (
                  <span className="ml-1 text-xs text-warning">({t('proposals:comparisonTable.draft')})</span>
                )}
              </>
            )}
            
            {/* Indicative Total Display */}
            {isIndicativeTotal && cellData.estimatedTotal !== null && cellData.estimatedTotal !== undefined && (
              <>
                {formatCurrency(cellData.estimatedTotal)}
                {anbieter.overall_status === 'draft' && (
                  <span className="ml-1 text-xs text-warning">({t('proposals:comparisonTable.draft')})</span>
                )}
              </>
            )}
            
            {/* Fallback: No data provided */}
            {isFixedPrice && (cellData.fixedPrice === null || cellData.fixedPrice === undefined) && (
              <span className="text-muted-foreground italic">{t('proposals:comparisonTable.notProvided')}</span>
            )}
            {isCapAmount && (cellData.capAmount === null || cellData.capAmount === undefined) && (
              <span className="text-muted-foreground italic">{t('proposals:comparisonTable.notProvided')}</span>
            )}
            {isHourlyRate && (cellData.hourlyRate === null || cellData.hourlyRate === undefined) && (
              <span className="text-muted-foreground italic">{t('proposals:comparisonTable.notProvided')}</span>
            )}
            {isIndicativeTotal && (cellData.estimatedTotal === null || cellData.estimatedTotal === undefined) && (
              <span className="text-muted-foreground italic">{t('proposals:comparisonTable.notProvided')}</span>
            )}
          </div>
        );
        
      case 'comments':
        return (
          <div className="text-sm">
            {cellData.text && 
             cellData.text !== 'not_provided' ? 
              <span className="text-foreground whitespace-pre-wrap">{cellData.text}</span> :
              <span className="text-muted-foreground italic">{t('proposals:comparisonTable.noAssumptions')}</span>
            }
            {anbieter.overall_status === 'draft' && cellData.text && 
             cellData.text !== 'not_provided' && (
              <span className="ml-1 text-xs text-warning">({t('proposals:comparisonTable.draft')})</span>
            )}
          </div>
        );
        
      default:
        // Safety check: ensure cellData.text is a string, not an object
        let displayText = cellData.text;
        if (displayText && typeof displayText === 'object') {
          console.error('[ExcelStyleComparisonTable] Found object in cellData.text:', {
            rowId: row.id,
            rowType: row.type,
            cellData,
            objectKeys: Object.keys(displayText)
          });
          // If it's a Question object, try to extract text
          if ((displayText as any).text) {
            displayText = (displayText as any).text;
          } else {
            displayText = '[Object]';
          }
        }
        
        return displayText || <span className="text-muted-foreground">-</span>;
    }
  };

  const getPaddingClass = (level: number): string => {
    const paddingMap = {
      0: 'pl-2',
      1: 'pl-6',
      2: 'pl-10',
      3: 'pl-14'
    };
    return paddingMap[level as keyof typeof paddingMap] || 'pl-16';
  };

  const handleAcceptProposal = async (anbieterId: string) => {
    if (!rfpId) {
      console.error('[handleAcceptProposal] No RFP ID');
      return;
    }
    
    console.log('[handleAcceptProposal] Starting', { rfpId, anbieterId });
    setAcceptingAnbieterId(anbieterId);
    
    try {
      const { error } = await EnhancedProposalService.acceptProposal(rfpId, anbieterId);
      
      console.log('[handleAcceptProposal] Service response:', { error });
      
      if (error) {
        console.error('[handleAcceptProposal] Error from service:', error);
        throw new Error(error);
      }
      
      console.log('[handleAcceptProposal] Success!');
      setAcceptedAnbieterId(anbieterId);
      
      // Send instruction email to the winning firm
      try {
        const { error: emailError } = await supabase.functions.invoke('send-instruction-email', {
          body: {
            rfpId,
            anbieterId,
            mandateTitle: tableData?.mandate_title || '',
            baseUrl: window.location.origin,
          }
        });
        if (emailError) {
          console.error('[handleAcceptProposal] Email sending failed:', emailError);
        } else {
          console.log('[handleAcceptProposal] Instruction email sent successfully');
        }
      } catch (emailErr) {
        console.error('[handleAcceptProposal] Email invocation error:', emailErr);
      }

      toast({
        title: t('proposals:comparisonTable.proposalAccepted'),
        description: t('proposals:comparisonTable.proposalAcceptedDesc'),
        variant: 'default'
      });
    } catch (error: any) {
      console.error('[handleAcceptProposal] Caught error:', {
        type: typeof error,
        message: error?.message,
        error
      });
      
      toast({
        title: t('proposals:comparisonTable.acceptError'),
        description: error?.message || t('proposals:comparisonTable.acceptErrorDesc'),
        variant: 'destructive'
      });
    } finally {
      setAcceptingAnbieterId(null);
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

  if (!tableData) {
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

  const visibleRows = tableData.rows.filter(isRowVisible);

  return (
    <div className="space-y-6">
      {/* Master Header */}
      <Card className="shadow-card">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-2xl">{tableData.mandate_title}</CardTitle>
              <p className="text-muted-foreground">{getMatterTypeDisplayName(tableData.matter_type)} | {tableData.anbieter_columns.length} {t('proposals:comparisonTable.providersSelected')}</p>
            </div>
            <div className="flex items-center gap-2">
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
              <div className="text-xl font-semibold text-primary">{tableData.anbieter_columns.length}</div>
            </div>
            <div className="text-center">
              <div className="text-sm text-muted-foreground">{t('proposals:comparisonTable.submitted')}</div>
              <div className="text-xl font-semibold text-success">
                {tableData.anbieter_columns.filter(a => a.overall_status === 'submitted').length}
              </div>
            </div>
            <div className="text-center">
              <div className="text-sm text-muted-foreground">{t('proposals:comparisonTable.inProgress')}</div>
              <div className="text-xl font-semibold text-warning">
                {tableData.anbieter_columns.filter(a => a.overall_status === 'draft').length}
              </div>
            </div>
            <div className="text-center">
              <div className="text-sm text-muted-foreground">{t('proposals:comparisonTable.phases')}</div>
              <div className="text-xl font-semibold">{tableData.rows.filter(r => r.type === 'phase').length}</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Excel-Style Comparison Table */}
      <Card className="shadow-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calculator className="h-5 w-5" />
            {t('proposals:comparisonTable.excelStyleComparison')}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {tableData.anbieter_columns.length === 0 && (
            <Alert className="mb-4">
              <AlertDescription>
                {t('proposals:comparisonTable.noProviders')}
              </AlertDescription>
            </Alert>
          )}
          <ScrollArea className="w-full rounded-md border">
            <div className="min-w-max">
              <Table className="w-full border-collapse">
                <colgroup>
                  <col className="w-[350px]" />
                  {tableData.anbieter_columns?.map((_, index) => (
                    <col key={index} className="w-[250px]" />
                  )) || null}
                </colgroup>
              <TableHeader>
                <UITableRow className="border-b-2">
                  <TableHead className="text-left font-semibold border-r-2 border-border sticky left-0 bg-background z-10">
                    <div className="flex items-center justify-between">
                      <span>{t('proposals:comparisonTable.rfpStructure')}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-muted-foreground">{t('proposals:comparisonTable.expandCollapse')}</span>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={toggleAllPhases}
                          className="h-6 w-6 p-0 hover:bg-muted"
                          title={allPhasesCollapsed ? t('proposals:comparisonTable.expandAllPhases') : t('proposals:comparisonTable.collapseAllPhases')}
                        >
                          {allPhasesCollapsed ? (
                            <Plus className="h-3 w-3" />
                          ) : (
                            <Minus className="h-3 w-3" />
                          )}
                        </Button>
                      </div>
                    </div>
                  </TableHead>
                   {tableData.anbieter_columns?.map((anbieter, index) => (
                     <TableHead key={index} className="text-center border-r border-border min-w-[250px]">
                        <div className="flex flex-col items-center gap-1 px-2">
                          <div className="font-semibold whitespace-nowrap text-sm">{anbieter.name}</div>
                          {getStatusBadge(anbieter.overall_status)}
                          {anbieter.total_festpreis_amount > 0 && (
                            <div className="text-xs text-muted-foreground">
                              <span title={t('proposals:comparisonTable.totalSumTooltip')}>
                                {formatCurrency(anbieter.total_festpreis_amount)}
                              </span>
                            </div>
                          )}
                           {/* Proposal Accept Button */}
                           <div className="mt-2 w-full flex justify-center">
                             {acceptedAnbieterId === anbieter.id ? (
                               <Button 
                                 size="sm" 
                                 variant="default" 
                                 disabled
                                 className="w-full text-xs bg-success text-success-foreground hover:bg-success"
                               >
                                 <CheckCircle className="h-3 w-3 mr-1" />
                                 {t('proposals:comparisonTable.accepted')}
                               </Button>
                             ) : (
                               <Button
                                 size="sm"
                                 variant={acceptedAnbieterId ? "secondary" : "default"}
                                 disabled={!!acceptedAnbieterId || acceptingAnbieterId === anbieter.id}
                                 onClick={() => handleAcceptProposal(anbieter.id)}
                                 className="w-full text-xs whitespace-nowrap"
                               >
                                 {acceptingAnbieterId === anbieter.id ? (
                                   <>
                                     <div className="animate-spin h-3 w-3 border-2 border-current border-t-transparent rounded-full mr-1" />
                                     {t('proposals:comparisonTable.loading')}
                                   </>
                                 ) : (
                                   t('proposals:comparisonTable.accept')
                                 )}
                               </Button>
                             )}
                           </div>
                        </div>
                     </TableHead>
                   ))}
                </UITableRow>
              </TableHeader>
              <TableBody>
                {visibleRows.map((row) => (
                  <UITableRow
                    key={row.id} 
                    className={`
                      hover:bg-muted/30 border-b border-border
                      ${row.type === 'phase' ? 'bg-muted/20' : ''}
                      ${row.type === 'work_package' ? 'bg-muted/10' : ''}
                      ${row.level >= 2 ? 'bg-background' : ''}
                    `}
                  >
                    <TableCell className={`border-r-2 border-border sticky left-0 bg-background z-10 ${getPaddingClass(row.level)}`}>
                      <div className="flex items-center gap-2">
                        {row.expandable && (
                          <button
                            onClick={() => toggleRow(row.id)}
                            className="p-1 hover:bg-muted rounded transition-colors"
                          >
                            {getRowIcon(row)}
                          </button>
                        )}
                        {getRowTypeIcon(row)}
                        <div className="flex-1">
                          <div className={`
                            ${row.type === 'phase' ? 'font-semibold text-base' : ''}
                            ${row.type === 'work_package' ? 'font-medium' : ''}
                            ${row.level >= 2 ? 'text-sm' : ''}
                          `}>
                            {translateRowTitle(row.title)}
                          </div>
                          {row.description && (
                            <div className="text-xs text-muted-foreground mt-1">
                              {row.description}
                            </div>
                          )}
                        </div>
                      </div>
                    </TableCell>
                    {tableData.anbieter_columns?.map((_, index) => (
                      <TableCell key={index} className="text-center border-r border-border align-top min-w-[250px] max-w-[250px]">
                        <div className="min-h-[40px] flex items-center justify-center px-2">
                          {renderCellContent(row, index)}
                        </div>
                      </TableCell>
                    ))}
                  </UITableRow>
                ))}
              </TableBody>
              </Table>
            </div>
            <ScrollBar orientation="horizontal" />
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );
};