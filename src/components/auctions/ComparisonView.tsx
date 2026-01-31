import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Award, TrendingDown, TrendingUp, Users, Target } from "lucide-react";

interface ComparisonViewProps {
  auctionData: any;
}

export function ComparisonView({ auctionData }: ComparisonViewProps) {
  const { t, i18n } = useTranslation(['auctions', 'common']);
  const [selectedFirm, setSelectedFirm] = useState<string | null>(null);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat(i18n.language === 'de' ? 'de-DE' : 'en-GB', {
      style: 'currency',
      currency: 'EUR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  // Mock data for comparison
  const firms = [
    {
      id: "firm-a",
      name: "Firma A",
      totalBid: 89000,
      rank: 1,
      phases: [
        { name: t('auctions:comparison.investigation'), amount: 22000, rank: 1 },
        { name: t('auctions:comparison.documents'), amount: 35000, rank: 1 },
        { name: t('auctions:comparison.negotiation'), amount: 18000, rank: 2 },
        { name: t('auctions:comparison.closing'), amount: 14000, rank: 1 }
      ],
      savings: 11000,
      savingsPercent: 11.0,
      bids: 8,
      lastBid: "2 min ago"
    },
    {
      id: "firm-b",
      name: "Firma B",
      totalBid: 92000,
      rank: 2,
      phases: [
        { name: t('auctions:comparison.investigation'), amount: 23000, rank: 2 },
        { name: t('auctions:comparison.documents'), amount: 36000, rank: 2 },
        { name: t('auctions:comparison.negotiation'), amount: 17000, rank: 1 },
        { name: t('auctions:comparison.closing'), amount: 16000, rank: 3 }
      ],
      savings: 8000,
      savingsPercent: 8.0,
      bids: 12,
      lastBid: "30 sec ago"
    },
    {
      id: "firm-c",
      name: "Firma C",
      totalBid: 95000,
      rank: 3,
      phases: [
        { name: t('auctions:comparison.investigation'), amount: 24000, rank: 3 },
        { name: t('auctions:comparison.documents'), amount: 38000, rank: 3 },
        { name: t('auctions:comparison.negotiation'), amount: 19000, rank: 3 },
        { name: t('auctions:comparison.closing'), amount: 14000, rank: 1 }
      ],
      savings: 5000,
      savingsPercent: 5.0,
      bids: 6,
      lastBid: "45 sec ago"
    },
    {
      id: "firm-d",
      name: "Firma D",
      totalBid: 98000,
      rank: 4,
      phases: [
        { name: t('auctions:comparison.investigation'), amount: 25000, rank: 4 },
        { name: t('auctions:comparison.documents'), amount: 39000, rank: 4 },
        { name: t('auctions:comparison.negotiation'), amount: 20000, rank: 4 },
        { name: t('auctions:comparison.closing'), amount: 14000, rank: 1 }
      ],
      savings: 2000,
      savingsPercent: 2.0,
      bids: 4,
      lastBid: "1 min ago"
    }
  ];

  const getRankColor = (rank: number) => {
    switch (rank) {
      case 1: return "bg-accent text-accent-foreground";
      case 2: return "bg-warning text-warning-foreground";
      case 3: return "bg-orange-500 text-white";
      default: return "bg-destructive text-destructive-foreground";
    }
  };

  const getPhaseRankColor = (rank: number) => {
    switch (rank) {
      case 1: return "text-accent font-bold";
      case 2: return "text-warning font-bold";
      default: return "text-muted-foreground";
    }
  };

  if (!auctionData) {
    return (
      <Card>
        <CardContent className="pt-6">
          <p className="text-center text-muted-foreground">
            {t('auctions:comparison.noActiveAuction')}
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center space-x-2">
              <Award className="h-8 w-8 text-accent" />
              <div>
                <p className="text-2xl font-bold">{formatCurrency(89000)}</p>
                <p className="text-xs text-muted-foreground">{t('auctions:comparison.bestBid')}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center space-x-2">
              <TrendingDown className="h-8 w-8 text-accent" />
              <div>
                <p className="text-2xl font-bold">11%</p>
                <p className="text-xs text-muted-foreground">{t('auctions:comparison.maxSavings')}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center space-x-2">
              <Users className="h-8 w-8 text-primary" />
              <div>
                <p className="text-2xl font-bold">4/4</p>
                <p className="text-xs text-muted-foreground">{t('auctions:comparison.activeBidders')}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center space-x-2">
              <Target className="h-8 w-8 text-warning" />
              <div>
                <p className="text-2xl font-bold">{formatCurrency(9000)}</p>
                <p className="text-xs text-muted-foreground">{t('auctions:comparison.spreadHighLow')}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="overview">{t('auctions:comparison.overview')}</TabsTrigger>
          <TabsTrigger value="phases">{t('auctions:comparison.phaseHeatmap')}</TabsTrigger>
          <TabsTrigger value="activity">{t('auctions:comparison.activity')}</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>{t('auctions:comparison.firmRanking')}</CardTitle>
              <CardDescription>
                {t('auctions:comparison.firmRankingDesc')}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {firms.map((firm) => (
                  <div
                    key={firm.id}
                    className={`border rounded-lg p-4 cursor-pointer transition-all ${
                      selectedFirm === firm.id ? 'border-primary bg-primary-soft' : 'border-border hover:border-primary/50'
                    }`}
                    onClick={() => setSelectedFirm(selectedFirm === firm.id ? null : firm.id)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <Badge className={getRankColor(firm.rank)}>
                          #{firm.rank}
                        </Badge>
                        <div>
                          <h3 className="font-medium">{firm.name}</h3>
                          <p className="text-sm text-muted-foreground">
                            {firm.bids} {t('auctions:comparison.bids')} • {t('auctions:comparison.lastActivity')}: {firm.lastBid}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-xl font-bold">{formatCurrency(firm.totalBid)}</p>
                        <p className="text-sm text-accent">
                          -{firm.savingsPercent}% ({formatCurrency(firm.savings)})
                        </p>
                      </div>
                    </div>

                    {selectedFirm === firm.id && (
                      <div className="mt-4 pt-4 border-t border-border">
                        <h4 className="font-medium mb-3">{t('auctions:comparison.phaseDetails')}:</h4>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                          {firm.phases.map((phase, index) => (
                            <div key={index} className="text-center p-2 bg-background rounded">
                              <p className="text-sm font-medium">{phase.name}</p>
                              <p className="text-lg font-bold">{formatCurrency(phase.amount)}</p>
                              <p className={`text-xs ${getPhaseRankColor(phase.rank)}`}>
                                {t('auctions:bidderConsole.rank')} #{phase.rank}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="phases" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>{t('auctions:comparison.phaseHeatmapTitle')}</CardTitle>
              <CardDescription>
                {t('auctions:comparison.phaseHeatmapDesc')}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left p-2">{t('auctions:comparison.firm')}</th>
                      <th className="text-center p-2">{t('auctions:comparison.investigation')}</th>
                      <th className="text-center p-2">{t('auctions:comparison.documents')}</th>
                      <th className="text-center p-2">{t('auctions:comparison.negotiation')}</th>
                      <th className="text-center p-2">{t('auctions:comparison.closing')}</th>
                      <th className="text-center p-2">{t('auctions:comparison.total')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {firms.map((firm) => (
                      <tr key={firm.id} className="border-b">
                        <td className="p-2 font-medium">{firm.name}</td>
                        {firm.phases.map((phase, index) => (
                          <td key={index} className="text-center p-2">
                            <div className={`p-2 rounded text-sm ${
                              phase.rank === 1 ? 'bg-accent-soft text-accent' :
                              phase.rank === 2 ? 'bg-warning-soft text-warning' :
                              'bg-muted text-muted-foreground'
                            }`}>
                              {formatCurrency(phase.amount)}
                              <br />
                              <span className="text-xs">#{phase.rank}</span>
                            </div>
                          </td>
                        ))}
                        <td className="text-center p-2">
                          <div className={`p-2 rounded font-bold ${getRankColor(firm.rank)}`}>
                            {formatCurrency(firm.totalBid)}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="activity" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>{t('auctions:comparison.activityLog')}</CardTitle>
              <CardDescription>
                {t('auctions:comparison.activityLogDesc')}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {firms.map((firm) => (
                  <div key={firm.id} className="border border-border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-medium">{firm.name}</h3>
                      <Badge variant="outline">{firm.bids} {t('auctions:comparison.bids')}</Badge>
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>{t('auctions:comparison.activity')}</span>
                        <span>{Math.round((firm.bids / 12) * 100)}%</span>
                      </div>
                      <Progress value={(firm.bids / 12) * 100} className="h-2" />
                      <p className="text-xs text-muted-foreground">
                        {t('auctions:comparison.lastActivity')}: {firm.lastBid}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Action Buttons */}
      <Card>
        <CardHeader>
          <CardTitle>{t('auctions:comparison.auctionEnd')}</CardTitle>
          <CardDescription>
            {t('auctions:comparison.auctionEndDesc')}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex space-x-4">
            <Button variant="professional" className="flex-1">
              {t('auctions:comparison.setAsWinner', { name: 'Firma A' })}
            </Button>
            <Button variant="outline">
              {t('auctions:comparison.openTrueUpWindow')}
            </Button>
            <Button variant="outline">
              {t('auctions:comparison.extendAuction')}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
