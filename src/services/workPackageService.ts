/**
 * WorkPackage Data Service
 * Handles all data transformations, validations, and standardizations
 * This eliminates complex parsing logic scattered throughout components
 */

import { StandardWorkPackage, StandardBucket, TemplateData } from '@/types/workpackage';

export class WorkPackageService {
  /**
   * Normalize any work package data to StandardWorkPackage format
   */
  static normalizeWorkPackage(wp: any): StandardWorkPackage {
    return {
      id: wp.id || crypto.randomUUID(),
      title: wp.title || 'Untitled Work Package',
      description: wp.description || '',
      
      // Position and assignment
      phase_id: wp.phase_id,
      bucket_id: wp.bucket_id,
      position: wp.position ?? 0,
      
      // Status and ownership
      status: wp.status || 'open',
      owner_id: wp.owner_id || null,
      owner: wp.owner || null,
      deadline: wp.deadline || null,
      due_date: wp.due_date || null,
      
      // Activities - optional for backward compatibility
      activities: wp.activities || [],
      
      // Scope (ensure arrays, prevent shared references)
      in_scope: this.ensureStringArray(wp.in_scope),
      out_of_scope: this.ensureStringArray(wp.out_of_scope),
      questions: this.normalizeQuestions(wp.questions),
      assumptions: wp.assumptions || wp.annahme || '',
      
      // Pricing
      pricing_type: this.normalizePricingType(wp),
      fee_model: wp.fee_model || wp.pricing || 'Aufwand',
      pricing: wp.pricing || 'Aufwand', // Legacy
      currency: wp.currency || 'EUR',
      
      // Financial details
      pricing_details: this.normalizePricingDetails(wp),
      
      // Additional
      external_comments: wp.external_comments || '',
      created_at: wp.created_at,
      updated_at: wp.updated_at
    };
  }

  /**
   * Normalize bucket data to StandardBucket format
   */
  static normalizeBucket(bucket: any, index: number = 0): StandardBucket {
    return {
      id: bucket.id || `bucket-${index}`,
      title: bucket.title || bucket.name || `Phase ${index + 1}`,
      position: bucket.position ?? index,
      color: bucket.color || this.getDefaultBucketColor(index)
    };
  }

  /**
   * Parse complex template data from database JSONB
   * Handles all legacy formats and normalizes to standard format
   */
  static parseTemplateData(templatePhases: any): TemplateData {
    if (!templatePhases) {
      return { buckets: [], workPackages: [] };
    }

    let buckets: StandardBucket[] = [];
    let workPackages: StandardWorkPackage[] = [];

    if (templatePhases.buckets && templatePhases.workPackages) {
      // Modern format
      buckets = templatePhases.buckets.map((b: any, i: number) => 
        this.normalizeBucket(b, i)
      );
      workPackages = templatePhases.workPackages.map((wp: any) => 
        this.normalizeWorkPackage({
          ...wp,
          in_scope: [...(wp.in_scope || [])],
          out_of_scope: [...(wp.out_of_scope || [])],
          questions: [...(wp.questions || [])]
        })
      );
    } else if (Array.isArray(templatePhases)) {
      // Legacy phases array
      templatePhases.forEach((phase: any, phaseIndex: number) => {
        buckets.push(this.normalizeBucket(phase, phaseIndex));
        
        if (phase.work_packages) {
          phase.work_packages.forEach((wp: any, wpIndex: number) => {
            workPackages.push(this.normalizeWorkPackage({
              ...wp,
              bucket_id: phase.id || `phase-${phaseIndex}`,
              position: wpIndex,
              in_scope: [...(wp.in_scope || [])],
              out_of_scope: [...(wp.out_of_scope || [])],
              questions: [...(wp.questions || [])]
            }));
          });
        }
      });
    } else if (templatePhases.phases) {
      // Nested phases format
      buckets = templatePhases.phases.map((p: any, i: number) => 
        this.normalizeBucket(p, i)
      );
      workPackages = (templatePhases.workPackages || []).map((wp: any) => 
        this.normalizeWorkPackage({
          ...wp,
          in_scope: [...(wp.in_scope || [])],
          out_of_scope: [...(wp.out_of_scope || [])],
          questions: [...(wp.questions || [])]
        })
      );
    }

    return { buckets, workPackages };
  }

