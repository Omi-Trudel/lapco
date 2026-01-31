import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Download, FileSpreadsheet, FileText } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { AnnualBudget, BudgetAllocation } from '@/types/budget';

interface BudgetExportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  budget: AnnualBudget;
  allocations: BudgetAllocation[];
}

export function BudgetExportDialog({
  open,
  onOpenChange,
  budget,
  allocations
}: BudgetExportDialogProps) {
  const { t } = useTranslation(['budget', 'common']);
  const { toast } = useToast();
  const [format, setFormat] = useState<'excel' | 'csv' | 'pdf'>('excel');
  const [includeCommitments, setIncludeCommitments] = useState(true);
  const [includeAdjustments, setIncludeAdjustments] = useState(true);
  const [isExporting, setIsExporting] = useState(false);

  const handleExport = async () => {
    setIsExporting(true);
    try {
      if (format === 'excel' || format === 'csv') {
        exportToSpreadsheet();
      } else {
        exportToPDF();
      }
      
      toast({
        title: t('budget:exportDialog.success'),
        description: t('budget:exportDialog.successDesc', { format: format.toUpperCase() })
      });
      onOpenChange(false);
    } catch (error) {
      toast({
        title: t('budget:exportDialog.error'),
        description: t('budget:exportDialog.errorDesc'),
        variant: 'destructive'
      });
    } finally {
      setIsExporting(false);
    }
  };

  const exportToSpreadsheet = () => {
    // Prepare data
    const rows = [
      [`Budget ${budget.fiscal_year}`, '', '', ''],
      [t('budget:cards.totalBudget'), budget.total_budget, '', ''],
      ['', '', '', ''],
      [t('budget:exportDialog.allocationLabel'), t('budget:exportDialog.typeLabel'), t('budget:table.allocated'), t('budget:table.consumed'), t('budget:table.available')]
    ];

    allocations.forEach(allocation => {
      const available = allocation.allocated_amount - allocation.reserved_amount - allocation.consumed_amount;
      rows.push([
        allocation.matter_type,
        allocation.region || '-',
        allocation.allocated_amount.toString(),
        allocation.consumed_amount.toString(),
        available.toString()
      ]);
    });

    // Convert to CSV
    const csv = rows.map(row => row.join(',')).join('\n');
    
    // Download
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `budget_${budget.fiscal_year}.${format}`;
    link.click();
  };

  const exportToPDF = () => {
    // This would typically call an edge function or use a PDF library
    toast({
      title: 'PDF Export',
      description: t('budget:exportDialog.pdfComingSoon'),
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{t('budget:exportDialog.title')}</DialogTitle>
          <DialogDescription>
            {t('budget:exportDialog.description')}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          <div className="space-y-3">
            <Label>{t('budget:exportDialog.formatLabel')}</Label>
            <RadioGroup value={format} onValueChange={(v: any) => setFormat(v)}>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="excel" id="excel" />
                <Label htmlFor="excel" className="flex items-center gap-2 cursor-pointer">
                  <FileSpreadsheet className="h-4 w-4" />
                  Excel (.xlsx)
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="csv" id="csv" />
                <Label htmlFor="csv" className="flex items-center gap-2 cursor-pointer">
                  <FileText className="h-4 w-4" />
                  CSV (.csv)
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="pdf" id="pdf" />
                <Label htmlFor="pdf" className="flex items-center gap-2 cursor-pointer">
                  <FileText className="h-4 w-4" />
                  PDF (.pdf)
                </Label>
              </div>
            </RadioGroup>
          </div>

          <div className="space-y-3">
            <Label>{t('budget:exportDialog.additionalData')}</Label>
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="commitments"
                  checked={includeCommitments}
                  onCheckedChange={(checked) => setIncludeCommitments(checked as boolean)}
                />
                <Label htmlFor="commitments" className="cursor-pointer">
                  {t('budget:exportDialog.includeCommitments')}
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="adjustments"
                  checked={includeAdjustments}
                  onCheckedChange={(checked) => setIncludeAdjustments(checked as boolean)}
                />
                <Label htmlFor="adjustments" className="cursor-pointer">
                  {t('budget:exportDialog.includeAdjustments')}
                </Label>
              </div>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            {t('common:cancel')}
          </Button>
          <Button onClick={handleExport} disabled={isExporting}>
            <Download className="mr-2 h-4 w-4" />
            {isExporting ? t('budget:exportDialog.exporting') : t('common:export')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}