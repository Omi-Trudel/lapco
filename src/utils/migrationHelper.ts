/**
 * Phase 4: Migration Helper Utilities
 * Helps transition from old patterns to unified system
 */

import { StandardWorkPackage, StandardBucket, TemplateData } from '@/types/workpackage';

/**
 * Migrates old work package format to StandardWorkPackage
 */
export function migrateWorkPackageToStandard(oldWorkPackage: any): StandardWorkPackage {
  return {
    id: oldWorkPackage.id || `wp-${Date.now()}`,
    title: oldWorkPackage.title || 'Untitled',
    description: oldWorkPackage.description || '',
    
    // Phase/Bucket assignment
    phase_id: oldWorkPackage.phase_id,
    bucket_id: oldWorkPackage.bucket_id || oldWorkPackage.phase_id,
    position: oldWorkPackage.position || 0,
    
    // Status and ownership
    status: mapOldStatus(oldWorkPackage.status) as 'open' | 'in_progress' | 'done',
    owner_id: oldWorkPackage.owner_id || null,
    deadline: oldWorkPackage.deadline || null,
    
    // Scope definition (ensure arrays)
    in_scope: Array.isArray(oldWorkPackage.in_scope) ? oldWorkPackage.in_scope : [],
    out_of_scope: Array.isArray(oldWorkPackage.out_of_scope) ? oldWorkPackage.out_of_scope : [],
    questions: Array.isArray(oldWorkPackage.questions) ? oldWorkPackage.questions : [],
    assumptions: oldWorkPackage.assumptions || oldWorkPackage.annahme || '',
    
    // Pricing information
    pricing_type: mapOldPricingType(oldWorkPackage.pricing || oldWorkPackage.fee_model) as 'aufwand' | 'festpreis' | 'cap',
    fee_model: oldWorkPackage.fee_model || oldWorkPackage.pricing || 'Aufwand',
    pricing: oldWorkPackage.pricing || 'Aufwand',
    currency: oldWorkPackage.currency || 'EUR',
    
    // Financial details
    pricing_details: {
      currency: oldWorkPackage.currency || oldWorkPackage.pricing_details?.currency || 'EUR',
      hourly_rates: oldWorkPackage.pricing_details?.hourly_rates || {},
      total_amount: oldWorkPackage.total_amount || oldWorkPackage.pricing_details?.total_amount || null,
      cap_amount: oldWorkPackage.cap_amount || oldWorkPackage.pricing_details?.cap_amount || null,
    },
    
    // Additional fields
    external_comments: oldWorkPackage.external_comments || '',
    created_at: oldWorkPackage.created_at,
    updated_at: oldWorkPackage.updated_at
  };
}

/**
 * Migrates old bucket/phase format to StandardBucket
 */
export function migrateBucketToStandard(oldBucket: any): StandardBucket {
  return {
    id: oldBucket.id || `bucket-${Date.now()}`,
    title: oldBucket.title || oldBucket.name || 'Phase',
    position: oldBucket.position || 0,
    color: oldBucket.color || 'bg-blue-100 border-blue-200'
  };
}

/**
 * Migrates old template data structure to TemplateData
 */
export function migrateTemplateDataToStandard(oldData: any): TemplateData {
  let buckets: StandardBucket[] = [];
  let workPackages: StandardWorkPackage[] = [];

  // Handle various old data structures
  if (oldData.buckets && oldData.workPackages) {
    // Already in newer format
    buckets = oldData.buckets.map(migrateBucketToStandard);
    workPackages = oldData.workPackages.map(migrateWorkPackageToStandard);
  } else if (oldData.phases && Array.isArray(oldData.phases)) {
    // Old phases array format
    buckets = oldData.phases.map(migrateBucketToStandard);
    // Look for workPackages or work_packages
    workPackages = (oldData.workPackages || oldData.work_packages || []).map(migrateWorkPackageToStandard);
  } else if (oldData.phases && oldData.phases.phases && oldData.phases.workPackages) {
    // Nested phases structure (company templates)
    buckets = oldData.phases.phases.map(migrateBucketToStandard);
    workPackages = oldData.phases.workPackages.map(migrateWorkPackageToStandard);
  } else {
    // Fallback - create default structure
    buckets = [{
      id: 'default-bucket',
      title: 'Phase 1',
      position: 0,
      color: 'bg-blue-100 border-blue-200'
    }];
    workPackages = [];
  }

  return { buckets, workPackages };
}

/**
 * Maps old status values to standard status values
 */
function mapOldStatus(oldStatus: string): string {
  const statusMap: Record<string, string> = {
    'pending': 'open',
    'active': 'in_progress',
    'completed': 'done',
    'finished': 'done',
    'closed': 'done'
  };
  
  return statusMap[oldStatus] || oldStatus || 'open';
}

/**
 * Maps old pricing type values to standard pricing types
 */
function mapOldPricingType(oldPricing: string): string {
  const pricingMap: Record<string, string> = {
    'Aufwand': 'aufwand',
    'Festpreis': 'festpreis',
    'Cap': 'cap',
    'hourly': 'aufwand',
    'fixed': 'festpreis',
    'capped': 'cap'
  };
  
  return pricingMap[oldPricing] || 'aufwand';
}

