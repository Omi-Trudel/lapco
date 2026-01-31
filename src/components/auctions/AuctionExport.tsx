import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Download, FileText, BarChart3, Users, Clock, Award } from "lucide-react";

interface AuctionExportProps {
  auctionData: any;
}

export function AuctionExport({ auctionData }: AuctionExportProps) {
  const { t, i18n } = useTranslation(['auctions', 'common']);
  const [selectedExports, setSelectedExports] = useState<string[]>([
    "final_results",
    "bid_history",
    "audit_trail"
  ]);
  const [exportFormat, setExportFormat] = useState("pdf");

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat(i18n.language === 'de' ? 'de-DE' : 'en-GB', {
      style: 'currency',
      currency: 'EUR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  // Mock auction results
  const auctionResults = {
    title: "M&A-Transaktion Q1 2024",
    duration: "2h 45min",
    totalBids: 32,
    participants: 4,
    extensions: 3,
    savings: {
      amount: 11000,
      percentage: 11.0,
      originalBudget: 100000
    },
    winner: {
      name: "Firma A",
      finalBid: 89000,
      phases: [
        { name: t('auctions:comparison.investigation'), amount: 22000 },
        { name: t('auctions:comparison.documents'), amount: 35000 },
        { name: t('auctions:comparison.negotiation'), amount: 18000 },
        { name: t('auctions:comparison.closing'), amount: 14000 }
      ]
    },
    finalRankings: [
      { rank: 1, firm: "Firma A", bid: 89000, savings: 11000 },
      { rank: 2, firm: "Firma B", bid: 92000, savings: 8000 },
      { rank: 3, firm: "Firma C", bid: 95000, savings: 5000 },
      { rank: 4, firm: "Firma D", bid: 98000, savings: 2000 }
    ]
  };

  const exportOptions = [
    {
      id: "final_results",
      name: t('auctions:export.finalResults'),
      description: t('auctions:export.finalResultsDesc'),
      icon: <Award className="h-4 w-4" />
    },
    {
      id: "bid_history",
      name: t('auctions:export.bidHistory'),
      description: t('auctions:export.bidHistoryDesc'),
      icon: <BarChart3 className="h-4 w-4" />
    },
    {
      id: "audit_trail",
      name: t('auctions:export.auditTrail'),
      description: t('auctions:export.auditTrailDesc'),
      icon: <FileText className="h-4 w-4" />
    },
    {
      id: "participant_details",
      name: t('auctions:export.participantDetails'),
      description: t('auctions:export.participantDetailsDesc'),
      icon: <Users className="h-4 w-4" />
    },
    {
      id: "time_analysis",
      name: t('auctions:export.timeAnalysis'),
      description: t('auctions:export.timeAnalysisDesc'),
      icon: <Clock className="h-4 w-4" />
    }
  ];

  const handleExportToggle = (exportId: string) => {
    setSelectedExports(prev => 
      prev.includes(exportId)
        ? prev.filter(id => id !== exportId)
        : [...prev, exportId]
    );
  };

  const handleExport = () => {
    // Mock export functionality
    // Export data with selected options
    // In real implementation, this would trigger the actual export
  };

  if (!auctionData) {
    return (
      <Card>
        <CardContent className="pt-6">
          <p className="text-center text-muted-foreground">
            {t('auctions:export.noCompletedAuction')}
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Auction Summary */}
      <Card>
        <CardHeader>
          <CardTitle>{t('auctions:export.auctionSummary')}</CardTitle>
          <CardDescription>
            {auctionResults.title}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div className="text-center">
              <p className="text-3xl font-bold text-accent">{formatCurrency(auctionResults.savings.amount)}</p>
              <p className="text-sm text-muted-foreground">{t('auctions:export.savings')} ({auctionResults.savings.percentage}%)</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold">{auctionResults.totalBids}</p>
              <p className="text-sm text-muted-foreground">{t('auctions:export.totalBids')}</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold">{auctionResults.participants}</p>
              <p className="text-sm text-muted-foreground">{t('auctions:export.participants')}</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold">{auctionResults.duration}</p>
              <p className="text-sm text-muted-foreground">{t('auctions:export.duration')}</p>
            </div>
          </div>

          <Separator className="my-4" />

          <div>
            <h3 className="font-semibold mb-3">{t('auctions:export.winner')}: {auctionResults.winner.name}</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {auctionResults.winner.phases.map((phase, index) => (
                <div key={index} className="bg-accent-soft p-3 rounded-lg text-center">
                  <p className="text-sm font-medium">{phase.name}</p>
                  <p className="text-lg font-bold">{formatCurrency(phase.amount)}</p>
                </div>
              ))}
            </div>
            <div className="mt-3 text-right">
              <p className="text-xl font-bold">
                {t('auctions:export.totalAmount')}: {formatCurrency(auctionResults.winner.finalBid)}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Final Rankings */}
      <Card>
        <CardHeader>
          <CardTitle>{t('auctions:export.finalRanking')}</CardTitle>
          <CardDescription>
            {t('auctions:export.finalRankingDesc')}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {auctionResults.finalRankings.map((result) => (
              <div key={result.rank} className="flex items-center justify-between p-3 border border-border rounded-lg">
                <div className="flex items-center space-x-3">
                  <Badge 
                    className={
                      result.rank === 1 ? "bg-accent text-accent-foreground" :
                      result.rank === 2 ? "bg-warning text-warning-foreground" :
                      "bg-muted text-muted-foreground"
                    }
                  >
                    #{result.rank}
                  </Badge>
                  <span className="font-medium">{result.firm}</span>
                </div>
                <div className="text-right">
                  <p className="font-bold">{formatCurrency(result.bid)}</p>
                  <p className="text-sm text-accent">-{formatCurrency(result.savings)}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Export Options */}
      <Card>
        <CardHeader>
          <CardTitle>{t('auctions:export.exportOptions')}</CardTitle>
          <CardDescription>
            {t('auctions:export.exportOptionsDesc')}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {exportOptions.map((option) => (
              <div key={option.id} className="flex items-start space-x-3 p-3 border border-border rounded-lg">
                <Checkbox
                  id={option.id}
                  checked={selectedExports.includes(option.id)}
                  onCheckedChange={() => handleExportToggle(option.id)}
                />
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-1">
                    {option.icon}
                    <label htmlFor={option.id} className="font-medium cursor-pointer">
                      {option.name}
                    </label>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {option.description}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <div>
              <label htmlFor="exportFormat" className="text-sm font-medium">
                {t('auctions:export.exportFormat')}:
              </label>
              <Select value={exportFormat} onValueChange={setExportFormat}>
                <SelectTrigger className="w-32 ml-2">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pdf">PDF</SelectItem>
                  <SelectItem value="csv">CSV</SelectItem>
                  <SelectItem value="xlsx">Excel</SelectItem>
                  <SelectItem value="json">JSON</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Button 
              onClick={handleExport}
              variant="professional"
              className="flex items-center space-x-2"
              disabled={selectedExports.length === 0}
            >
              <Download className="h-4 w-4" />
              <span>{t('auctions:export.exportButton', { count: selectedExports.length })}</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Compliance & Security */}
      <Card>
        <CardHeader>
          <CardTitle>{t('auctions:export.compliance')}</CardTitle>
          <CardDescription>
            {t('auctions:export.complianceDesc')}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center space-x-2">
              <Badge variant="outline" className="text-accent border-accent">
                ✓ {t('auctions:export.auditTrailImmutable')}
              </Badge>
              <span className="text-sm text-muted-foreground">
                {t('auctions:export.allActivitiesCryptographicallySecured')}
              </span>
            </div>

            <div className="flex items-center space-x-2">
              <Badge variant="outline" className="text-accent border-accent">
                ✓ {t('auctions:export.anonymityGuaranteed')}
              </Badge>
              <span className="text-sm text-muted-foreground">
                {t('auctions:export.firmMasksPreserved')}
              </span>
            </div>

            <div className="flex items-center space-x-2">
              <Badge variant="outline" className="text-accent border-accent">
                ✓ {t('auctions:export.gdprCompliant')}
              </Badge>
              <span className="text-sm text-muted-foreground">
                {t('auctions:export.allExportsCompliant')}
              </span>
            </div>

            <div className="flex items-center space-x-2">
              <Badge variant="outline" className="text-accent border-accent">
                ✓ {t('auctions:export.tieBreakerDocumented')}
              </Badge>
              <span className="text-sm text-muted-foreground">
                {t('auctions:export.decisionsForEqualBids')}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
