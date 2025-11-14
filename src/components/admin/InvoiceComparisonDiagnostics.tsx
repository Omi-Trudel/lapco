import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { InvoiceDiagnosticService, DiagnosticResult } from "@/services/invoice/InvoiceDiagnosticService";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { CheckCircle2, XCircle, AlertTriangle, Play, FileSearch } from "lucide-react";
import { toast } from "sonner";

export function InvoiceComparisonDiagnostics() {
  const [selectedInvoiceId, setSelectedInvoiceId] = useState<string | null>(null);
  const [diagnosticResults, setDiagnosticResults] = useState<DiagnosticResult[] | null>(null);
  const [isRunning, setIsRunning] = useState(false);

  // Fetch available invoices
  const { data: invoices, isLoading: loadingInvoices } = useQuery({
    queryKey: ['invoices-for-diagnostics'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('invoices')
        .select('id, invoice_number, version_number, total_amount, created_at')
        .order('created_at', { ascending: false })
        .limit(50);

      if (error) throw error;
      return data;
    }
  });

  const runDiagnostics = async () => {
    if (!selectedInvoiceId) {
      toast.error('Please select an invoice first');
      return;
    }

    setIsRunning(true);
    setDiagnosticResults(null);

    try {
      const results = await InvoiceDiagnosticService.runFullDiagnostics(selectedInvoiceId);
      setDiagnosticResults(results);
      
      const failedChecks = results.filter(r => r.status === 'fail').length;
      const warningChecks = results.filter(r => r.status === 'warning').length;
      
      if (failedChecks > 0) {
        toast.error(`${failedChecks} critical issues found`);
      } else if (warningChecks > 0) {
        toast.warning(`${warningChecks} warnings found`);
      } else {
        toast.success('All diagnostic checks passed!');
      }
    } catch (error) {
      console.error('Diagnostic error:', error);
      toast.error('Failed to run diagnostics');
    } finally {
      setIsRunning(false);
    }
  };

  const getStatusIcon = (status: DiagnosticResult['status']) => {
    switch (status) {
      case 'pass':
        return <CheckCircle2 className="h-5 w-5 text-success" />;
      case 'fail':
        return <XCircle className="h-5 w-5 text-destructive" />;
      case 'warning':
        return <AlertTriangle className="h-5 w-5 text-warning" />;
    }
  };

  const getStatusBadgeVariant = (status: DiagnosticResult['status']) => {
    switch (status) {
      case 'pass':
        return 'default';
      case 'fail':
        return 'destructive';
      case 'warning':
        return 'secondary';
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileSearch className="h-5 w-5" />
            Invoice Comparison Diagnostics
          </CardTitle>
          <CardDescription>
            Validate invoice comparison data integrity by checking for missing history records, 
            duplicate line items, hash calculation mismatches, and more
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-4 items-end">
            <div className="flex-1">
              <label className="text-sm font-medium mb-2 block">Select Invoice</label>
              <Select
                value={selectedInvoiceId || undefined}
                onValueChange={setSelectedInvoiceId}
                disabled={loadingInvoices || isRunning}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Choose an invoice to analyze" />
                </SelectTrigger>
                <SelectContent>
                  {invoices?.map(invoice => (
                    <SelectItem key={invoice.id} value={invoice.id}>
                      {invoice.invoice_number} (v{invoice.version_number}) - €{invoice.total_amount}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button 
              onClick={runDiagnostics} 
              disabled={!selectedInvoiceId || isRunning}
              className="gap-2"
            >
              <Play className="h-4 w-4" />
              {isRunning ? 'Running Diagnostics...' : 'Run Diagnostics'}
            </Button>
          </div>

          {diagnosticResults && (
            <Alert>
              <AlertDescription>
                Diagnostic checks completed. Review the results below for any issues.
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      {diagnosticResults && (
        <div className="space-y-4">
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {diagnosticResults.map((result, idx) => (
              <Card key={idx} className="relative">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm font-medium">
                      {result.checkName}
                    </CardTitle>
                    {getStatusIcon(result.status)}
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-2xl font-bold">
                        {result.issueCount}
                      </span>
                      <Badge variant={getStatusBadgeVariant(result.status)}>
                        {result.status.toUpperCase()}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {result.issueCount === 0 ? 'No issues found' : 
                       result.issueCount === 1 ? '1 issue found' : 
                       `${result.issueCount} issues found`}
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Detailed Results */}
          <Card>
            <CardHeader>
              <CardTitle>Detailed Results</CardTitle>
              <CardDescription>
                Expand each section to view specific issues and recommendations
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Accordion type="single" collapsible className="w-full">
                {diagnosticResults.map((result, idx) => (
                  <AccordionItem key={idx} value={`item-${idx}`}>
                    <AccordionTrigger>
                      <div className="flex items-center gap-3 w-full">
                        {getStatusIcon(result.status)}
                        <span className="flex-1 text-left">{result.checkName}</span>
                        <Badge variant={getStatusBadgeVariant(result.status)} className="mr-2">
                          {result.issueCount} {result.issueCount === 1 ? 'issue' : 'issues'}
                        </Badge>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent>
                      <div className="space-y-4 pt-4">
                        {/* Recommendation */}
                        <Alert>
                          <AlertDescription>
                            <strong>Recommendation:</strong> {result.recommendation}
                          </AlertDescription>
                        </Alert>

                        {/* Details Table */}
                        {result.details && result.details.length > 0 && (
                          <div className="border rounded-lg overflow-hidden">
                            <Table>
                              <TableHeader>
                                <TableRow>
                                  {Object.keys(result.details[0]).map(key => (
                                    <TableHead key={key} className="capitalize">
                                      {key.replace(/_/g, ' ')}
                                    </TableHead>
                                  ))}
                                </TableRow>
                              </TableHeader>
                              <TableBody>
                                {result.details.slice(0, 10).map((detail, detailIdx) => (
                                  <TableRow key={detailIdx}>
                                    {Object.values(detail).map((value, valIdx) => (
                                      <TableCell key={valIdx} className="font-mono text-xs">
                                        {typeof value === 'object' ? 
                                          JSON.stringify(value, null, 2) : 
                                          String(value)}
                                      </TableCell>
                                    ))}
                                  </TableRow>
                                ))}
                              </TableBody>
                            </Table>
                            {result.details.length > 10 && (
                              <div className="p-3 bg-muted text-sm text-muted-foreground text-center">
                                Showing 10 of {result.details.length} issues
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
