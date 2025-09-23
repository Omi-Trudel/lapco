import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { CalendarDays, Clock, Users, Settings2 } from "lucide-react";
import { useEligibleRFPs } from "@/hooks/useEligibleRFPs";
import { useAuctionIntegration } from "@/hooks/useAuctionIntegration";

interface AuctionSetupProps {
  onAuctionCreate: (data: any) => void;
}

export function AuctionSetup({ onAuctionCreate }: AuctionSetupProps) {
  const { rfps, loading: rfpsLoading, error: rfpsError } = useEligibleRFPs();
  const { createAuctionFromRFP, creating } = useAuctionIntegration();
  
  const [formData, setFormData] = useState({
    selectedRfpId: "",
    title: "",
    currency: "EUR",
    timezone: "Europe/Berlin",
    startDate: "",
    endDate: "",
    minParticipants: 3,
    auctionType: "rank_lowest",
    comparisonValue: "total_price",
    phases: [
      { name: "Untersuchung", amount: 25000, comparisonRelevant: true },
      { name: "Schriftsätze", amount: 40000, comparisonRelevant: true },
      { name: "Verhandlung", amount: 20000, comparisonRelevant: true },
      { name: "Abschluss", amount: 15000, comparisonRelevant: false }
    ]
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.selectedRfpId) {
      return;
    }

    try {
      const auctionId = await createAuctionFromRFP({
        rfpId: formData.selectedRfpId,
        title: formData.title,
        startTime: formData.startDate,
        endTime: formData.endDate,
        currency: formData.currency,
        visibilityMode: formData.auctionType as any,
        comparisonValue: formData.comparisonValue as any,
        phases: formData.phases,
        minParticipants: formData.minParticipants,
      });

      // Pass the created auction data to parent
      onAuctionCreate({
        ...formData,
        id: auctionId,
        status: 'setup'
      });
    } catch (error) {
      console.error('Failed to create auction:', error);
    }
  };

  const updatePhase = (index: number, field: string, value: any) => {
    const newPhases = [...formData.phases];
    newPhases[index] = { ...newPhases[index], [field]: value };
    setFormData({ ...formData, phases: newPhases });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Basic Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings2 className="h-5 w-5" />
              Grundeinstellungen
            </CardTitle>
            <CardDescription>
              Konfigurieren Sie die grundlegenden Auktionsparameter
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="selectedRfp">RFP für Auktion auswählen</Label>
              <Select value={formData.selectedRfpId} onValueChange={(value) => setFormData({ ...formData, selectedRfpId: value })}>
                <SelectTrigger>
                  <SelectValue placeholder={rfpsLoading ? "Lade RFPs..." : "RFP auswählen"} />
                </SelectTrigger>
                <SelectContent>
                  {rfpsError ? (
                    <SelectItem value="__error__" disabled>Fehler beim Laden der RFPs</SelectItem>
                  ) : rfps.length === 0 ? (
                    <SelectItem value="__none__" disabled>Keine geeigneten RFPs verfügbar</SelectItem>
                  ) : (
                    rfps.map((rfp) => (
                      <SelectItem key={rfp.id} value={rfp.id}>
                        {rfp.mandate_title} - {rfp.rfp_title} ({rfp.invitation_count} Anbieter)
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
              {rfpsError && (
                <p className="text-sm text-destructive mt-1">{rfpsError}</p>
              )}
            </div>

            <div>
              <Label htmlFor="title">Titel der Auktion</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="z.B. M&A-Transaktion Q1 2024"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="currency">Währung</Label>
                <Select value={formData.currency} onValueChange={(value) => setFormData({ ...formData, currency: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="EUR">EUR</SelectItem>
                    <SelectItem value="USD">USD</SelectItem>
                    <SelectItem value="CHF">CHF</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="timezone">Zeitzone</Label>
                <Select value={formData.timezone} onValueChange={(value) => setFormData({ ...formData, timezone: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Europe/Berlin">Europe/Berlin</SelectItem>
                    <SelectItem value="Europe/London">Europe/London</SelectItem>
                    <SelectItem value="America/New_York">America/New_York</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label htmlFor="minParticipants" className="flex items-center gap-2">
                <Users className="h-4 w-4" />
                Min. Teilnehmer
              </Label>
              <Input
                id="minParticipants"
                type="number"
                min="2"
                value={formData.minParticipants}
                onChange={(e) => setFormData({ ...formData, minParticipants: parseInt(e.target.value) })}
              />
            </div>
          </CardContent>
        </Card>

        {/* Timing */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CalendarDays className="h-5 w-5" />
              Zeitplan
            </CardTitle>
            <CardDescription>
              Startzeit und Endzeit der Auktion
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="startDate" className="flex items-center gap-2">
                <Clock className="h-4 w-4" />
                Startzeit
              </Label>
              <Input
                id="startDate"
                type="datetime-local"
                value={formData.startDate}
                onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                required
              />
            </div>

            <div>
              <Label htmlFor="endDate">Endzeit</Label>
              <Input
                id="endDate"
                type="datetime-local"
                value={formData.endDate}
                onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                required
              />
            </div>

            <div className="p-4 bg-primary-soft rounded-lg">
              <p className="text-sm text-primary">
                <strong>Time-Extension aktiv:</strong> Jede Revision in den letzten 5 Minuten verlängert die Auktion um weitere 5 Minuten.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Auction Type */}
      <Card>
        <CardHeader>
          <CardTitle>Auktionstyp & Sichtbarkeit</CardTitle>
          <CardDescription>
            Bestimmen Sie, welche Informationen für Bieter sichtbar sind
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="auctionType">Auktionstyp</Label>
            <Select value={formData.auctionType} onValueChange={(value) => setFormData({ ...formData, auctionType: value })}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="rank_only">Rank Only - Nur eigener Rang sichtbar</SelectItem>
                <SelectItem value="rank_lowest">Rank + Lowest - Eigener Rang + niedrigstes Gebot</SelectItem>
                <SelectItem value="rank_all">Rank + All - Eigener Rang + alle Gebote</SelectItem>
                <SelectItem value="phase_rank_lowest">Phase Rank + Lowest - Pro Phase Rang + niedrigstes Phasengebot</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="comparisonValue">Vergleichswert</Label>
            <Select value={formData.comparisonValue} onValueChange={(value) => setFormData({ ...formData, comparisonValue: value })}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="total_price">Total Price - Gesamtpreis</SelectItem>
                <SelectItem value="comparison_value">Comparison Value - Nur vergleichsrelevante Items</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Price Structure */}
      <Card>
        <CardHeader>
          <CardTitle>Preisstruktur</CardTitle>
          <CardDescription>
            Definieren Sie die Phasen und deren Budgets
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {formData.phases.map((phase, index) => (
              <div key={index} className="border border-border rounded-lg p-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                  <div>
                    <Label htmlFor={`phase-${index}-name`}>Phasenname</Label>
                    <Input
                      id={`phase-${index}-name`}
                      value={phase.name}
                      onChange={(e) => updatePhase(index, 'name', e.target.value)}
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor={`phase-${index}-amount`}>Budget ({formData.currency})</Label>
                    <Input
                      id={`phase-${index}-amount`}
                      type="number"
                      value={phase.amount}
                      onChange={(e) => updatePhase(index, 'amount', parseInt(e.target.value))}
                    />
                  </div>

                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id={`phase-${index}-relevant`}
                      checked={phase.comparisonRelevant}
                      onCheckedChange={(checked) => updatePhase(index, 'comparisonRelevant', checked)}
                    />
                    <Label htmlFor={`phase-${index}-relevant`} className="text-sm">
                      Vergleichsrelevant
                    </Label>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <Separator className="my-4" />

          <div className="text-right">
            <p className="text-lg font-semibold">
              Gesamtbudget: {formData.phases.reduce((sum, phase) => sum + phase.amount, 0).toLocaleString()} {formData.currency}
            </p>
            <p className="text-sm text-muted-foreground">
              Vergleichswert: {formData.phases.filter(p => p.comparisonRelevant).reduce((sum, phase) => sum + phase.amount, 0).toLocaleString()} {formData.currency}
            </p>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button 
          type="submit" 
          variant="professional" 
          size="lg"
          disabled={!formData.selectedRfpId || creating}
        >
          {creating ? 'Erstelle Auktion...' : 'Auktion erstellen'}
        </Button>
      </div>
    </form>
  );
}