import { useTranslation } from 'react-i18next';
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
  const { t, i18n } = useTranslation(['srm', 'common']);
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
        title: t('srm:saved'),
        description: t('srm:relationshipInfoUpdated'),
      });
      setIsEditing(false);
    },
    onError: (error) => {
      console.error('Error updating anbieter:', error);
      toast({
        title: t('common:error'),
        description: t('srm:relationshipSaveError'),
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

  const getRiskLabel = (risk: SupplierRiskRating) => {
    switch (risk) {
      case 'low': return t('srm:riskLow');
      case 'medium': return t('srm:riskMedium');
      case 'high': return t('srm:riskHigh');
      default: return risk;
    }
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString(i18n.language === 'de' ? 'de-DE' : 'en-GB');
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5" />
              {t('srm:supplierRelationship')}
            </CardTitle>
            {!isEditing ? (
              <Button onClick={() => setIsEditing(true)} variant="outline" size="sm">
                {t('common:edit')}
              </Button>
            ) : (
              <div className="flex gap-2">
                <Button 
                  onClick={handleSave} 
                  size="sm"
                  disabled={updateAnbieterMutation.isPending}
                >
                  <Save className="mr-2 h-4 w-4" />
                  {t('common:save')}
                </Button>
                <Button onClick={handleCancel} variant="outline" size="sm">
                  {t('common:cancel')}
                </Button>
              </div>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="preferred">{t('srm:preferredSupplier')}</Label>
                {!isEditing && preferredSupplier && (
                  <Badge variant="default" className="ml-2">
                    <Star className="h-3 w-3 mr-1" />
                    {t('srm:preferred')}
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
                    {t('srm:markAsPreferred')}
                  </Label>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">
                  {preferredSupplier ? t('srm:yes') : t('srm:no')}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="risk-rating">{t('srm:riskRating')}</Label>
              {isEditing ? (
                <Select value={riskRating} onValueChange={(v) => setRiskRating(v as SupplierRiskRating)}>
                  <SelectTrigger id="risk-rating">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">{t('srm:riskLow')}</SelectItem>
                    <SelectItem value="medium">{t('srm:riskMedium')}</SelectItem>
                    <SelectItem value="high">{t('srm:riskHigh')}</SelectItem>
                  </SelectContent>
                </Select>
              ) : (
                <Badge variant={getRiskBadgeVariant(riskRating)}>
                  {getRiskLabel(riskRating)}
                </Badge>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="contract-end">{t('srm:contractEnd')}</Label>
              {isEditing ? (
                <Input
                  id="contract-end"
                  type="date"
                  value={contractEndDate}
                  onChange={(e) => setContractEndDate(e.target.value)}
                />
              ) : (
                <p className="text-sm text-muted-foreground">
                  {contractEndDate ? formatDate(contractEndDate) : t('srm:notSet')}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="next-review">{t('srm:nextReviewDue')}</Label>
              {isEditing ? (
                <Input
                  id="next-review"
                  type="date"
                  value={nextReviewDue}
                  onChange={(e) => setNextReviewDue(e.target.value)}
                />
              ) : (
                <p className="text-sm text-muted-foreground">
                  {nextReviewDue ? formatDate(nextReviewDue) : t('srm:notSet')}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="onboarding">{t('srm:onboardingCompleted')}</Label>
                {!isEditing && onboardingCompleted && (
                  <Badge variant="secondary">{t('srm:completed')}</Badge>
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
                    {t('srm:onboardingIsCompleted')}
                  </Label>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">
                  {onboardingCompleted ? t('srm:yes') : t('srm:no')}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="onboarding-date">{t('srm:onboardingDate')}</Label>
              {isEditing ? (
                <Input
                  id="onboarding-date"
                  type="date"
                  value={onboardingDate}
                  onChange={(e) => setOnboardingDate(e.target.value)}
                />
              ) : (
                <p className="text-sm text-muted-foreground">
                  {onboardingDate ? formatDate(onboardingDate) : t('srm:notSet')}
                </p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">{t('srm:internalNotes')}</Label>
            {isEditing ? (
              <Textarea
                id="notes"
                value={notesInternal}
                onChange={(e) => setNotesInternal(e.target.value)}
                placeholder={t('srm:internalNotesPlaceholder')}
                className="min-h-[120px]"
              />
            ) : (
              <div className="min-h-[120px] p-3 bg-muted rounded-md">
                {notesInternal ? (
                  <p className="text-sm whitespace-pre-wrap">{notesInternal}</p>
                ) : (
                  <p className="text-sm text-muted-foreground italic">{t('srm:noNotesAvailable')}</p>
                )}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
