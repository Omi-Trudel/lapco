import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { Proposal } from '@/lib/proposalCalculations';
import { Calculator, RotateCcw } from 'lucide-react';

interface WhatIfPanelProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  proposals: Proposal[];
  phases: Array<{ id: string; name: string }>;
}

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('de-DE', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount);
};

export function WhatIfPanel({ open, onOpenChange, proposals, phases }: WhatIfPanelProps) {
  const { t } = useTranslation(['proposals', 'common']);
  const [hoursModifier, setHoursModifier] = useState(100); // Percentage
  const [selectedPhase, setSelectedPhase] = useState<string>('');
  const [customHours, setCustomHours] = useState<Record<string, number>>({});

  const calculateWhatIfEstimate = (proposal: Proposal) => {
    let total = 0;
    
    proposal.items.forEach(item => {
      if (item.fee_model === 'Festpreis' || item.fee_model === 'Cap') {
        total += item.item_price || 0;
      } else if (item.fee_model === 'Aufwand' && item.hours_estimate) {
        // Apply global hours modifier
        let adjustedHours = item.hours_estimate * (hoursModifier / 100);
        
        // Apply custom hours if specified for this item
        const customKey = `${item.phase_id}-${item.code}`;
        if (customHours[customKey]) {
          adjustedHours = customHours[customKey];
        }
        
        // Use simplified blended rate calculation
        const rates = Object.values(proposal.rate_matrix);
        if (rates.length > 0) {
          const avgRate = rates.reduce((sum, rate) => sum + rate, 0) / rates.length;
          total += adjustedHours * avgRate;
        }
      }
    });
    
    return total;
  };

  const resetModifiers = () => {
    setHoursModifier(100);
    setCustomHours({});
  };

  const getImpactColor = (originalPrice: number, newPrice: number) => {
    const change = ((newPrice - originalPrice) / originalPrice) * 100;
    if (change < -5) return 'text-accent'; // Green for savings
    if (change > 5) return 'text-destructive'; // Red for increases
    return 'text-foreground'; // Neutral
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-[600px] sm:max-w-[600px]">
        <SheetHeader>
         <SheetTitle className="flex items-center gap-2">
            <Calculator className="h-5 w-5" />
            {t('proposals:whatIf.title')}
          </SheetTitle>
          <SheetDescription>
            {t('proposals:whatIf.description')}
          </SheetDescription>
        </SheetHeader>

        <div className="space-y-6 mt-6">
          {/* Global Hours Modifier */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">{t('proposals:whatIf.globalHoursModification')}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>{t('proposals:whatIf.hoursMultiplier')}: {hoursModifier}%</Label>
                <Slider
                  value={[hoursModifier]}
                  onValueChange={(value) => setHoursModifier(value[0])}
                  min={50}
                  max={200}
                  step={5}
                  className="w-full"
                />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>50% (-50%)</span>
                  <span>100% ({t('proposals:whatIf.standard')})</span>
                  <span>200% (+100%)</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Results */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-lg">{t('proposals:whatIf.simulationResults')}</CardTitle>
              <Button variant="outline" size="sm" onClick={resetModifiers}>
                <RotateCcw className="h-4 w-4 mr-1" />
                {t('proposals:whatIf.reset')}
              </Button>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {proposals.map(proposal => {
                  const originalEstimate = proposal.total_price;
                  const whatIfEstimate = calculateWhatIfEstimate(proposal);
                  const difference = whatIfEstimate - originalEstimate;
                  const percentChange = ((difference / originalEstimate) * 100);

                  return (
                    <div key={proposal.id} className="border rounded-lg p-4 space-y-2">
                      <div className="flex items-center justify-between">
                        <h4 className="font-semibold">{proposal.mask}</h4>
                          <div className="text-right">
                          <div className="text-sm text-muted-foreground">{t('proposals:whatIf.original')}</div>
                          <div className="font-medium">{formatCurrency(originalEstimate)}</div>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between pt-2 border-t">
                        <div>
                          <div className="text-sm text-muted-foreground">{t('proposals:whatIf.simulation')}</div>
                          <div className={`font-semibold ${getImpactColor(originalEstimate, whatIfEstimate)}`}>
                            {formatCurrency(whatIfEstimate)}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-sm text-muted-foreground">{t('proposals:whatIf.difference')}</div>
                          <div className={`font-medium ${getImpactColor(originalEstimate, whatIfEstimate)}`}>
                            {difference >= 0 ? '+' : ''}{formatCurrency(difference)}
                            <br />
                            <span className="text-xs">
                              ({percentChange >= 0 ? '+' : ''}{percentChange.toFixed(1)}%)
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Custom Hours Override */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">{t('proposals:whatIf.adjustWorkPackages')}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {phases.map(phase => {
                  const phaseItems = proposals[0]?.items.filter(item => 
                    item.phase_id === phase.id && item.fee_model === 'Aufwand'
                  ) || [];
                  
                  if (phaseItems.length === 0) return null;

                  return (
                    <div key={phase.id} className="space-y-2">
                      <h4 className="font-medium text-sm text-muted-foreground">{phase.name}</h4>
                      {phaseItems.map(item => {
                        const customKey = `${item.phase_id}-${item.code}`;
                        return (
                          <div key={customKey} className="flex items-center gap-2">
                            <Label className="flex-1 text-xs">{item.label}</Label>
                            <Input
                              type="number"
                              placeholder={`${item.hours_estimate}h`}
                              value={customHours[customKey] || ''}
                              onChange={(e) => {
                                const value = parseFloat(e.target.value);
                                setCustomHours(prev => ({
                                  ...prev,
                                  [customKey]: isNaN(value) ? 0 : value
                                }));
                              }}
                              className="w-20 text-xs"
                            />
                          </div>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>
      </SheetContent>
    </Sheet>
  );
}