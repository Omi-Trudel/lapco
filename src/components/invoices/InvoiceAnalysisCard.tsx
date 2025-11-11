import { Brain, AlertTriangle, CheckCircle, XCircle, TrendingUp, Shield } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Button } from "@/components/ui/button";
import { useState } from "react";

interface InvoiceAnalysisCardProps {
  analysis: {
    risk_score: number;
    recommended_action: string;
    ai_reasoning?: string;
    narrative_quality_score?: number;
    narrative_issues?: string[];
    authorization_status?: string;
    authorization_reasoning?: string;
    suggested_work_package?: string;
    allocation_reasoning?: string;
    anomaly_detected?: boolean;
    anomaly_description?: string;
    has_duplicate?: boolean;
    exceeds_rate_cap?: boolean;
    rate_cap_amount?: number;
    actual_rate?: number;
    missing_required_fields?: string[];
    billing_period_violation?: boolean;
    excessive_hours?: boolean;
  } | null;
}

export function InvoiceAnalysisCard({ analysis }: InvoiceAnalysisCardProps) {
  const [isOpen, setIsOpen] = useState(false);

  if (!analysis) {
    return (
      <Card className="bg-muted/30">
        <CardContent className="p-3">
          <p className="text-xs text-muted-foreground italic">
            No analysis available - click "Analyze with AI" after upload
          </p>
        </CardContent>
      </Card>
    );
  }

  const getRiskColor = (score: number) => {
    if (score === 0) return "text-green-600";
    if (score < 30) return "text-yellow-600";
    if (score < 70) return "text-orange-600";
    return "text-red-600";
  };

  const getRiskBg = (score: number) => {
    if (score === 0) return "bg-green-50 border-green-200";
    if (score < 30) return "bg-yellow-50 border-yellow-200";
    if (score < 70) return "bg-orange-50 border-orange-200";
    return "bg-red-50 border-red-200";
  };

  const getActionBadge = (action: string) => {
    switch (action) {
      case "auto_approve":
        return (
          <Badge variant="outline" className="border-green-500 text-green-700 bg-green-50">
            <CheckCircle className="h-3 w-3 mr-1" />
            Auto-Approve
          </Badge>
        );
      case "review":
        return (
          <Badge variant="outline" className="border-yellow-500 text-yellow-700 bg-yellow-50">
            <AlertTriangle className="h-3 w-3 mr-1" />
            Needs Review
          </Badge>
        );
      case "auto_reject":
        return (
          <Badge variant="outline" className="border-red-500 text-red-700 bg-red-50">
            <XCircle className="h-3 w-3 mr-1" />
            Auto-Reject
          </Badge>
        );
      default:
        return null;
    }
  };

  return (
    <Card className={`${getRiskBg(analysis.risk_score)} border`}>
      <CardContent className="p-3">
        <Collapsible open={isOpen} onOpenChange={setIsOpen}>
          <div className="space-y-2">
            {/* Header */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Brain className="h-4 w-4 text-primary" />
                <span className="text-sm font-medium">AI Analysis</span>
              </div>
              <div className="flex items-center gap-2">
                <span className={`text-lg font-bold ${getRiskColor(analysis.risk_score)}`}>
                  {analysis.risk_score}
                </span>
                <span className="text-xs text-muted-foreground">/100</span>
                {getActionBadge(analysis.recommended_action)}
              </div>
            </div>

            {/* Risk Progress Bar */}
            <div className="space-y-1">
              <Progress value={analysis.risk_score} className="h-2" />
              <p className="text-xs text-muted-foreground">Risk Score</p>
            </div>

            {/* Quick Indicators */}
            <div className="flex flex-wrap gap-2">
              {analysis.narrative_quality_score !== undefined && (
                <Badge variant="outline" className="text-xs">
                  <TrendingUp className="h-3 w-3 mr-1" />
                  Narrative: {analysis.narrative_quality_score}/10
                </Badge>
              )}
              {analysis.authorization_status && (
                <Badge
                  variant="outline"
                  className={`text-xs ${
                    analysis.authorization_status === "AUTHORIZED"
                      ? "border-green-500 text-green-700"
                      : analysis.authorization_status === "NOT_AUTHORIZED"
                      ? "border-red-500 text-red-700"
                      : "border-yellow-500 text-yellow-700"
                  }`}
                >
                  <Shield className="h-3 w-3 mr-1" />
                  {analysis.authorization_status}
                </Badge>
              )}
              {analysis.anomaly_detected && (
                <Badge variant="outline" className="text-xs border-red-500 text-red-700">
                  <AlertTriangle className="h-3 w-3 mr-1" />
                  Anomaly
                </Badge>
              )}
            </div>

            {/* AI Reasoning Summary */}
            {analysis.ai_reasoning && (
              <p className="text-xs text-muted-foreground line-clamp-2">
                {analysis.ai_reasoning}
              </p>
            )}

            {/* Expand Button */}
            <CollapsibleTrigger asChild>
              <Button variant="ghost" size="sm" className="w-full text-xs h-7">
                {isOpen ? "Show Less" : "Show Details"}
              </Button>
            </CollapsibleTrigger>

            {/* Detailed Analysis */}
            <CollapsibleContent className="space-y-3 pt-2 border-t">
              {/* Rule-Based Issues */}
              {(analysis.has_duplicate || analysis.exceeds_rate_cap || analysis.billing_period_violation || analysis.excessive_hours || (analysis.missing_required_fields && analysis.missing_required_fields.length > 0)) && (
                <div className="space-y-1">
                  <p className="text-xs font-medium">Rule-Based Issues:</p>
                  <ul className="text-xs text-muted-foreground space-y-1">
                    {analysis.has_duplicate && (
                      <li className="flex items-start gap-1">
                        <XCircle className="h-3 w-3 text-red-600 mt-0.5" />
                        <span>Duplicate entry detected</span>
                      </li>
                    )}
                    {analysis.exceeds_rate_cap && (
                      <li className="flex items-start gap-1">
                        <XCircle className="h-3 w-3 text-red-600 mt-0.5" />
                        <span>
                          Rate exceeds cap: €{analysis.actual_rate} vs €{analysis.rate_cap_amount}
                        </span>
                      </li>
                    )}
                    {analysis.billing_period_violation && (
                      <li className="flex items-start gap-1">
                        <XCircle className="h-3 w-3 text-red-600 mt-0.5" />
                        <span>Work date outside mandate period</span>
                      </li>
                    )}
                    {analysis.excessive_hours && (
                      <li className="flex items-start gap-1">
                        <XCircle className="h-3 w-3 text-red-600 mt-0.5" />
                        <span>Excessive hours detected</span>
                      </li>
                    )}
                    {analysis.missing_required_fields && analysis.missing_required_fields.length > 0 && (
                      <li className="flex items-start gap-1">
                        <XCircle className="h-3 w-3 text-red-600 mt-0.5" />
                        <span>Missing fields: {analysis.missing_required_fields.join(", ")}</span>
                      </li>
                    )}
                  </ul>
                </div>
              )}

              {/* Narrative Quality */}
              {analysis.narrative_quality_score !== undefined && (
                <div className="space-y-1">
                  <p className="text-xs font-medium">Narrative Quality: {analysis.narrative_quality_score}/10</p>
                  {analysis.narrative_issues && analysis.narrative_issues.length > 0 && (
                    <ul className="text-xs text-muted-foreground space-y-1">
                      {analysis.narrative_issues.map((issue, idx) => (
                        <li key={idx} className="flex items-start gap-1">
                          <AlertTriangle className="h-3 w-3 text-yellow-600 mt-0.5" />
                          <span>{issue}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}

              {/* Authorization */}
              {analysis.authorization_status && (
                <div className="space-y-1">
                  <p className="text-xs font-medium">Authorization: {analysis.authorization_status}</p>
                  {analysis.authorization_reasoning && (
                    <p className="text-xs text-muted-foreground">{analysis.authorization_reasoning}</p>
                  )}
                </div>
              )}

              {/* Allocation */}
              {analysis.suggested_work_package && (
                <div className="space-y-1">
                  <p className="text-xs font-medium text-orange-700">
                    Wrong Allocation - Should be: {analysis.suggested_work_package}
                  </p>
                  {analysis.allocation_reasoning && (
                    <p className="text-xs text-muted-foreground">{analysis.allocation_reasoning}</p>
                  )}
                </div>
              )}

              {/* Anomaly */}
              {analysis.anomaly_detected && analysis.anomaly_description && (
                <div className="space-y-1">
                  <p className="text-xs font-medium text-red-700">Anomaly Detected</p>
                  <p className="text-xs text-muted-foreground">{analysis.anomaly_description}</p>
                </div>
              )}

              {/* Full AI Reasoning */}
              {analysis.ai_reasoning && (
                <div className="space-y-1">
                  <p className="text-xs font-medium">Complete Analysis:</p>
                  <p className="text-xs text-muted-foreground">{analysis.ai_reasoning}</p>
                </div>
              )}
            </CollapsibleContent>
          </div>
        </Collapsible>
      </CardContent>
    </Card>
  );
}
