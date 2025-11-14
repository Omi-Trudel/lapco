import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Upload, FileSpreadsheet, AlertCircle, CheckCircle2, Info } from "lucide-react";
import { useInvoiceImport } from "@/hooks/useInvoiceImport";
import { useMandatesQuery } from "@/hooks/queries/useMandatesQuery";
import { useProvidersQuery } from "@/hooks/queries/useProvidersQuery";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";

interface InvoiceUploadDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function InvoiceUploadDialogNew({
  open,
  onOpenChange,
}: InvoiceUploadDialogProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [selectedMandateId, setSelectedMandateId] = useState<string>("");
  const [selectedAnbieterId, setSelectedAnbieterId] = useState<string>("");
  
  const importMutation = useInvoiceImport();
  const { activeMandates = [] } = useMandatesQuery();
  const { filteredProviders = [] } = useProvidersQuery();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.name.endsWith(".csv")) {
        return;
      }
      setSelectedFile(file);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile || !selectedMandateId || !selectedAnbieterId) {
      return;
    }

    const result = await importMutation.mutateAsync({
      file: selectedFile,
      mandateId: selectedMandateId,
      anbieterId: selectedAnbieterId,
    });

    if (result.success) {
      setSelectedFile(null);
      setSelectedMandateId("");
      setSelectedAnbieterId("");
      onOpenChange(false);
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  };

  const result = importMutation.data;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Upload Invoice CSV</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <Alert>
            <Info className="h-4 w-4" />
            <AlertDescription>
              <div className="space-y-1 text-sm">
                <p className="font-medium">Required CSV columns:</p>
                <ul className="list-disc list-inside space-y-0.5 text-muted-foreground">
                  <li>invoice_number, invoice_date, timesheet_code</li>
                  <li>line_amount, entry_date</li>
                  <li>Optional: line_item_id (auto-generated if not provided)</li>
                  <li>Optional: hours_worked, hourly_rate, lawyer_name, narrative</li>
                </ul>
                <p className="mt-2 text-muted-foreground">
                  Resubmitting an existing invoice will create a new version with change tracking.
                </p>
              </div>
            </AlertDescription>
          </Alert>

          {result && result.errors && result.errors.length > 0 && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                <div className="space-y-1">
                  <p className="font-medium">Validation Errors:</p>
                  <ul className="list-disc list-inside space-y-1 text-sm">
                    {result.errors.slice(0, 5).map((err, idx) => (
                      <li key={idx}>
                        Row {err.row}: {err.field} - {err.message}
                      </li>
                    ))}
                    {result.errors.length > 5 && (
                      <li className="text-muted-foreground">
                        ... and {result.errors.length - 5} more errors
                      </li>
                    )}
                  </ul>
                </div>
              </AlertDescription>
            </Alert>
          )}

          {result && result.success && (
            <Alert>
              <CheckCircle2 className="h-4 w-4 text-green-600" />
              <AlertDescription>
                <div className="space-y-2">
                  <p className="font-medium">
                    {result.isResubmission
                      ? `Invoice resubmitted successfully (v${result.newVersion})`
                      : "Invoice imported successfully"}
                  </p>
                  <div className="flex flex-wrap gap-2 text-sm">
                    <Badge variant="secondary">
                      {result.lineItemsProcessed} items processed
                    </Badge>
                    {result.isResubmission && (
                      <>
                        {result.lineItemsChanged! > 0 && (
                          <Badge variant="outline">
                            {result.lineItemsChanged} changed
                          </Badge>
                        )}
                        {result.lineItemsAdded! > 0 && (
                          <Badge variant="outline">
                            {result.lineItemsAdded} added
                          </Badge>
                        )}
                        {result.lineItemsRemoved! > 0 && (
                          <Badge variant="outline">
                            {result.lineItemsRemoved} removed
                          </Badge>
                        )}
                      </>
                    )}
                  </div>
                </div>
              </AlertDescription>
            </Alert>
          )}

          <div className="space-y-2">
            <Label htmlFor="mandate-select">Matter *</Label>
            <Select
              value={selectedMandateId}
              onValueChange={setSelectedMandateId}
              disabled={importMutation.isPending}
            >
              <SelectTrigger id="mandate-select">
                <SelectValue placeholder="Select active matter..." />
              </SelectTrigger>
              <SelectContent>
                {activeMandates.map((mandate) => (
                  <SelectItem key={mandate.id} value={mandate.id}>
                    {mandate.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="anbieter-select">Law Firm *</Label>
            <Select
              value={selectedAnbieterId}
              onValueChange={setSelectedAnbieterId}
              disabled={importMutation.isPending}
            >
              <SelectTrigger id="anbieter-select">
                <SelectValue placeholder="Select law firm..." />
              </SelectTrigger>
              <SelectContent>
                {filteredProviders.map((provider) => (
                  <SelectItem key={provider.id} value={provider.id}>
                    {provider.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="csv-file">Select CSV File</Label>
            <div className="flex items-center gap-2">
              <Input
                id="csv-file"
                type="file"
                accept=".csv"
                onChange={handleFileChange}
                disabled={importMutation.isPending}
                className="cursor-pointer"
              />
              <FileSpreadsheet className="h-5 w-5 text-muted-foreground flex-shrink-0" />
            </div>
            {selectedFile && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <CheckCircle2 className="h-4 w-4 text-green-600" />
                <span>
                  {selectedFile.name} ({formatFileSize(selectedFile.size)})
                </span>
              </div>
            )}
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button
              variant="outline"
              onClick={() => {
                setSelectedFile(null);
                onOpenChange(false);
              }}
              disabled={importMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              onClick={handleUpload}
              disabled={!selectedFile || importMutation.isPending || !selectedMandateId || !selectedAnbieterId}
            >
              {importMutation.isPending ? (
                <>
                  <Upload className="mr-2 h-4 w-4 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <Upload className="mr-2 h-4 w-4" />
                  Import Invoice
                </>
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
