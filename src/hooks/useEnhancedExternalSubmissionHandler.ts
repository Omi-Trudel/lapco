/**
 * Enhanced External Submission Handler Hook
 * Integrates PricingDataBridge for bidirectional format management
 */

import { PricingDataBridge } from '../services/PricingDataBridge';
import { StatusMapper } from '../services/StatusMapper';
import { useToast } from '@/hooks/use-toast';

export const useEnhancedExternalSubmissionHandler = (
  workPackageId: string,
  submissionData: any,
  onSave: (workPackageId: string, data: any) => Promise<void>
) => {
  const { toast } = useToast();

  const handleEnhancedSave = async (data: any, status: string = 'draft') => {
    try {
      const normalizedPricingData = data.pricing_data ? 
        PricingDataBridge.normalizePricingData(data.pricing_data) : {};

      PricingDataBridge.logPricingFormats(normalizedPricingData, `Save WP ${workPackageId}`);

      const enhancedData = {
        ...data,
        pricing_data: normalizedPricingData,
        status: StatusMapper.normalizeStatus(status),
        updated_at: new Date().toISOString()
      };

      await onSave(workPackageId, enhancedData);

      toast({
        title: 'Erfolgreich gespeichert',
        description: `Status: ${StatusMapper.getDisplayLabel(enhancedData.status, 'de')}`,
      });

    } catch (error) {
      console.error('Save failed:', error);
      toast({
        title: 'Speichern fehlgeschlagen',
        variant: 'destructive'
      });
    }
  };

  return {
    handleEnhancedSave,
    getNormalizedPricingData: () => submissionData?.pricing_data ? 
      PricingDataBridge.normalizePricingData(submissionData.pricing_data) : {},
    getHourlyRatesForDisplay: () => submissionData?.pricing_data ? 
      PricingDataBridge.getHourlyRatesForDisplay(submissionData.pricing_data) : {}
  };
};