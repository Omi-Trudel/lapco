import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Shield, Star, Calendar, User, FileText, Save } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import type { SupplierRiskRating } from '@/types/srm';

interface SupplierRelationshipTabProps {
  anbieter: any;
}

export function SupplierRelationshipTab({ anbieter }: SupplierRelationshipTabProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [preferredSupplier, setPreferredSupplier] = useState(anbieter.preferred_supplier || false);
  const [riskRating, setRiskRating] = useState<SupplierRiskRating>(anbieter.risk_rating || 'low');
  const [contractEndDate, setContractEndDate] = useState(anbieter.contract_end_date || '');
  const [nextReviewDue, setNextReviewDue] = useState(anbieter.next_review_due || '');
  const [notesInternal, setNotesInternal] = useState(anbieter.notes_internal || '');
  const [onboardingCompleted, setOnboardingCompleted] = useState(anbieter.onboarding_completed || false);
  const [onboardingDate, setOnboardingDate] = useState(anbieter.onboarding_date || '');
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const updateAnbieterMutation = useMutation({
    mutationFn: async (updates: any) => {
      const { data, error } = await supabase
        .from('anbieter')
        .update(updates)
        .eq('id', anbieter.id)
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['anbieter', anbieter.id] });
      toast({
        title: 'Gespeichert',
        description: 'Die Beziehungsinformationen wurden aktualisiert.',
      });
      setIsEditing(false);
    },
    onError: (error) => {
      console.error('Error updating anbieter:', error);
      toast({
        title: 'Fehler',
        description: 'Die Änderungen konnten nicht gespeichert werden.',
        variant: 'destructive',
      });
    },
  });

  const handleSave = () => {
    updateAnbieterMutation.mutate({
      preferred_supplier: preferredSupplier,
      risk_rating: riskRating,
      contract_end_date: contractEndDate || null,
      next_review_due: nextReviewDue || null,
      notes_internal: notesInternal || null,
      onboarding_completed: onboardingCompleted,
      onboarding_date: onboardingDate || null,
    });
  };

  const handleCancel = () => {
    setPreferredSupplier(anbieter.preferred_supplier || false);
    setRiskRating(anbieter.risk_rating || 'low');
    setContractEndDate(anbieter.contract_end_date || '');
    setNextReviewDue(anbieter.next_review_due || '');
    setNotesInternal(anbieter.notes_internal || '');
    setOnboardingCompleted(anbieter.onboarding_completed || false);
    setOnboardingDate(anbieter.onboarding_date || '');
    setIsEditing(false);
  };

  const getRiskBadgeVariant = (risk: SupplierRiskRating) => {
    switch (risk) {
      case 'high': return 'destructive';
      case 'medium': return 'default';
      case 'low': return 'secondary';
      default: return 'secondary';
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5" />
              Lieferantenbeziehung
            </CardTitle>
            {!isEditing ? (
              <Button onClick={() => setIsEditing(true)} variant="outline" size="sm">
                Bearbeiten
              </Button>
            ) : (
              <div className="flex gap-2">
                <Button 
                  onClick={handleSave} 
                  size="sm"
                  disabled={updateAnbieterMutation.isPending}
                >
                  <Save className="mr-2 h-4 w-4" />
                  Speichern
                </Button>
                <Button onClick={handleCancel} variant="outline" size="sm">
                  Abbrechen
                </Button>
              </div>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="preferred">Bevorzugter Lieferant</Label>
                {!isEditing && preferredSupplier && (
                  <Badge variant="default" className="ml-2">
                    <Star className="h-3 w-3 mr-1" />
                    Bevorzugt
                  </Badge>
                )}
              </div>
              {isEditing ? (
                <div className="flex items-center space-x-2">
                  <Switch
                    id="preferred"
                    checked={preferredSupplier}
                    onCheckedChange={setPreferredSupplier}
                  />
                  <Label htmlFor="preferred" className="cursor-pointer">
                    Als bevorzugten Lieferanten markieren
                  </Label>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">
                  {preferredSupplier ? 'Ja' : 'Nein'}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="risk-rating">Risikobewertung</Label>
              {isEditing ? (
                <Select value={riskRating} onValueChange={(v) => setRiskRating(v as SupplierRiskRating)}>
                  <SelectTrigger id="risk-rating">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Niedrig</SelectItem>
                    <SelectItem value="medium">Mittel</SelectItem>
                    <SelectItem value="high">Hoch</SelectItem>
                  </SelectContent>
                </Select>
              ) : (
                <Badge variant={getRiskBadgeVariant(riskRating)}>
                  {riskRating === 'low' && 'Niedrig'}
                  {riskRating === 'medium' && 'Mittel'}
                  {riskRating === 'high' && 'Hoch'}
                </Badge>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="contract-end">Vertragsende</Label>
              {isEditing ? (
                <Input
                  id="contract-end"
                  type="date"
                  value={contractEndDate}
                  onChange={(e) => setContractEndDate(e.target.value)}
                />
              ) : (
                <p className="text-sm text-muted-foreground">
                  {contractEndDate ? new Date(contractEndDate).toLocaleDateString('de-DE') : 'Nicht festgelegt'}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="next-review">Nächste Überprüfung</Label>
              {isEditing ? (
                <Input
                  id="next-review"
                  type="date"
                  value={nextReviewDue}
                  onChange={(e) => setNextReviewDue(e.target.value)}
                />
              ) : (
                <p className="text-sm text-muted-foreground">
                  {nextReviewDue ? new Date(nextReviewDue).toLocaleDateString('de-DE') : 'Nicht festgelegt'}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="onboarding">Onboarding abgeschlossen</Label>
                {!isEditing && onboardingCompleted && (
                  <Badge variant="secondary">Abgeschlossen</Badge>
                )}
              </div>
              {isEditing ? (
                <div className="flex items-center space-x-2">
                  <Switch
                    id="onboarding"
                    checked={onboardingCompleted}
                    onCheckedChange={setOnboardingCompleted}
                  />
                  <Label htmlFor="onboarding" className="cursor-pointer">
                    Onboarding ist abgeschlossen
                  </Label>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">
                  {onboardingCompleted ? 'Ja' : 'Nein'}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="onboarding-date">Onboarding-Datum</Label>
              {isEditing ? (
                <Input
                  id="onboarding-date"
                  type="date"
                  value={onboardingDate}
                  onChange={(e) => setOnboardingDate(e.target.value)}
                />
              ) : (
                <p className="text-sm text-muted-foreground">
                  {onboardingDate ? new Date(onboardingDate).toLocaleDateString('de-DE') : 'Nicht festgelegt'}
                </p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Interne Notizen</Label>
            {isEditing ? (
              <Textarea
                id="notes"
                value={notesInternal}
                onChange={(e) => setNotesInternal(e.target.value)}
                placeholder="Interne Notizen zur Lieferantenbeziehung..."
                className="min-h-[120px]"
              />
            ) : (
              <div className="min-h-[120px] p-3 bg-muted rounded-md">
                {notesInternal ? (
                  <p className="text-sm whitespace-pre-wrap">{notesInternal}</p>
                ) : (
                  <p className="text-sm text-muted-foreground italic">Keine Notizen vorhanden</p>
                )}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
