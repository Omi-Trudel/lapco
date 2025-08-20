import { useState } from "react";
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
  const [selectedFirm, setSelectedFirm] = useState<string | null>(null);

  // Mock data for comparison
  const firms = [
    {
      id: "firm-a",
      name: "Firma A",
      totalBid: 89000,
      rank: 1,
      phases: [
        { name: "Untersuchung", amount: 22000, rank: 1 },
        { name: "Schriftsätze", amount: 35000, rank: 1 },
        { name: "Verhandlung", amount: 18000, rank: 2 },
        { name: "Abschluss", amount: 14000, rank: 1 }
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
        { name: "Untersuchung", amount: 23000, rank: 2 },
        { name: "Schriftsätze", amount: 36000, rank: 2 },
        { name: "Verhandlung", amount: 17000, rank: 1 },
        { name: "Abschluss", amount: 16000, rank: 3 }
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
        { name: "Untersuchung", amount: 24000, rank: 3 },
        { name: "Schriftsätze", amount: 38000, rank: 3 },
        { name: "Verhandlung", amount: 19000, rank: 3 },
        { name: "Abschluss", amount: 14000, rank: 1 }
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
        { name: "Untersuchung", amount: 25000, rank: 4 },
        { name: "Schriftsätze", amount: 39000, rank: 4 },
        { name: "Verhandlung", amount: 20000, rank: 4 },
        { name: "Abschluss", amount: 14000, rank: 1 }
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
            Keine aktive Auktion verfügbar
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
                <p className="text-2xl font-bold">€89.000</p>
                <p className="text-xs text-muted-foreground">Bestes Gebot</p>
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
                <p className="text-xs text-muted-foreground">Max. Ersparnis</p>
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
                <p className="text-xs text-muted-foreground">Aktive Bieter</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center space-x-2">
              <Target className="h-8 w-8 text-warning" />
              <div>
                <p className="text-2xl font-bold">€9.000</p>
                <p className="text-xs text-muted-foreground">Spread (H-L)</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="overview">Gesamtübersicht</TabsTrigger>
          <TabsTrigger value="phases">Phasen-Heatmap</TabsTrigger>
          <TabsTrigger value="activity">Aktivität</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Firmen-Ranking</CardTitle>
              <CardDescription>
                Aktuelle Rangfolge aller Teilnehmer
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
                            {firm.bids} Gebote • Letzte Aktivität: {firm.lastBid}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-xl font-bold">€{firm.totalBid.toLocaleString()}</p>
                        <p className="text-sm text-accent">
                          -{firm.savingsPercent}% (€{firm.savings.toLocaleString()})
                        </p>
                      </div>
                    </div>

                    {selectedFirm === firm.id && (
                      <div className="mt-4 pt-4 border-t border-border">
                        <h4 className="font-medium mb-3">Phasen-Details:</h4>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                          {firm.phases.map((phase, index) => (
                            <div key={index} className="text-center p-2 bg-background rounded">
                              <p className="text-sm font-medium">{phase.name}</p>
                              <p className="text-lg font-bold">€{phase.amount.toLocaleString()}</p>
                              <p className={`text-xs ${getPhaseRankColor(phase.rank)}`}>
                                Rang #{phase.rank}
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
              <CardTitle>Phasen-Heatmap</CardTitle>
              <CardDescription>
                Vergleich der Gebote pro Phase
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left p-2">Firma</th>
                      <th className="text-center p-2">Untersuchung</th>
                      <th className="text-center p-2">Schriftsätze</th>
                      <th className="text-center p-2">Verhandlung</th>
                      <th className="text-center p-2">Abschluss</th>
                      <th className="text-center p-2">Gesamt</th>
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
                              €{phase.amount.toLocaleString()}
                              <br />
                              <span className="text-xs">#{phase.rank}</span>
                            </div>
                          </td>
                        ))}
                        <td className="text-center p-2">
                          <div className={`p-2 rounded font-bold ${getRankColor(firm.rank)}`}>
                            €{firm.totalBid.toLocaleString()}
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
              <CardTitle>Aktivitätsverlauf</CardTitle>
              <CardDescription>
                Bieteraktivität und -trends
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {firms.map((firm) => (
                  <div key={firm.id} className="border border-border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-medium">{firm.name}</h3>
                      <Badge variant="outline">{firm.bids} Gebote</Badge>
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Aktivität</span>
                        <span>{Math.round((firm.bids / 12) * 100)}%</span>
                      </div>
                      <Progress value={(firm.bids / 12) * 100} className="h-2" />
                      <p className="text-xs text-muted-foreground">
                        Letzte Aktivität: {firm.lastBid}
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
          <CardTitle>Auktionsabschluss</CardTitle>
          <CardDescription>
            Wählen Sie den Gewinner oder setzen Sie die Auktion fort
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex space-x-4">
            <Button variant="professional" className="flex-1">
              Firma A als Gewinner festlegen
            </Button>
            <Button variant="outline">
              True-Up Fenster öffnen
            </Button>
            <Button variant="outline">
              Auktion verlängern
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}