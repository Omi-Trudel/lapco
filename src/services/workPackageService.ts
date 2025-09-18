/**
 * WorkPackage Data Service
 * Handles all data transformations, validations, and standardizations
 * This eliminates complex parsing logic scattered throughout components
 */

import { StandardWorkPackage, StandardBucket, TemplateData, Question } from '@/types/workpackage';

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
    console.log('🔍 [WorkPackageService.prepareForStorage] Processing data for storage:', {
      workPackagesCount: data.workPackages.length,
      questionsAnalysis: data.workPackages.map(wp => ({
        id: wp.id,
        title: wp.title,
        questionsCount: wp.questions?.length || 0,
        questionTypes: wp.questions?.reduce((acc, q) => {
          acc[q.type] = (acc[q.type] || 0) + 1;
          return acc;
        }, {} as Record<string, number>),
        multipleChoiceDetails: wp.questions?.filter(q => q.type === 'multiple_choice').map(q => ({
          id: q.id,
          text: q.text,
          hasOptions: !!q.options,
          optionsCount: q.options?.length || 0
        }))
      }))
    });

    const prepared = {
      buckets: data.buckets.map(bucket => ({ ...bucket })),
      workPackages: data.workPackages.map(wp => ({
        ...wp,
        // Ensure arrays are properly cloned with deep copying for questions
        in_scope: [...wp.in_scope],
        out_of_scope: [...wp.out_of_scope],
        questions: wp.questions.map(q => ({
          ...q,
          // Preserve options array for multiple choice questions
          options: q.options ? [...q.options] : undefined
        })),
        // Ensure pricing details are properly serialized
        pricing_details: { ...wp.pricing_details }
      }))
    };

    console.log('🔍 [WorkPackageService.prepareForStorage] Prepared data:', {
      workPackagesCount: prepared.workPackages.length,
      finalQuestionsAnalysis: prepared.workPackages.map(wp => ({
        id: wp.id,
        title: wp.title,
        questionsCount: wp.questions?.length || 0,
        multipleChoiceCount: wp.questions?.filter(q => q.type === 'multiple_choice').length || 0,
        questionsWithOptions: wp.questions?.filter(q => q.type === 'multiple_choice' && q.options?.length > 0).length || 0
      }))
    });

    return prepared;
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

  private static normalizeQuestions(value: any): Question[] {
    if (Array.isArray(value)) {
      return [...value.map(item => {
        if (typeof item === 'string') {
          // Convert legacy string to Question object with intelligent type detection
          const text = item.toLowerCase();
          let type: 'text' | 'checkbox' | 'multiple_choice' = 'text';
          
          if (text.includes('ja/nein') || text.includes('yes/no') || text.includes('checkbox') || 
              text.includes('bestätig') || text.includes('confirm') || text.includes('check') || 
              text.includes('tick')) {
            type = 'checkbox';
          } else if (text.includes('auswahl') || text.includes('option') || text.includes('wählen') || 
                     text.includes('choose') || text.includes('select') || text.includes('multiple') || 
                     text.includes('choice')) {
            type = 'multiple_choice';
          }
          
          const question: Question = {
            id: `legacy_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            text: item,
            type,
            required: false
          };
          
          if (type === 'multiple_choice') {
            question.options = ['Option 1', 'Option 2', 'Option 3'];
          }
          
          console.log('🔍 [WorkPackageService] Converted string to question:', { text: item, type });
          return question;
        } else if (typeof item === 'object' && item.text) {
          // CRITICAL: Preserve existing question type and structure
          const normalizedQuestion: Question = {
            id: item.id || `q_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            text: item.text,
            type: item.type || 'text', // Preserve existing type
            required: Boolean(item.required)
          };
          
          // Ensure multiple choice questions have options
          if (normalizedQuestion.type === 'multiple_choice') {
            normalizedQuestion.options = Array.isArray(item.options) && item.options.length > 0
              ? [...item.options] // Clone existing options
              : ['Option 1', 'Option 2', 'Option 3']; // Default options
          }
          
          // Extensive logging for debugging question type preservation
          console.log('🔍 [WorkPackageService.normalizeQuestions] Processing question:', {
            originalType: item.type,
            normalizedType: normalizedQuestion.type,
            hasOptions: !!normalizedQuestion.options,
            optionsCount: normalizedQuestion.options?.length,
            text: item.text,
            typePreserved: item.type === normalizedQuestion.type
          });
          
          return normalizedQuestion;
        }
        return {
          id: `fallback_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          text: String(item),
          type: 'text' as const,
          required: false
        };
      })];
    }
    if (typeof value === 'string') {
      return [{
        id: `single_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        text: value,
        type: 'text' as const,
        required: false
      }];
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
    
    return {
      currency: details.currency || wp.currency || 'EUR',
      hourly_rates: details.hourly_rates || {},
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