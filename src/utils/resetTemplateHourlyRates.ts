import { ConsolidatedTemplateService } from '@/services/unified/ConsolidatedTemplateService';
import { TemplateData, StandardWorkPackage } from '@/types/workpackage';

/**
 * Reset all hourly rates to 0 for work packages with "aufwand" pricing type
 */
export async function resetTemplateHourlyRates(
  templateId: string,
  templateType: 'system' | 'company' | 'personal' | 'matter'
): Promise<{ success: boolean; error?: string; updatedCount?: number }> {
  try {
    console.log('🔧 Loading template data...', { templateId, templateType });
    
    // Load template data
    const response = await ConsolidatedTemplateService.getTemplateData(templateType, templateId);
    
    if (!response.success || !response.data) {
      return {
        success: false,
        error: response.error || 'Template not found'
      };
    }

    const templateData: TemplateData = response.data;
    let updatedCount = 0;

    // Update all work packages with aufwand pricing
    const updatedWorkPackages: StandardWorkPackage[] = templateData.workPackages.map(wp => {
      if (wp.pricing_type === 'aufwand') {
        updatedCount++;
        console.log(`🔧 Resetting hourly rates for work package: ${wp.title}`);
        
        return {
          ...wp,
          pricing_details: {
            ...wp.pricing_details,
            hourly_rates: {
              equity_partner: 0,
              partner: 0,
              counsel: 0,
              senior_associate: 0,
              associate: 0,
              junior_associate: 0,
              associate_8: 0,
              associate_7: 0,
              associate_6: 0,
              associate_5: 0,
              associate_4: 0,
              associate_3: 0,
              associate_2: 0,
              associate_1: 0,
            }
          }
        };
      }
      return wp;
    });

    // Save updated template
    const updatedTemplateData: TemplateData = {
      ...templateData,
      workPackages: updatedWorkPackages
    };

    console.log(`🔧 Saving template with ${updatedCount} updated work packages...`);
    const saveResponse = await ConsolidatedTemplateService.saveTemplateData(
      templateType,
      templateId,
      updatedTemplateData
    );

    if (!saveResponse.success) {
      return {
        success: false,
        error: saveResponse.error || 'Failed to save template'
      };
    }

    console.log(`✅ Successfully reset hourly rates for ${updatedCount} work packages`);
    return {
      success: true,
      updatedCount
    };

  } catch (error) {
    console.error('❌ Error resetting hourly rates:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
}

// Auto-execute for the specific template
if (typeof window !== 'undefined') {
  (window as any).resetTemplateHourlyRates = async () => {
    const result = await resetTemplateHourlyRates(
      '8a3676ad-b10f-4fd2-8040-30cf17323874',
      'personal'
    );
    
    if (result.success) {
      console.log(`✅ Success! Updated ${result.updatedCount} work packages`);
      return `Success! Updated ${result.updatedCount} work packages with aufwand pricing`;
    } else {
      console.error('❌ Failed:', result.error);
      return `Failed: ${result.error}`;
    }
  };
  
  console.log('💡 To reset hourly rates, run: resetTemplateHourlyRates()');
}
