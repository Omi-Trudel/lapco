import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Proposal, MetricsResult } from '@/lib/proposalCalculations';
import { Download, FileSpreadsheet, FileText, File } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface ExportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  proposals: Proposal[];
  phases: Array<{ id: string; name: string }>;
  metrics: MetricsResult;
}

export function ExportDialog({ open, onOpenChange, proposals, phases, metrics }: ExportDialogProps) {
  const { t } = useTranslation(['proposals', 'common']);
  const exportOptions = [
    { id: 'summary', label: t('proposals:exportDialog.summaryRankings'), description: t('proposals:exportDialog.summaryRankingsDesc') },
    { id: 'detailed', label: t('proposals:exportDialog.detailedPricing'), description: t('proposals:exportDialog.detailedPricingDesc') },
    { id: 'rates', label: t('proposals:exportDialog.rateMatrix'), description: t('proposals:exportDialog.rateMatrixDesc') },
    { id: 'terms', label: t('proposals:exportDialog.termsConditions'), description: t('proposals:exportDialog.termsConditionsDesc') },
    { id: 'metrics', label: t('proposals:exportDialog.comparisonMetrics'), description: t('proposals:exportDialog.comparisonMetricsDesc') },
    { id: 'audit', label: t('proposals:exportDialog.auditTrail'), description: t('proposals:exportDialog.auditTrailDesc') }
  ];

const formatOptions = [
  { value: 'xlsx', label: 'Excel (.xlsx)', icon: FileSpreadsheet },
  { value: 'csv', label: 'CSV (.csv)', icon: File },
  { value: 'pdf', label: 'PDF Summary (.pdf)', icon: FileText }
];

  const [selectedExports, setSelectedExports] = useState<string[]>(['summary', 'detailed']);
  const [exportFormat, setExportFormat] = useState('xlsx');
  const { toast } = useToast();

  const handleExportToggle = (optionId: string) => {
    setSelectedExports(prev =>
      prev.includes(optionId)
        ? prev.filter(id => id !== optionId)
        : [...prev, optionId]
    );
  };

  const generateExportData = () => {
    const data: any = {};

    if (selectedExports.includes('summary')) {
      data.summary = proposals.map((proposal, index) => ({
        rank: index + 1,
        firm: proposal.mask,
        submitted_at: proposal.submitted_at,
        total_price: proposal.total_price,
        comparison_value: metrics.proposalMetrics[proposal.id]?.comparison_value,
        normalized_estimate: metrics.proposalMetrics[proposal.id]?.normalized_estimate,
        blended_rate: metrics.proposalMetrics[proposal.id]?.blended_rate,
        completeness: metrics.proposalMetrics[proposal.id]?.completeness
      }));
    }

    if (selectedExports.includes('detailed')) {
      data.detailed = [];
      proposals.forEach(proposal => {
        proposal.items.forEach(item => {
          data.detailed.push({
            firm: proposal.mask,
            phase: phases.find(p => p.id === item.phase_id)?.name,
            item_code: item.code,
            item_label: item.label,
            fee_model: item.fee_model,
            item_price: item.item_price,
            hours_estimate: item.hours_estimate,
            comparison_relevant: item.comparison_relevant
          });
        });
      });
    }

    if (selectedExports.includes('rates')) {
      data.rates = [];
      proposals.forEach(proposal => {
        Object.entries(proposal.rate_matrix).forEach(([role, rate]) => {
          data.rates.push({
            firm: proposal.mask,
            role,
            rate_eur_per_hour: rate
          });
        });
      });
    }

    if (selectedExports.includes('terms')) {
      data.terms = proposals.map(proposal => ({
        firm: proposal.mask,
        payment_terms: proposal.terms.payment_terms,
        cap: proposal.terms.cap,
        exclusions: proposal.terms.exclusions.join('; ')
      }));
    }

    if (selectedExports.includes('metrics')) {
      data.metrics = {
        delta_analysis: metrics.delta,
        per_proposal: metrics.proposalMetrics
      };
    }

    if (selectedExports.includes('audit')) {
      data.audit = proposals.map(proposal => ({
        firm: proposal.mask,
        submitted_at: proposal.submitted_at,
        currency: proposal.currency,
        items_count: proposal.items.length,
        comparison_items: proposal.items.filter(i => i.comparison_relevant).length
      }));
    }

    return data;
  };

  const handleExport = () => {
    if (selectedExports.length === 0) {
      toast({
        title: t('proposals:exportDialog.noSelection'),
        description: t('proposals:exportDialog.selectAtLeastOne'),
        variant: "destructive"
      });
      return;
    }

    const exportData = generateExportData();
    
    // In a real implementation, this would generate and download the actual file
    // Process export data

    // Mock file generation
    const fileName = `angebote_vergleich_${new Date().toISOString().split('T')[0]}.${exportFormat}`;
    
    toast({
      title: t('proposals:exportDialog.exportSuccess'),
      description: t('proposals:exportDialog.fileGenerated', { fileName }),
    });

    onOpenChange(false);
  };

  const selectedFormatOption = formatOptions.find(opt => opt.value === exportFormat);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Download className="h-5 w-5" />
            {t('proposals:exportDialog.title')}
          </DialogTitle>
          <DialogDescription>
            {t('proposals:exportDialog.description')}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Export Options */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">{t('proposals:exportDialog.exportContents')}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {exportOptions.map(option => (
                <div key={option.id} className="flex items-start space-x-3">
                  <Checkbox
                    id={option.id}
                    checked={selectedExports.includes(option.id)}
                    onCheckedChange={() => handleExportToggle(option.id)}
                  />
                  <div className="grid gap-1.5 leading-none">
                    <label
                      htmlFor={option.id}
                      className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                    >
                      {option.label}
                    </label>
                    <p className="text-xs text-muted-foreground">
                      {option.description}
                    </p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Format Selection */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">{t('proposals:exportDialog.exportFormat')}</CardTitle>
            </CardHeader>
            <CardContent>
              <Select value={exportFormat} onValueChange={setExportFormat}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {formatOptions.map(option => {
                    const Icon = option.icon;
                    return (
                      <SelectItem key={option.value} value={option.value}>
                        <div className="flex items-center gap-2">
                          <Icon className="h-4 w-4" />
                          {option.label}
                        </div>
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            </CardContent>
          </Card>

          {/* Preview */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">{t('proposals:exportDialog.exportPreview')}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-sm space-y-2">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">{t('proposals:exportDialog.proposals')}:</span>
                  <span className="font-medium">{proposals.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">{t('proposals:exportDialog.selectedContents')}:</span>
                  <span className="font-medium">{selectedExports.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">{t('proposals:exportDialog.format')}:</span>
                  <span className="font-medium">{selectedFormatOption?.label}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">{t('proposals:exportDialog.compliance')}:</span>
                  <span className="font-medium text-accent">{t('proposals:exportDialog.anonymized')}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            {t('common:cancel')}
          </Button>
          <Button onClick={handleExport} disabled={selectedExports.length === 0}>
            <Download className="h-4 w-4 mr-2" />
            {t('proposals:exportDialog.exportButton')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}