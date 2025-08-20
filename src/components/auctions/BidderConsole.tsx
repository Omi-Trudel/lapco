import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AlertTriangle, Clock, TrendingDown, TrendingUp, Award } from "lucide-react";

interface BidderConsoleProps {
  auctionData: any;
}

export function BidderConsole({ auctionData }: BidderConsoleProps) {
  const [currentRank, setCurrentRank] = useState(2);
  const [totalPrice, setTotalPrice] = useState(95000);
  const [phaseOffers, setPhaseOffers] = useState([
    { name: "Untersuchung", amount: 24000, original: 25000 },
    { name: "Schriftsätze", amount: 38000, original: 40000 },
    { name: "Verhandlung", amount: 19000, original: 20000 },
    { name: "Abschluss", amount: 14000, original: 15000 }
  ]);
  const [lowestBid, setLowestBid] = useState(92000);
  const [timeRemaining, setTimeRemaining] = useState(1847); // seconds
  const [lastUpdate, setLastUpdate] = useState("vor 23 Sekunden");

  useEffect(() => {
    const interval = setInterval(() => {
      setTimeRemaining((prev) => prev > 0 ? prev - 1 : 0);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  const getRankBadgeColor = (rank: number) => {
    if (rank === 1) return "bg-accent text-accent-foreground";
    if (rank === 2) return "bg-warning text-warning-foreground";
    return "bg-destructive text-destructive-foreground";
  };

  const handleQuickRevision = (newPrice: number) => {
    setTotalPrice(newPrice);
    // Proportional adjustment of phases
    const factor = newPrice / phaseOffers.reduce((sum, phase) => sum + phase.amount, 0);
    setPhaseOffers(phases => phases.map(phase => ({
      ...phase,
      amount: Math.round(phase.amount * factor)
    })));
  };

  const handlePhaseUpdate = (index: number, newAmount: number) => {
    const newPhases = [...phaseOffers];
    newPhases[index].amount = newAmount;
    setPhaseOffers(newPhases);
    setTotalPrice(newPhases.reduce((sum, phase) => sum + phase.amount, 0));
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
      {/* Status Header */}
      <Card className="border-primary">
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className={`inline-flex items-center justify-center w-16 h-16 rounded-full text-2xl font-bold ${getRankBadgeColor(currentRank)}`}>
                #{currentRank}
              </div>
              <p className="text-sm text-muted-foreground mt-2">Aktueller Rang</p>
            </div>

            <div className="text-center">
              <div className="flex items-center justify-center space-x-2">
                <Clock className="h-5 w-5 text-destructive" />
                <span className="text-2xl font-bold text-destructive">{formatTime(timeRemaining)}</span>
              </div>
              <p className="text-sm text-muted-foreground">Verbleibende Zeit</p>
            </div>

            <div className="text-center">
              <p className="text-2xl font-bold">€{totalPrice.toLocaleString()}</p>
              <p className="text-sm text-muted-foreground">Ihr aktuelles Gebot</p>
            </div>

            <div className="text-center">
              <p className="text-2xl font-bold text-accent">€{lowestBid.toLocaleString()}</p>
              <p className="text-sm text-muted-foreground">Niedrigstes Gebot</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Time Extension Warning */}
      {timeRemaining < 300 && (
        <Card className="border-warning bg-warning-soft">
          <CardContent className="pt-6">
            <div className="flex items-center space-x-2">
              <AlertTriangle className="h-5 w-5 text-warning" />
              <p className="text-warning font-medium">
                Achtung: Jede Änderung in den letzten 5 Minuten verlängert die Auktion um weitere 5 Minuten
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Bidding Interface */}
      <Tabs defaultValue="quick" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="quick">Schnellrevision</TabsTrigger>
          <TabsTrigger value="detailed">Detailrevision</TabsTrigger>
        </TabsList>

        <TabsContent value="quick" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Schnellrevision - Gesamtpreis</CardTitle>
              <CardDescription>
                Passen Sie den Gesamtpreis an. Die Phasen werden proportional angepasst.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="totalPrice">Neuer Gesamtpreis (EUR)</Label>
                <Input
                  id="totalPrice"
                  type="number"
                  value={totalPrice}
                  onChange={(e) => setTotalPrice(Number(e.target.value))}
                  className="text-lg font-bold"
                />
              </div>

              <div className="flex space-x-4">
                <Button
                  variant="outline"
                  onClick={() => handleQuickRevision(lowestBid - 1000)}
                  className="flex-1"
                >
                  <TrendingDown className="h-4 w-4 mr-2" />
                  Unterbieten (-€1.000)
                </Button>
                <Button
                  variant="professional"
                  onClick={() => handleQuickRevision(totalPrice)}
                  className="flex-1"
                >
                  Gebot abgeben
                </Button>
              </div>

              <div className="text-sm text-muted-foreground space-y-1">
                <p>Differenz zum niedrigsten Gebot: €{(totalPrice - lowestBid).toLocaleString()}</p>
                <p>Letzte Aktualisierung: {lastUpdate}</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="detailed" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Detailrevision - Phasenbasiert</CardTitle>
              <CardDescription>
                Passen Sie jede Phase individuell an
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {phaseOffers.map((phase, index) => (
                <div key={index} className="border border-border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <Label htmlFor={`phase-${index}`} className="font-medium">
                      {phase.name}
                    </Label>
                    <Badge variant="outline">
                      {phase.amount < phase.original ? (
                        <span className="text-accent">-€{(phase.original - phase.amount).toLocaleString()}</span>
                      ) : phase.amount > phase.original ? (
                        <span className="text-destructive">+€{(phase.amount - phase.original).toLocaleString()}</span>
                      ) : (
                        "Unverändert"
                      )}
                    </Badge>
                  </div>
                  <Input
                    id={`phase-${index}`}
                    type="number"
                    value={phase.amount}
                    onChange={(e) => handlePhaseUpdate(index, Number(e.target.value))}
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    Original: €{phase.original.toLocaleString()}
                  </p>
                </div>
              ))}

              <div className="border-t pt-4">
                <div className="flex justify-between items-center text-lg font-bold">
                  <span>Gesamtsumme:</span>
                  <span>€{phaseOffers.reduce((sum, phase) => sum + phase.amount, 0).toLocaleString()}</span>
                </div>
              </div>

              <Button variant="professional" className="w-full">
                Detailliertes Gebot abgeben
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Current Standings */}
      <Card>
        <CardHeader>
          <CardTitle>Aktuelle Rangliste</CardTitle>
          <CardDescription>
            Sichtbarkeit: Rank + Lowest (Ihr Rang + niedrigstes Gebot)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-accent-soft rounded-lg">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-accent text-accent-foreground rounded-full flex items-center justify-center font-bold">
                  1
                </div>
                <span className="font-medium">Niedrigstes Gebot</span>
              </div>
              <span className="font-bold">€{lowestBid.toLocaleString()}</span>
            </div>

            <div className="flex items-center justify-between p-3 bg-warning-soft rounded-lg">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-warning text-warning-foreground rounded-full flex items-center justify-center font-bold">
                  {currentRank}
                </div>
                <span className="font-medium">Ihr Gebot</span>
              </div>
              <span className="font-bold">€{totalPrice.toLocaleString()}</span>
            </div>

            <div className="text-center text-sm text-muted-foreground">
              Weitere Gebote sind für diesen Auktionstyp nicht sichtbar
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}