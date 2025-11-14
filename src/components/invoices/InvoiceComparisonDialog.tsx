import { GitCompare, Download, TrendingUp, TrendingDown, AlertTriangle } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { useInvoiceComparison, useInvoiceDeltaReport } from "@/hooks/useInvoiceComparison";
import { InvoiceComparisonService } from "@/services/invoice/InvoiceComparisonService";
import { toast } from "sonner";

interface InvoiceComparisonDialogProps {
  invoiceId: string | null;
  invoiceNumber?: string;
  currentVersion?: number;
  previousVersion?: number;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function InvoiceComparisonDialog({
  invoiceId,
  invoiceNumber,
  currentVersion,
  previousVersion,
  open,
  onOpenChange,
}: InvoiceComparisonDialogProps) {
  const { data: comparison, isLoading: comparisonLoading } = useInvoiceComparison(
    invoiceId,
    currentVersion,
    previousVersion
  );

  const { data: deltaReport, isLoading: reportLoading } = useInvoiceDeltaReport(
    invoiceId,
    currentVersion,
    previousVersion
  );

  const handleExportCSV = () => {
    if (!comparison) return;
    
    const csv = InvoiceComparisonService.exportComparisonAsCSV(comparison);
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `invoice-comparison-${comparison.invoiceNumber}-v${comparison.previousVersion}-v${comparison.currentVersion}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Comparison exported to CSV');
  };

  if (!invoiceId) return null;

  const isLoading = comparisonLoading || reportLoading;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-6xl max-h-[90vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3">
            <GitCompare className="h-5 w-5 text-primary" />
            <span>Invoice Comparison</span>
            {invoiceNumber && (
              <span className="text-sm text-muted-foreground font-normal">
                {invoiceNumber}
              </span>
            )}
          </DialogTitle>
          <DialogDescription>
            {comparison && (
              <>
                Comparing version {comparison.previousVersion} with version {comparison.currentVersion}
              </>
            )}
          </DialogDescription>
        </DialogHeader>

        {isLoading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        ) : comparison && deltaReport ? (
          <ScrollArea className="max-h-[calc(90vh-150px)]">
            <div className="space-y-6 pr-4">
              {/* Summary Cards */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Card>
                  <CardContent className="pt-6">
                    <div className="text-2xl font-bold text-primary">
                      {comparison.totalChanges}
                    </div>
                    <p className="text-xs text-muted-foreground">Total Changes</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="pt-6">
                    <div className="text-2xl font-bold text-green-600">
                      +{comparison.addedCount}
                    </div>
                    <p className="text-xs text-muted-foreground">Added</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="pt-6">
                    <div className="text-2xl font-bold text-red-600">
                      -{comparison.removedCount}
                    </div>
                    <p className="text-xs text-muted-foreground">Removed</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="pt-6">
                    <div className="text-2xl font-bold text-amber-600">
                      {comparison.modifiedCount}
                    </div>
                    <p className="text-xs text-muted-foreground">Modified</p>
                  </CardContent>
                </Card>
              </div>

              {/* Financial Impact */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    {comparison.financialImpact.delta >= 0 ? (
                      <TrendingUp className="h-5 w-5 text-green-600" />
                    ) : (
                      <TrendingDown className="h-5 w-5 text-red-600" />
                    )}
                    Financial Impact
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Previous Total</p>
                      <p className="text-lg font-semibold">
                        €{comparison.financialImpact.previousTotal.toFixed(2)}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Current Total</p>
                      <p className="text-lg font-semibold">
                        €{comparison.financialImpact.currentTotal.toFixed(2)}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Delta</p>
                      <p className={`text-lg font-semibold ${
                        comparison.financialImpact.delta >= 0 ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {comparison.financialImpact.delta >= 0 ? '+' : ''}
                        €{Math.abs(comparison.financialImpact.delta).toFixed(2)}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Change %</p>
                      <p className={`text-lg font-semibold ${
                        comparison.financialImpact.deltaPercentage >= 0 ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {comparison.financialImpact.deltaPercentage >= 0 ? '+' : ''}
                        {comparison.financialImpact.deltaPercentage.toFixed(1)}%
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Risk Flags */}
              {deltaReport.details.riskFlags.length > 0 && (
                <Card className="border-amber-200 bg-amber-50">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-amber-900">
                      <AlertTriangle className="h-5 w-5" />
                      Risk Flags
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2">
                      {deltaReport.details.riskFlags.map((flag, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-sm text-amber-900">
                          <span className="text-amber-600">•</span>
                          {flag}
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              )}

              {/* Changes Details */}
              <Tabs defaultValue="modified" className="w-full">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="added">
                    Added ({comparison.addedCount})
                  </TabsTrigger>
                  <TabsTrigger value="modified">
                    Modified ({comparison.modifiedCount})
                  </TabsTrigger>
                  <TabsTrigger value="removed">
                    Removed ({comparison.removedCount})
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="added" className="space-y-4">
                  {deltaReport.sections.added.map((change, idx) => (
                    <Card key={idx} className="border-green-200">
                      <CardContent className="pt-6">
                        <div className="flex items-start justify-between">
                          <div className="space-y-1 flex-1">
                            <div className="flex items-center gap-2">
                              <Badge variant="default" className="bg-green-600">Added</Badge>
                              <span className="font-medium">{change.lineItem.lawyer_name}</span>
                              <span className="text-sm text-muted-foreground">
                                {change.lineItem.entry_date}
                              </span>
                            </div>
                            <p className="text-sm text-muted-foreground">
                              {change.lineItem.narrative}
                            </p>
                            <div className="flex gap-4 text-sm">
                              <span>{change.lineItem.hours_worked}h</span>
                              <span>@ €{change.lineItem.hourly_rate}/h</span>
                              <span className="font-semibold">
                                €{change.lineItem.line_amount}
                              </span>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                  {deltaReport.sections.added.length === 0 && (
                    <p className="text-center text-muted-foreground py-8">
                      No line items added
                    </p>
                  )}
                </TabsContent>

                <TabsContent value="modified" className="space-y-4">
                  {deltaReport.sections.modified.map((change, idx) => (
                    <Card key={idx} className="border-amber-200">
                      <CardContent className="pt-6">
                        <div className="space-y-3">
                          <div className="flex items-center gap-2">
                            <Badge variant="default" className="bg-amber-600">Modified</Badge>
                            <span className="font-medium">{change.lineItem.lawyer_name}</span>
                            <span className="text-sm text-muted-foreground">
                              {change.lineItem.entry_date}
                            </span>
                          </div>
                          {change.changes && change.changes.length > 0 && (
                            <div className="space-y-2 pl-4 border-l-2 border-amber-300">
                              {change.changes.map((fieldChange, fIdx) => (
                                <div key={fIdx} className="text-sm">
                                  <span className="font-medium">{fieldChange.label}:</span>
                                  <span className="text-muted-foreground ml-2">
                                    {String(fieldChange.oldValue)}
                                  </span>
                                  <span className="mx-2">→</span>
                                  <span className="font-semibold">
                                    {String(fieldChange.newValue)}
                                  </span>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                  {deltaReport.sections.modified.length === 0 && (
                    <p className="text-center text-muted-foreground py-8">
                      No line items modified
                    </p>
                  )}
                </TabsContent>

                <TabsContent value="removed" className="space-y-4">
                  {deltaReport.sections.removed.map((change, idx) => (
                    <Card key={idx} className="border-red-200">
                      <CardContent className="pt-6">
                        <div className="flex items-start justify-between">
                          <div className="space-y-1 flex-1 opacity-75">
                            <div className="flex items-center gap-2">
                              <Badge variant="default" className="bg-red-600">Removed</Badge>
                              <span className="font-medium">{change.lineItem.lawyer_name}</span>
                              <span className="text-sm text-muted-foreground">
                                {change.lineItem.entry_date}
                              </span>
                            </div>
                            <p className="text-sm text-muted-foreground line-through">
                              {change.lineItem.narrative}
                            </p>
                            <div className="flex gap-4 text-sm">
                              <span>{change.lineItem.hours_worked}h</span>
                              <span>@ €{change.lineItem.hourly_rate}/h</span>
                              <span className="font-semibold">
                                €{change.lineItem.line_amount}
                              </span>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                  {deltaReport.sections.removed.length === 0 && (
                    <p className="text-center text-muted-foreground py-8">
                      No line items removed
                    </p>
                  )}
                </TabsContent>
              </Tabs>

              {/* Export Button */}
              <div className="flex justify-end pt-4">
                <Button onClick={handleExportCSV} variant="outline" className="gap-2">
                  <Download className="h-4 w-4" />
                  Export to CSV
                </Button>
              </div>
            </div>
          </ScrollArea>
        ) : (
          <div className="text-center py-8 text-muted-foreground">
            No comparison data available
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
