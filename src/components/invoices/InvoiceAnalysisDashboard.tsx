import { useState, useMemo } from "react";
import { Brain, Filter, TrendingUp, AlertTriangle, CheckCircle, XCircle, Info } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Progress } from "@/components/ui/progress";
import { useInvoiceAnalysis } from "@/hooks/useInvoiceAnalysis";
import { useInvoiceById } from "@/hooks/useInvoices";
import { InvoiceAnalysisCard } from "./InvoiceAnalysisCard";

interface InvoiceAnalysisDashboardProps {
  invoiceId: string;
}

export function InvoiceAnalysisDashboard({ invoiceId }: InvoiceAnalysisDashboardProps) {
  const { data: analysisData = [], isLoading } = useInvoiceAnalysis(invoiceId);
  const { data: invoice } = useInvoiceById(invoiceId);
  const [activeTab, setActiveTab] = useState("all");

  const stats = useMemo(() => {
    const total = analysisData.length;
    const autoApproved = analysisData.filter((a: any) => a.recommended_action === "auto_approve").length;
    const needsReview = analysisData.filter((a: any) => a.recommended_action === "review").length;
    const autoRejected = analysisData.filter((a: any) => a.recommended_action === "auto_reject").length;
    
    const avgRiskScore = total > 0 
      ? analysisData.reduce((sum: number, a: any) => sum + (a.risk_score || 0), 0) / total 
      : 0;

    const avgNarrativeQuality = analysisData.filter((a: any) => a.narrative_quality_score).length > 0
      ? analysisData
          .filter((a: any) => a.narrative_quality_score)
          .reduce((sum: number, a: any) => sum + a.narrative_quality_score, 0) / 
        analysisData.filter((a: any) => a.narrative_quality_score).length
      : null;

    const authorizationIssues = analysisData.filter(
      (a: any) => a.authorization_status === "NOT_AUTHORIZED" || a.authorization_status === "UNCLEAR"
    ).length;

    const anomaliesDetected = analysisData.filter((a: any) => a.anomaly_detected).length;

    return {
      total,
      autoApproved,
      needsReview,
      autoRejected,
      avgRiskScore,
      avgNarrativeQuality,
      authorizationIssues,
      anomaliesDetected,
      autoApprovalRate: total > 0 ? ((autoApproved / total) * 100).toFixed(1) : "0"
    };
  }, [analysisData]);

  const filteredData = useMemo(() => {
    switch (activeTab) {
      case "auto_approve":
        return analysisData.filter((a: any) => a.recommended_action === "auto_approve");
      case "review":
        return analysisData.filter((a: any) => a.recommended_action === "review");
      case "auto_reject":
        return analysisData.filter((a: any) => a.recommended_action === "auto_reject");
      default:
        return analysisData;
    }
  }, [analysisData, activeTab]);

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            <span className="ml-3 text-muted-foreground">Loading analysis...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (analysisData.length === 0) {
    return (
      <div className="space-y-4">
        <Card>
          <CardContent className="p-6">
            <div className="text-center text-muted-foreground">
              <Brain className="h-12 w-12 mx-auto mb-3 opacity-50" />
              <p className="font-medium">No analysis data available</p>
              <p className="text-sm mt-1">Click "Analyze with AI" after uploading an invoice</p>
            </div>
          </CardContent>
        </Card>

        {/* AI Analysis Scope Information - Demo Card */}
        <Card className="bg-blue-50/50 border-blue-200">
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <Info className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />
              <div>
                <h4 className="font-semibold text-blue-900 mb-2">
                  The following will be analyzed by AI (Release 2)
                </h4>
                <ul className="text-sm text-blue-800 space-y-1 list-disc list-inside">
                  <li>Rate Exceeds Agreed Cap</li>
                  <li>Unauthorized Work</li>
                  <li>Insufficient Narrative Detail</li>
                  <li>Wrong Billing Period</li>
                  <li>Duplicate Entry</li>
                  <li>Excessive Hours Claimed</li>
                  <li>Billed to Wrong Matter</li>
                  <li>Missing Pre-Approval</li>
                  <li>Other (Specify in Comments)</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Avg Risk Score</p>
                <p className="text-2xl font-bold">{stats.avgRiskScore.toFixed(0)}</p>
              </div>
              <AlertTriangle className="h-8 w-8 text-orange-500 opacity-50" />
            </div>
            <Progress value={stats.avgRiskScore} className="mt-2" />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Auto-Approval Rate</p>
                <p className="text-2xl font-bold">{stats.autoApprovalRate}%</p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-500 opacity-50" />
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              {stats.autoApproved} of {stats.total} items
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Needs Review</p>
                <p className="text-2xl font-bold">{stats.needsReview}</p>
              </div>
              <Filter className="h-8 w-8 text-yellow-500 opacity-50" />
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              {stats.autoRejected} auto-rejected
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Issues Detected</p>
                <p className="text-2xl font-bold">{stats.authorizationIssues + stats.anomaliesDetected}</p>
              </div>
              <XCircle className="h-8 w-8 text-red-500 opacity-50" />
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              {stats.authorizationIssues} auth, {stats.anomaliesDetected} anomalies
            </p>
          </CardContent>
        </Card>
      </div>

      {/* AI Analysis Scope Information - Demo Card */}
      <Card className="bg-blue-50/50 border-blue-200">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <Info className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />
            <div>
              <h4 className="font-semibold text-blue-900 mb-2">
                The following will be analyzed by AI (Release 2)
              </h4>
              <ul className="text-sm text-blue-800 space-y-1 list-disc list-inside">
                <li>Rate Exceeds Agreed Cap</li>
                <li>Unauthorized Work</li>
                <li>Insufficient Narrative Detail</li>
                <li>Wrong Billing Period</li>
                <li>Duplicate Entry</li>
                <li>Excessive Hours Claimed</li>
                <li>Billed to Wrong Matter</li>
                <li>Missing Pre-Approval</li>
                <li>Other (Specify in Comments)</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* AI Quality Metrics */}
      {stats.avgNarrativeQuality !== null && (
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-primary" />
                <span className="font-medium">Average Narrative Quality</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-2xl font-bold">{stats.avgNarrativeQuality.toFixed(1)}</span>
                <span className="text-muted-foreground">/10</span>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Filtered Results */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Brain className="h-5 w-5" />
                Analysis Results
              </CardTitle>
              <CardDescription>
                AI-powered analysis with rule-based checks
              </CardDescription>
            </div>
            <Badge variant="outline">
              {stats.total} line items analyzed
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="all">
                All ({stats.total})
              </TabsTrigger>
              <TabsTrigger value="auto_approve">
                <CheckCircle className="h-4 w-4 mr-1" />
                Auto-Approve ({stats.autoApproved})
              </TabsTrigger>
              <TabsTrigger value="review">
                <AlertTriangle className="h-4 w-4 mr-1" />
                Review ({stats.needsReview})
              </TabsTrigger>
              <TabsTrigger value="auto_reject">
                <XCircle className="h-4 w-4 mr-1" />
                Reject ({stats.autoRejected})
              </TabsTrigger>
            </TabsList>

            <ScrollArea className="h-[500px] mt-4">
              <div className="space-y-3 pr-4">
                {filteredData.length === 0 ? (
                  <div className="text-center text-muted-foreground py-8">
                    <p>No items in this category</p>
                  </div>
                ) : (
                  filteredData.map((analysis: any) => (
                    <div key={analysis.id} className="space-y-2">
                      <div className="text-sm font-medium">
                        Line Item: {analysis.line_item_id.slice(0, 8)}...
                      </div>
                      <InvoiceAnalysisCard analysis={analysis} />
                    </div>
                  ))
                )}
              </div>
            </ScrollArea>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