/**
 * Converts unified data back to legacy format for backward compatibility
 */
export function convertStandardToLegacy(standardData: TemplateData, format: 'phases' | 'nested' = 'phases'): any {
  if (format === 'nested') {
    return {
      phases: {
        phases: standardData.buckets,
        workPackages: standardData.workPackages
      }
    };
  }
  
  return {
    phases: standardData.buckets,
    workPackages: standardData.workPackages
  };
}

/**
 * Validates that data conforms to StandardWorkPackage interface
 */
export function validateStandardWorkPackage(wp: any): string[] {
  const errors: string[] = [];
  
  if (!wp.id) errors.push('Missing id');
  if (!wp.title) errors.push('Missing title');
  if (!Array.isArray(wp.in_scope)) errors.push('in_scope must be array');
  if (!Array.isArray(wp.out_of_scope)) errors.push('out_of_scope must be array');
  if (!['open', 'in_progress', 'done'].includes(wp.status)) errors.push('Invalid status');
  if (!['aufwand', 'festpreis', 'cap'].includes(wp.pricing_type)) errors.push('Invalid pricing_type');
  
  return errors;
}

/**
 * Batch migration utility for converting multiple work packages
 */
export function batchMigrateWorkPackages(workPackages: any[]): {
  migrated: StandardWorkPackage[];
  errors: Array<{ index: number; errors: string[] }>;
} {
  const migrated: StandardWorkPackage[] = [];
  const errors: Array<{ index: number; errors: string[] }> = [];
  
  workPackages.forEach((wp, index) => {
    try {
      const standardWP = migrateWorkPackageToStandard(wp);
      const validationErrors = validateStandardWorkPackage(standardWP);
      
      if (validationErrors.length > 0) {
        errors.push({ index, errors: validationErrors });
      } else {
        migrated.push(standardWP);
      }
    } catch (error) {
      errors.push({ index, errors: [`Migration failed: ${error}`] });
    }
  });
  
  return { migrated, errors };
}

/**
 * Service migration helper - converts old service calls to consolidated service pattern
 */
export class ServiceMigrationHelper {
  
  /**
   * Migrates old Supabase query to ConsolidatedDataService pattern
   */
  static migrateSupabaseQuery(
    table: string, 
    filters: Record<string, any> = {},
    options: { select?: string; limit?: number; orderBy?: { column: string; ascending?: boolean } } = {}
  ) {
    // This would be used like:
    // OLD: supabase.from('table').select('*').eq('field', value)
    // NEW: ConsolidatedDataService.query('table', { filters: { field: value } })
    
    return {
      table,
      options: {
        select: options.select || '*',
        filters,
        limit: options.limit,
        orderBy: options.orderBy
      }
    };
  }
  
  /**
   * Migrates old component props to unified component props
   */
  static migrateWorkPackageCardProps(oldProps: any) {
    return {
      workPackage: migrateWorkPackageToStandard(oldProps.workPackage || oldProps.item),
      variant: mapOldVariantToUnified(oldProps.mode || oldProps.type),
      readOnly: oldProps.readOnly || oldProps.disabled,
      onEdit: oldProps.onEdit || oldProps.onClick,
      onDelete: oldProps.onDelete || oldProps.onRemove
    };
  }
}

/**
 * Maps old component variants/modes to unified variants
 */
function mapOldVariantToUnified(oldVariant: string): string {
  const variantMap: Record<string, string> = {
    'template': 'template',
    'external': 'external', 
    'mandate': 'mandate',
    'ma-template': 'ma-template',
    'basic': 'standard',
    'simple': 'standard'
  };
  
  return variantMap[oldVariant] || 'standard';
}

/**
 * Phase 4 Migration Report Generator
 */
export function generateMigrationReport(oldData: any, migratedData: TemplateData) {
  const report = {
    summary: {
      originalBuckets: 0,
      migratedBuckets: migratedData.buckets.length,
      originalWorkPackages: 0,
      migratedWorkPackages: migratedData.workPackages.length
    },
    issues: [] as string[],
    recommendations: [] as string[]
  };
  
  // Count original data
  if (oldData.phases && Array.isArray(oldData.phases)) {
    report.summary.originalBuckets = oldData.phases.length;
  }
  if (oldData.workPackages && Array.isArray(oldData.workPackages)) {
    report.summary.originalWorkPackages = oldData.workPackages.length;
  }
  
  // Check for data loss
  if (report.summary.originalBuckets !== report.summary.migratedBuckets) {
    report.issues.push(`Bucket count mismatch: ${report.summary.originalBuckets} → ${report.summary.migratedBuckets}`);
  }
  
  if (report.summary.originalWorkPackages !== report.summary.migratedWorkPackages) {
    report.issues.push(`WorkPackage count mismatch: ${report.summary.originalWorkPackages} → ${report.summary.migratedWorkPackages}`);
  }
  
  // Recommendations
  if (report.issues.length === 0) {
    report.recommendations.push('Migration completed successfully with no data loss');
  } else {
    report.recommendations.push('Review migration issues and validate data integrity');
    report.recommendations.push('Consider running migration in test environment first');
  }
  
  return report;
}