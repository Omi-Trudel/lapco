import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { importTimesheetTestData } from '@/services/timesheetTestDataGenerator';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Loader2, CheckCircle2, AlertCircle, Download } from 'lucide-react';

interface ImportResult {
  batchId: string;
  itemCount: number;
  totalAmount: number;
  importDate: string;
}

export function TimesheetTestDataGenerator() {
  const [mandateId, setMandateId] = useState('');
  const [anbieterId, setAnbieterId] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [importResult, setImportResult] = useState<ImportResult | null>(null);
  const [verificationData, setVerificationData] = useState<any[]>([]);
  const [isVerifying, setIsVerifying] = useState(false);
  const { toast } = useToast();

  const handleGenerate = async () => {
    if (!mandateId || !anbieterId) {
      toast({
        title: 'Missing Information',
        description: 'Please provide both Mandate ID and Anbieter ID',
        variant: 'destructive',
      });
      return;
    }

    setIsGenerating(true);
    setImportResult(null);
    setVerificationData([]);

    try {
      const result = await importTimesheetTestData(mandateId, anbieterId);

      if (result.success && result.batchId) {
        // Fetch batch details
        const { data: batchData } = await supabase
          .from('timesheet_import_batches')
          .select('*')
          .eq('id', result.batchId)
          .single();

        if (batchData) {
          setImportResult({
            batchId: result.batchId,
            itemCount: batchData.total_items,
            totalAmount: batchData.total_billing_amount,
            importDate: batchData.import_date,
          });

          toast({
            title: 'Success!',
            description: `Generated and imported ${batchData.total_items} timesheet items`,
          });

          // Auto-verify after successful import
          await verifyImport(result.batchId);
        }
      } else {
        throw new Error(result.error || 'Import failed');
      }
    } catch (error: any) {
      console.error('Error generating test data:', error);
      toast({
        title: 'Import Failed',
        description: error.message || 'Failed to import test data',
        variant: 'destructive',
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const verifyImport = async (batchId: string) => {
    setIsVerifying(true);
    try {
      const { data, error } = await supabase
        .from('timesheet_items')
        .select(`
          id,
          timesheet_code,
          entry_date,
          lawyer_name,
          seniority_level,
          hours_worked,
          hourly_rate,
          billing_amount,
          narrative,
          work_packages!inner(phase_name, name)
        `)
        .eq('import_batch_id', batchId)
        .order('entry_date', { ascending: false })
        .limit(10);

      if (error) throw error;

      setVerificationData(data || []);
    } catch (error: any) {
      console.error('Error verifying import:', error);
      toast({
        title: 'Verification Failed',
        description: error.message,
        variant: 'destructive',
      });
    } finally {
      setIsVerifying(false);
    }
  };

  const loadExistingBatch = async () => {
    if (!importResult?.batchId) return;
    await verifyImport(importResult.batchId);
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Download className="h-5 w-5" />
            Project Exit - Test Data Generator
          </CardTitle>
          <CardDescription>
            Generate 300 realistic timesheet line items for M&A "Project Exit" distributed across 16 work packages
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="mandateId">Mandate ID</Label>
              <Input
                id="mandateId"
                placeholder="Enter mandate UUID"
                value={mandateId}
                onChange={(e) => setMandateId(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                The mandate must exist and have matching work packages with timesheet codes
              </p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="anbieterId">Anbieter ID</Label>
              <Input
                id="anbieterId"
                placeholder="Enter anbieter UUID"
                value={anbieterId}
                onChange={(e) => setAnbieterId(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                The external law firm providing these timesheet entries
              </p>
            </div>
          </div>

          <Button
            onClick={handleGenerate}
            disabled={isGenerating || !mandateId || !anbieterId}
            className="w-full"
          >
            {isGenerating ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Generating 300 Items...
              </>
            ) : (
              <>
                <Download className="mr-2 h-4 w-4" />
                Generate & Import Test Data
              </>
            )}
          </Button>

          {importResult && (
            <Alert className="border-green-500 bg-green-50 dark:bg-green-950">
              <CheckCircle2 className="h-4 w-4 text-green-600" />
              <AlertDescription className="text-green-800 dark:text-green-200">
                <div className="space-y-1">
                  <p className="font-semibold">Import Successful!</p>
                  <div className="text-sm space-y-1">
                    <p>Batch ID: <code className="text-xs bg-white dark:bg-black px-1 rounded">{importResult.batchId}</code></p>
                    <p>Items Imported: <strong>{importResult.itemCount}</strong></p>
                    <p>Total Amount: <strong>€{importResult.totalAmount.toLocaleString('de-DE', { minimumFractionDigits: 2 })}</strong></p>
                    <p>Import Date: <strong>{new Date(importResult.importDate).toLocaleString('de-DE')}</strong></p>
                  </div>
                </div>
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      {importResult && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Verification - Sample Data (Latest 10 Items)</span>
              <Button
                variant="outline"
                size="sm"
                onClick={loadExistingBatch}
                disabled={isVerifying}
              >
                {isVerifying ? (
                  <>
                    <Loader2 className="mr-2 h-3 w-3 animate-spin" />
                    Loading...
                  </>
                ) : (
                  'Refresh'
                )}
              </Button>
            </CardTitle>
            <CardDescription>
              Preview of imported timesheet items with work package allocation
            </CardDescription>
          </CardHeader>
          <CardContent>
            {verificationData.length > 0 ? (
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Code</TableHead>
                      <TableHead>Work Package</TableHead>
                      <TableHead>Lawyer</TableHead>
                      <TableHead>Seniority</TableHead>
                      <TableHead className="text-right">Hours</TableHead>
                      <TableHead className="text-right">Rate</TableHead>
                      <TableHead className="text-right">Amount</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {verificationData.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell className="text-sm">
                          {new Date(item.entry_date).toLocaleDateString('de-DE')}
                        </TableCell>
                        <TableCell className="font-mono text-xs">{item.timesheet_code}</TableCell>
                        <TableCell className="text-sm">
                          <div className="space-y-0.5">
                            <div className="font-medium">{item.work_packages.name}</div>
                            <div className="text-xs text-muted-foreground">{item.work_packages.phase_name}</div>
                          </div>
                        </TableCell>
                        <TableCell className="text-sm">{item.lawyer_name}</TableCell>
                        <TableCell className="text-sm">{item.seniority_level}</TableCell>
                        <TableCell className="text-right font-mono">{item.hours_worked.toFixed(2)}</TableCell>
                        <TableCell className="text-right font-mono">
                          €{item.hourly_rate.toFixed(0)}
                        </TableCell>
                        <TableCell className="text-right font-mono font-semibold">
                          €{item.billing_amount.toFixed(2)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            ) : (
              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  No data to display. Click "Refresh" to load verification data.
                </AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
