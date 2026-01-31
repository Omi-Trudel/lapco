import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { CalendarDays, Clock, Users, Settings2 } from "lucide-react";
import { useEligibleRFPs } from "@/hooks/useEligibleRFPs";
import { useAuctionIntegration } from "@/hooks/useAuctionIntegration";

interface AuctionSetupProps {
  onAuctionCreate: (data: any) => void;
}

export function AuctionSetup({ onAuctionCreate }: AuctionSetupProps) {
  const { t } = useTranslation(['auctions', 'common']);
  const { rfps, loading: rfpsLoading, error: rfpsError } = useEligibleRFPs();
  const { createAuctionFromRFP, creating } = useAuctionIntegration();
  
  const [formData, setFormData] = useState({
    selectedRfpId: "",
    title: "",
    currency: "EUR",
    timezone: "Europe/Berlin",
    startDate: "",
    endDate: "",
    auctionType: "rank_lowest",
    comparisonValue: "total_price",
    phases: [
      { name: "Untersuchung", amount: 25000, comparisonRelevant: true },
      { name: "Schriftsätze", amount: 40000, comparisonRelevant: true },
      { name: "Verhandlung", amount: 20000, comparisonRelevant: true },
      { name: "Abschluss", amount: 15000, comparisonRelevant: false }
    ]
  });

  const [selectedBidders, setSelectedBidders] = useState<string[]>([]);

  // Get current RFP's bidders
  const currentRfp = rfps.find(r => r.id === formData.selectedRfpId);
  const availableBidders = currentRfp?.bidders || [];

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
        selectedBidderIds: selectedBidders,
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
              {t('auctions:setup.basicSettings')}
            </CardTitle>
            <CardDescription>
              {t('auctions:setup.basicSettingsDesc')}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="selectedRfp">{t('auctions:setup.selectRfp')}</Label>
              <Select value={formData.selectedRfpId} onValueChange={(value) => setFormData({ ...formData, selectedRfpId: value })}>
                <SelectTrigger>
                  <SelectValue placeholder={rfpsLoading ? t('auctions:setup.loadingRfps') : t('auctions:setup.selectRfpPlaceholder')} />
                </SelectTrigger>
                <SelectContent>
                  {rfpsError ? (
                    <SelectItem value="__error__" disabled>{t('auctions:setup.errorLoadingRfps')}</SelectItem>
                  ) : rfps.length === 0 ? (
                    <SelectItem value="__none__" disabled>{t('auctions:setup.noEligibleRfps')}</SelectItem>
                  ) : (
                    rfps.map((rfp) => (
                      <SelectItem key={rfp.id} value={rfp.id}>
                        {rfp.mandate_title} - {rfp.rfp_title} ({rfp.invitation_count} {t('auctions:setup.providers')})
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
              <Label htmlFor="title">{t('auctions:setup.auctionTitle')}</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder={t('auctions:setup.auctionTitlePlaceholder')}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="currency">{t('auctions:setup.currency')}</Label>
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
                <Label htmlFor="timezone">{t('auctions:setup.timezone')}</Label>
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

          </CardContent>
        </Card>

        {/* Timing */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CalendarDays className="h-5 w-5" />
              {t('auctions:setup.schedule')}
            </CardTitle>
            <CardDescription>
              {t('auctions:setup.scheduleDesc')}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="startDate" className="flex items-center gap-2">
                <Clock className="h-4 w-4" />
                {t('auctions:setup.startTime')}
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
              <Label htmlFor="endDate">{t('auctions:setup.endTime')}</Label>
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
                <strong>{t('auctions:setup.timeExtensionActive')}</strong> {t('auctions:setup.timeExtensionDesc')}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Bidder Selection */}
      {formData.selectedRfpId && availableBidders.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              {t('auctions:setup.selectBidders')}
            </CardTitle>
            <CardDescription>
              {t('auctions:setup.selectBiddersDesc')} ({availableBidders.length} {t('auctions:setup.available')})
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2 mb-4">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setSelectedBidders(availableBidders.map(b => b.anbieter_id))}
              >
                {t('auctions:setup.selectAll')}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setSelectedBidders([])}
              >
                {t('auctions:setup.deselectAll')}
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {availableBidders.map((bidder) => (
                <div key={bidder.anbieter_id} className="flex items-center space-x-3 p-3 border rounded-lg hover:bg-accent/50">
                  <Checkbox
                    id={`bidder-${bidder.anbieter_id}`}
                    checked={selectedBidders.includes(bidder.anbieter_id)}
                    onCheckedChange={(checked) => {
                      if (checked) {
                        setSelectedBidders([...selectedBidders, bidder.anbieter_id]);
                      } else {
                        setSelectedBidders(selectedBidders.filter(id => id !== bidder.anbieter_id));
                      }
                    }}
                  />
                    <Label htmlFor={`bidder-${bidder.anbieter_id}`} className="cursor-pointer flex-1">
                      {bidder.anbieter_name}
                    </Label>
                </div>
              ))}
            </div>

            {selectedBidders.length === 0 && (
              <p className="text-sm text-muted-foreground">
                {t('auctions:setup.selectAtLeastOneBidder')}
              </p>
            )}
          </CardContent>
        </Card>
      )}

      {/* Auction Type */}
      <Card>
        <CardHeader>
          <CardTitle>{t('auctions:setup.auctionTypeAndVisibility')}</CardTitle>
          <CardDescription>
            {t('auctions:setup.auctionTypeDesc')}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="auctionType">{t('auctions:setup.auctionType')}</Label>
            <Select value={formData.auctionType} onValueChange={(value) => setFormData({ ...formData, auctionType: value })}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="rank_only">{t('auctions:setup.rankOnly')}</SelectItem>
                <SelectItem value="rank_lowest">{t('auctions:setup.rankLowest')}</SelectItem>
                <SelectItem value="rank_all">{t('auctions:setup.rankAll')}</SelectItem>
                <SelectItem value="phase_rank_lowest">{t('auctions:setup.phaseRankLowest')}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="comparisonValue">{t('auctions:setup.comparisonValue')}</Label>
            <Select value={formData.comparisonValue} onValueChange={(value) => setFormData({ ...formData, comparisonValue: value })}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="total_price">{t('auctions:setup.totalPrice')}</SelectItem>
                <SelectItem value="comparison_value">{t('auctions:setup.comparisonValueOnly')}</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>


      <div className="flex justify-end">
        <Button 
          type="submit" 
          variant="professional" 
          size="lg"
          disabled={!formData.selectedRfpId || selectedBidders.length === 0 || creating}
        >
          {creating ? t('auctions:setup.creatingAuction') : t('auctions:setup.createAuction')}
        </Button>
      </div>
    </form>
  );
}