  /**
   * Prepare template data for database storage
   * Ensures proper serialization and prevents data corruption
   */
  static prepareForStorage(data: TemplateData): any {
    return {
      buckets: data.buckets.map(bucket => ({ ...bucket })),
      workPackages: data.workPackages.map(wp => ({
        ...wp,
        // Ensure arrays are properly cloned
        in_scope: [...wp.in_scope],
        out_of_scope: [...wp.out_of_scope],
        questions: [...wp.questions],
        // Ensure pricing details are properly serialized
        pricing_details: { ...wp.pricing_details }
      }))
    };
  }

  /**
   * Private helper methods
   */
  private static ensureStringArray(value: any): string[] {
    if (Array.isArray(value)) {
      return [...value.filter(item => typeof item === 'string')]; // Clone and ensure strings
    }
    if (typeof value === 'string') {
      return [value];
    }
    return [];
  }

  private static normalizeQuestions(value: any): string[] {
    if (Array.isArray(value)) {
      // For backward compatibility, convert Question objects to strings if needed
      return [...value.map(item => 
        typeof item === 'string' ? item : 
        typeof item === 'object' && item.text ? item.text : 
        String(item)
      )];
    }
    if (typeof value === 'string') {
      return [value];
    }
    return [];
  }

  private static normalizePricingType(wp: any): "aufwand" | "festpreis" | "cap" {
    const pricingType = wp.pricing_type || wp.fee_model || wp.pricing;
    
    if (typeof pricingType === 'string') {
      const lower = pricingType.toLowerCase();
      if (lower.includes('festpreis')) return 'festpreis';
      if (lower.includes('cap')) return 'cap';
    }
    
    return 'aufwand';
  }

  private static normalizePricingDetails(wp: any): StandardWorkPackage['pricing_details'] {
    const details = wp.pricing_details || {};
    
    // CRITICAL FIX: Preserve existing hourly rates if they exist at the top level (from external submissions)
    // External submissions store rates directly in wp (partner, equity_partner, etc.)
    const existingHourlyRates: Record<string, number | null> = {};
    
    // Standard seniority level keys that might be stored directly on wp
    const seniorityKeys = [
      'equity_partner', 'partner', 'counsel', 'senior_associate', 'associate',
      'junior_associate', 'associate_8', 'associate_7', 'associate_6', 
      'associate_5', 'associate_4', 'associate_3', 'associate_2', 'associate_1'
    ];
    
    // Extract hourly rates from top level if they exist (external submission format)
    seniorityKeys.forEach(key => {
      if (wp[key] !== undefined && wp[key] !== null) {
        existingHourlyRates[key] = wp[key];
      }
    });
    
    return {
      currency: details.currency || wp.currency || 'EUR',
      hourly_rates: {
        ...(details.hourly_rates || {}),
        ...existingHourlyRates // Preserve merged rates from external submissions
      },
      total_amount: details.total_amount || wp.total_amount || null,
      cap_amount: details.cap_amount || wp.cap_amount || null
    };
  }

  private static getDefaultBucketColor(index: number): string {
    const colors = [
      "bg-blue-100 border-blue-200",
      "bg-green-100 border-green-200", 
      "bg-yellow-100 border-yellow-200",
      "bg-purple-100 border-purple-200",
      "bg-pink-100 border-pink-200",
      "bg-indigo-100 border-indigo-200"
    ];
    return colors[index % colors.length];
  }
}

/**
 * Environment-controlled logger to replace console.log statements
 */
export class Logger {
  private static isDevelopment = import.meta.env.DEV;

  static log(message: string, data?: any) {
    if (this.isDevelopment) {
      console.log(`🔍 ${message}`, data);
    }
  }

  static warn(message: string, data?: any) {
    if (this.isDevelopment) {
      console.warn(`⚠️ ${message}`, data);
    }
  }

  static error(message: string, error?: any) {
    if (this.isDevelopment) {
      console.error(`❌ ${message}`, error);
    }
  }
}