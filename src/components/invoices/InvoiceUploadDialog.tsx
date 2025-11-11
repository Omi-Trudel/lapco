import { useState } from "react";
import { Upload, FileText, AlertCircle, CheckCircle, Brain } from "lucide-react";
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
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";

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
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<any>(null);
  const { toast } = useToast();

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

      // Don't auto-close - let user trigger AI analysis
      if (uploadResult.success && uploadResult.invoiceId) {
        // Keep dialog open for analysis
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

  const handleAnalyze = async () => {
    if (!result?.invoiceId) return;

    setAnalyzing(true);
    setAnalysisResult(null);

    try {
      const { data, error } = await supabase.functions.invoke('analyze-invoice', {
        body: { invoiceId: result.invoiceId }
      });

      if (error) throw error;

      setAnalysisResult(data);
      
      toast({
        title: "Analysis Complete",
        description: `${data.summary.autoApproved} auto-approved, ${data.summary.needsReview} need review, ${data.summary.autoRejected} auto-rejected`,
      });

      // Close dialog after successful analysis
      setTimeout(() => {
        onSuccess?.(result.invoiceId!);
        handleClose();
      }, 2000);
    } catch (error: any) {
      console.error('Analysis failed:', error);
      toast({
        title: "Analysis Failed",
        description: error.message || "Failed to analyze invoice",
        variant: "destructive"
      });
    } finally {
      setAnalyzing(false);
    }
  };

  const handleClose = () => {
    onOpenChange(false);
    setFile(null);
    setResult(null);
    setSelectedMandateId("");
    setSelectedAnbieterId("");
    setAnalyzing(false);
    setAnalysisResult(null);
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

          {/* Analysis Progress */}
          {analyzing && (
            <Alert className="border-primary">
              <Brain className="h-4 w-4" />
              <AlertDescription>
                <div className="flex items-center gap-3">
                  <LoadingSpinner size="sm" />
                  <div>
                    <p className="font-medium">Analyzing invoice with AI...</p>
                    <p className="text-sm text-muted-foreground mt-1">
                      Running rule-based checks and AI analysis (narrative quality, scope authorization, anomaly detection)
                    </p>
                  </div>
                </div>
              </AlertDescription>
            </Alert>
          )}

          {/* Analysis Results */}
          {analysisResult && (
            <Alert className="border-green-500">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <AlertDescription>
                <p className="font-medium">Analysis Complete</p>
                <div className="grid grid-cols-3 gap-2 mt-2 text-sm">
                  <div>
                    <span className="text-green-600 font-medium">{analysisResult.summary.autoApproved}</span>
                    <span className="text-muted-foreground"> auto-approved</span>
                  </div>
                  <div>
                    <span className="text-yellow-600 font-medium">{analysisResult.summary.needsReview}</span>
                    <span className="text-muted-foreground"> need review</span>
                  </div>
                  <div>
                    <span className="text-red-600 font-medium">{analysisResult.summary.autoRejected}</span>
                    <span className="text-muted-foreground"> auto-rejected</span>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  Auto-approval rate: {analysisResult.summary.autoApprovalRate}
                </p>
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
            <Button variant="outline" onClick={handleClose} disabled={uploading || analyzing}>
              {result?.success && !analyzing ? "Close" : "Cancel"}
            </Button>
            
            {!result?.success ? (
              <Button 
                onClick={handleUpload} 
                disabled={!file || !selectedMandateId || !selectedAnbieterId || uploading}
              >
                {uploading ? "Uploading..." : "Upload Invoice"}
              </Button>
            ) : (
              <Button 
                onClick={handleAnalyze} 
                disabled={analyzing || !!analysisResult}
                className="gap-2"
              >
                {analyzing ? (
                  <>
                    <LoadingSpinner size="sm" />
                    Analyzing...
                  </>
                ) : analysisResult ? (
                  <>
                    <CheckCircle className="h-4 w-4" />
                    Analysis Complete
                  </>
                ) : (
                  <>
                    <Brain className="h-4 w-4" />
                    Analyze with AI
                  </>
                )}
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
