import { useState } from "react";
import { Upload, FileText, AlertCircle, CheckCircle } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { InvoiceService } from "@/services/invoiceService";
import type { InvoiceSubmissionResult } from "@/types/invoice";
import { useMandatesQuery } from "@/hooks/queries/useMandatesQuery";
import { useProvidersQuery } from "@/hooks/queries/useProvidersQuery";

interface InvoiceUploadDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: (invoiceId: string) => void;
}

export function InvoiceUploadDialog({
  open,
  onOpenChange,
  onSuccess,
}: InvoiceUploadDialogProps) {
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState<InvoiceSubmissionResult | null>(null);
  const [selectedMandateId, setSelectedMandateId] = useState<string>("");
  const [selectedAnbieterId, setSelectedAnbieterId] = useState<string>("");

  // Fetch active mandates and providers
  const { activeMandates = [] } = useMandatesQuery();
  const { filteredProviders = [] } = useProvidersQuery();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile && selectedFile.type === "text/csv") {
      setFile(selectedFile);
      setResult(null);
    }
  };

  const handleUpload = async () => {
    if (!file || !selectedMandateId || !selectedAnbieterId) return;

    setUploading(true);
    setResult(null);

    try {
      const uploadResult = await InvoiceService.importInvoiceFromCSV(
        file,
        selectedMandateId,
        selectedAnbieterId
      );
      setResult(uploadResult);

      if (uploadResult.success && uploadResult.invoiceId) {
        setTimeout(() => {
          onSuccess?.(uploadResult.invoiceId!);
          onOpenChange(false);
          setFile(null);
          setResult(null);
        }, 2000);
      }
    } catch (error) {
      setResult({
        success: false,
        errors: ["Failed to upload invoice"],
      });
    } finally {
      setUploading(false);
    }
  };

  const handleClose = () => {
    onOpenChange(false);
    setFile(null);
    setResult(null);
    setSelectedMandateId("");
    setSelectedAnbieterId("");
  };

  const selectedMandate = activeMandates.find((m) => m.id === selectedMandateId);
  const selectedAnbieter = filteredProviders.find((p) => p.id === selectedAnbieterId);

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Upload Invoice</DialogTitle>
          <DialogDescription>
            Import invoice data from a CSV file. Ensure the file includes all
            required fields.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Matter Selection */}
          <div className="space-y-2">
            <Label htmlFor="mandate-select">Matter *</Label>
            <Select
              value={selectedMandateId}
              onValueChange={setSelectedMandateId}
              disabled={uploading}
            >
              <SelectTrigger id="mandate-select">
                <SelectValue placeholder="Select active matter..." />
              </SelectTrigger>
              <SelectContent>
                {activeMandates.map((mandate) => (
                  <SelectItem key={mandate.id} value={mandate.id}>
                    {mandate.title}
                    {mandate.matter_type && ` - ${mandate.matter_type}`}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {selectedMandate && (
              <p className="text-xs text-muted-foreground">
                Selected: {selectedMandate.title}
              </p>
            )}
          </div>

          {/* Law Firm Selection */}
          <div className="space-y-2">
            <Label htmlFor="anbieter-select">Law Firm *</Label>
            <Select
              value={selectedAnbieterId}
              onValueChange={setSelectedAnbieterId}
              disabled={uploading}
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
            {selectedAnbieter && (
              <p className="text-xs text-muted-foreground">
                Selected: {selectedAnbieter.name}
              </p>
            )}
          </div>

          {/* File upload area */}
          <div className="border-2 border-dashed rounded-lg p-6 text-center">
            <input
              type="file"
              accept=".csv"
              onChange={handleFileChange}
              className="hidden"
              id="csv-upload"
              disabled={uploading}
            />
            <label
              htmlFor="csv-upload"
              className="cursor-pointer flex flex-col items-center space-y-2"
            >
              {file ? (
                <>
                  <FileText className="h-12 w-12 text-primary" />
                  <p className="text-sm font-medium">{file.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {(file.size / 1024).toFixed(2)} KB
                  </p>
                </>
              ) : (
                <>
                  <Upload className="h-12 w-12 text-muted-foreground" />
                  <p className="text-sm font-medium">
                    Click to upload CSV file
                  </p>
                  <p className="text-xs text-muted-foreground">
                    or drag and drop
                  </p>
                </>
              )}
            </label>
          </div>

          {/* Result messages */}
          {result && (
            <Alert
              variant={result.success ? "default" : "destructive"}
              className={result.success ? "border-green-500" : ""}
            >
              {result.success ? (
                <CheckCircle className="h-4 w-4" />
              ) : (
                <AlertCircle className="h-4 w-4" />
              )}
              <AlertDescription>
                {result.success ? (
                  <div>
                    <p className="font-medium">Invoice uploaded successfully!</p>
                    <p className="text-sm mt-1">
                      {result.lineItemsImported} line items imported
                    </p>
                  </div>
                ) : (
                  <div>
                    <p className="font-medium">Upload failed</p>
                    <ul className="list-disc list-inside text-sm mt-1">
                      {result.errors?.map((error, i) => (
                        <li key={i}>{error}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </AlertDescription>
            </Alert>
          )}

          {/* CSV format info */}
          <div className="bg-muted p-3 rounded-lg text-xs space-y-1">
            <p className="font-medium">Required CSV columns:</p>
            <p className="text-muted-foreground">
              invoice_number, invoice_date, currency, timesheet_code, line_amount
            </p>
            <p className="font-medium mt-2">Optional columns:</p>
            <p className="text-muted-foreground">
              narrative, hours_worked, hourly_rate, lawyer_name,
              seniority_level, billing_period
            </p>
            <p className="text-xs text-green-600 mt-2 font-medium">
              ✓ Matter and Law Firm are selected above (no need in CSV)
            </p>
          </div>

          {/* Actions */}
          <div className="flex justify-end space-x-2">
            <Button variant="outline" onClick={handleClose} disabled={uploading}>
              Cancel
            </Button>
            <Button 
              onClick={handleUpload} 
              disabled={!file || !selectedMandateId || !selectedAnbieterId || uploading}
            >
              {uploading ? "Uploading..." : "Upload Invoice"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
