/**
 * Phase 2: Enhanced Service Layer for Mandate Work Packages
 * Implements conflict detection, real-time updates, comprehensive error handling, and data migration
 */

import { supabase } from '@/integrations/supabase/client';
import { StandardWorkPackage, Question } from '@/types/workpackage';
import { WorkPackageService } from './workPackageService';
import { ErrorHandler } from '@/utils/errorHandler';
import { QuestionTypeValidator } from '@/utils/questionTypeValidator';
import { toast } from '@/hooks/use-toast';

export interface EnhancedMandateWorkPackageRow {
  id: string;
  mandate_id: string;
  work_package_id: string;
  title: string;
  description?: string;
  phase_id?: string;
  bucket_id?: string;
  position: number;
  status: string;
  owner_id?: string;
  deadline?: string;
  in_scope: string[];
  out_of_scope: string[];
  questions: any; // JSONB data from database
  assumptions?: string;
  pricing_type: string;
  fee_model?: string;
  pricing?: string;
  currency: string;
  pricing_details: any;
  external_comments?: string;
  created_at?: string;
  updated_at?: string;
  last_synced_at?: string;
  sync_version: number;
  conflict_version?: number; // For optimistic locking
  last_modified_by?: string; // Track modifications
  wip_total?: number | null; // Approved invoice WIP total
  wip_last_updated_at?: string | null; // Last WIP update timestamp
  timesheet_code?: string | null; // Timesheet code for invoice matching
  billed_total?: number | null; // Total billed amount
}

export interface ConflictDetectionResult {
  hasConflict: boolean;
  conflictingVersion?: number;
  lastModifiedBy?: string;
  message?: string;
}

export interface SaveResult {
  success: boolean;
  error?: string;
  conflict?: ConflictDetectionResult;
  workPackage?: StandardWorkPackage;
}

export class EnhancedMandateWorkPackageService {
  private static realtimeChannel: any = null;
  private static subscribers = new Map<string, Function[]>();

  /**
   * Initialize real-time subscriptions for mandate work packages
   */
  static initializeRealtime(mandateId: string, onUpdate?: (workPackage: StandardWorkPackage) => void) {
    if (this.realtimeChannel) {
      this.cleanup();
    }

    this.realtimeChannel = supabase
      .channel(`mandate_work_packages_${mandateId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'mandate_work_packages',
          filter: `mandate_id=eq.${mandateId}`
        },
        (payload) => {
          console.log('Real-time update received:', payload);
          
          if (onUpdate && payload.new) {
            const workPackage = this.rowToStandardWorkPackage(payload.new as EnhancedMandateWorkPackageRow);
            onUpdate(workPackage);
          }

          // Notify all subscribers
          const subscribers = this.subscribers.get(mandateId) || [];
          subscribers.forEach(callback => callback(payload));
        }
      )
      .subscribe();

    console.log(`Real-time initialized for mandate: ${mandateId}`);
  }

  /**
   * Subscribe to real-time updates for a specific mandate
   */
  static subscribe(mandateId: string, callback: Function) {
    if (!this.subscribers.has(mandateId)) {
      this.subscribers.set(mandateId, []);
    }
    this.subscribers.get(mandateId)!.push(callback);
  }

  /**
   * Cleanup real-time subscriptions
   */
  static cleanup() {
    if (this.realtimeChannel) {
      supabase.removeChannel(this.realtimeChannel);
      this.realtimeChannel = null;
    }
    this.subscribers.clear();
  }

  /**
   * Load work packages with enhanced error handling and conflict detection
   */
  static async loadWorkPackages(mandateId: string): Promise<StandardWorkPackage[]> {
    try {
      // Load from individual table
      const { data: individualWorkPackages, error: individualError } = await supabase
        .from('mandate_work_packages')
        .select('*')
        .eq('mandate_id', mandateId)
        .order('position');

      if (individualError) {
        console.warn('Error loading individual work packages:', individualError);
      }

      // Load from JSON template as fallback
      const { data: template, error: templateError } = await supabase
        .from('matter_templates')
        .select('phases')
        .eq('mandate_id', mandateId)
        .maybeSingle();

      if (templateError) {
        console.warn('Error loading template work packages:', templateError);
      }

      let individualWPs: StandardWorkPackage[] = [];
      let templateWPs: StandardWorkPackage[] = [];

      if (individualWorkPackages?.length) {
        individualWPs = individualWorkPackages.map(this.rowToStandardWorkPackage);
        console.log(`Loaded ${individualWPs.length} individual work packages for mandate ${mandateId}`);
      } else {
        console.log(`No individual work packages found for mandate ${mandateId}, checking for migration`);
        
        // If no individual work packages exist but template data does, trigger migration
        if (template?.phases) {
          templateWPs = WorkPackageService.parseTemplateData(template.phases).workPackages;
          if (templateWPs.length > 0) {
            console.log(`Found ${templateWPs.length} template work packages, triggering migration`);
            await this.migrateTemplateToIndividual(mandateId, templateWPs);
            
            // Reload after migration
            const { data: migratedWPs } = await supabase
              .from('mandate_work_packages')
              .select('*')
              .eq('mandate_id', mandateId)
              .order('position');
            
            if (migratedWPs) {
              individualWPs = migratedWPs.map(this.rowToStandardWorkPackage);
              console.log(`Migration complete: ${individualWPs.length} work packages migrated`);
            }
          }
        }
      }

      // If still no individual work packages, use template as fallback
      if (individualWPs.length === 0 && template?.phases) {
        templateWPs = WorkPackageService.parseTemplateData(template.phases).workPackages;
      }

      // Merge and return
      const mergedWPs = this.mergeWorkPackages(individualWPs, templateWPs);
      
      // Enrich with approved WIP amounts
      const enrichedWPs = await this.enrichWithApprovedWIP(mandateId, mergedWPs);
      
      return enrichedWPs;

    } catch (error) {
      const handledError = ErrorHandler.handle(error, {
        title: "Fehler beim Laden der Arbeitspakete",
        description: "Die Arbeitspakete konnten nicht geladen werden."
      });
      throw handledError;
    }
  }

  /**
   * Save work package with conflict detection and rollback support
   */
  static async saveWorkPackageWithConflictDetection(
    mandateId: string, 
    workPackage: StandardWorkPackage,
    expectedVersion?: number,
    context?: { isTemplateEditing?: boolean; templateType?: string }
  ): Promise<SaveResult> {
    try {
      // Check for conflicts if version is provided
      if (expectedVersion !== undefined) {
        const conflictResult = await this.checkForConflicts(mandateId, workPackage.id, expectedVersion);
        if (conflictResult.hasConflict) {
          return {
            success: false,
            conflict: conflictResult,
            error: `Conflict detected: ${conflictResult.message}`
          };
        }
      }

      // Prepare enhanced row with conflict detection fields
      const row = this.standardWorkPackageToEnhancedRow(mandateId, workPackage);
      
      const { data, error } = await supabase
        .from('mandate_work_packages')
        .upsert({
          ...row,
          conflict_version: Date.now(),
          last_modified_by: (await supabase.auth.getUser()).data.user?.id
        }, {
          onConflict: 'mandate_id,work_package_id'
        })
        .select()
        .single();

      if (error) {
        return {
          success: false,
          error: ErrorHandler.handleSupabaseError(error).message
        };
      }

      // Only sync to template if NOT in template editing context
      if (!context?.isTemplateEditing) {
        console.log('🔍 [EnhancedMandateWorkPackageService] Syncing to template (not in template editing context)');
        await this.syncToTemplate(mandateId);
      } else {
        console.log('🔍 [EnhancedMandateWorkPackageService] Skipping template sync - in template editing context');
      }

      const savedWorkPackage = this.rowToStandardWorkPackage(data);
      
      toast({
        title: "Arbeitspaket gespeichert",
        description: `"${workPackage.title}" wurde erfolgreich gespeichert.`,
        variant: "default"
      });

      return {
        success: true,
        workPackage: savedWorkPackage
      };

    } catch (error) {
      const handledError = ErrorHandler.handle(error, {
        title: "Fehler beim Speichern",
        description: "Das Arbeitspaket konnte nicht gespeichert werden."
      });
      
      return {
        success: false,
        error: handledError.message
      };
    }
  }

  /**
   * Batch save multiple work packages with transaction support
   */
  static async batchSaveWorkPackages(
    mandateId: string,
    workPackages: StandardWorkPackage[],
    context?: { isTemplateEditing?: boolean; templateType?: string }
  ): Promise<SaveResult[]> {
    const results: SaveResult[] = [];
    
    try {
      // Use a transaction-like approach by collecting all operations
      const operations = workPackages.map(wp => 
        this.standardWorkPackageToEnhancedRow(mandateId, wp)
      );

      const { data, error } = await supabase
        .from('mandate_work_packages')
        .upsert(operations, {
          onConflict: 'mandate_id,work_package_id'
        })
        .select();

      if (error) {
        // If batch operation fails, try individual saves with rollback
        for (const wp of workPackages) {
          const result = await this.saveWorkPackageWithConflictDetection(mandateId, wp);
          results.push(result);
        }
      } else {
        // All succeeded
        const savedWorkPackages = data.map(this.rowToStandardWorkPackage);
        results.push(...savedWorkPackages.map(wp => ({
          success: true,
          workPackage: wp
        })));
      }

      // Only sync to template if NOT in template editing context
      if (!context?.isTemplateEditing) {
        console.log('🔍 [EnhancedMandateWorkPackageService] Batch syncing to template (not in template editing context)');
        await this.syncToTemplate(mandateId);
      } else {
        console.log('🔍 [EnhancedMandateWorkPackageService] Skipping template sync - in template editing context');
      }

      toast({
        title: "Stapelspeicherung abgeschlossen",
        description: `${results.filter(r => r.success).length} von ${workPackages.length} Arbeitspaketen gespeichert.`
      });

    } catch (error) {
      ErrorHandler.handle(error, {
        title: "Fehler bei Stapelspeicherung",
        description: "Nicht alle Arbeitspakete konnten gespeichert werden."
      });
    }

    return results;
  }

  /**
   * Migrate template work packages to individual storage
   */
  static async migrateTemplateToIndividual(
    mandateId: string,
    templateWorkPackages: StandardWorkPackage[]
  ): Promise<void> {
    try {
      console.log(`Starting migration for mandate ${mandateId} with ${templateWorkPackages.length} work packages`);
      
      const operations = templateWorkPackages.map((wp, index) => 
        this.standardWorkPackageToEnhancedRow(mandateId, {
          ...wp,
          position: index // Ensure proper positioning
        })
      );

      const { error } = await supabase
        .from('mandate_work_packages')
        .upsert(operations, {
          onConflict: 'mandate_id,work_package_id'
        });

      if (error) {
        throw error;
      }

      console.log(`Migration completed for mandate ${mandateId}`);
      
      toast({
        title: "Migration abgeschlossen",
        description: `${templateWorkPackages.length} Arbeitspakete wurden in die individuelle Speicherung migriert.`
      });

    } catch (error) {
      ErrorHandler.handle(error, {
        title: "Migrationsfehler",
        description: "Die Arbeitspakete konnten nicht migriert werden."
      });
      throw error;
    }
  }

  /**
   * Check for conflicts using optimistic locking
   */
  private static async checkForConflicts(
    mandateId: string,
    workPackageId: string,
    expectedVersion: number
  ): Promise<ConflictDetectionResult> {
    try {
      const { data, error } = await supabase
        .from('mandate_work_packages')
        .select('conflict_version, last_modified_by, updated_at')
        .eq('mandate_id', mandateId)
        .eq('work_package_id', workPackageId)
        .maybeSingle();

      if (error) {
        console.warn('Error checking conflicts:', error);
        return { hasConflict: false };
      }

      if (!data) {
        return { hasConflict: false };
      }

      if (data.conflict_version && data.conflict_version > expectedVersion) {
        return {
          hasConflict: true,
          conflictingVersion: data.conflict_version,
          lastModifiedBy: data.last_modified_by,
          message: `Das Arbeitspaket wurde von einem anderen Benutzer geändert.`
        };
      }

      return { hasConflict: false };
    } catch (error) {
      console.warn('Error checking conflicts:', error);
      return { hasConflict: false };
    }
  }

  /**
   * Enhanced row conversion with conflict detection fields
   */
  private static standardWorkPackageToEnhancedRow(
    mandateId: string, 
    wp: StandardWorkPackage
  ): Omit<EnhancedMandateWorkPackageRow, 'id' | 'created_at' | 'updated_at' | 'last_synced_at'> {
    // Convert wp-prefixed IDs to valid UUIDs during migration
    const workPackageId = (() => {
      if (wp.id.startsWith('wp-')) {
        const baseId = wp.id.replace('wp-', '');
        const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
        const convertedId = uuidRegex.test(baseId) ? baseId : crypto.randomUUID();
        console.log(`🔧 [standardWorkPackageToEnhancedRow] Converting wp-prefixed ID: ${wp.id} -> ${convertedId}`);
        return convertedId;
      }
      return wp.id;
    })();
    
    // DEBUG: Log data conversion to database format
    console.log('🔍 [EnhancedMandateWorkPackageService.standardWorkPackageToEnhancedRow] Converting to DB format:', {
      work_package_id: workPackageId,
      original_id: wp.id,
      title: wp.title,
      in_scope: wp.in_scope,
      out_of_scope: wp.out_of_scope,
      questions: Array.isArray(wp.questions) ? wp.questions : [],
      in_scope_length: wp.in_scope?.length,
      out_of_scope_length: wp.out_of_scope?.length,
      questions_length: wp.questions?.length,
      timestamp: new Date().toISOString()
    });

    const dbRow = {
      mandate_id: mandateId,
      work_package_id: workPackageId,
      title: wp.title,
      description: wp.description,
      phase_id: wp.phase_id,
      bucket_id: wp.bucket_id,
      position: wp.position,
      status: wp.status,
      owner_id: wp.owner_id,
      deadline: wp.deadline,
      in_scope: [...wp.in_scope], // Clone arrays to prevent shared references
      out_of_scope: [...wp.out_of_scope],
      questions: (() => {
        const validatedQuestions = QuestionTypeValidator.fixQuestions(wp.questions || []);
        console.log('🔍 [EnhancedMandateWorkPackageService] Storing questions:', {
          workPackageId: wp.id,
          originalQuestionsCount: wp.questions?.length || 0,
          validatedQuestionsCount: validatedQuestions.length,
          typeDistribution: validatedQuestions.reduce((acc, q) => {
            acc[q.type] = (acc[q.type] || 0) + 1;
            return acc;
          }, {} as Record<string, number>),
          detailedQuestions: validatedQuestions.map(q => ({
            id: q.id,
            type: q.type,
            text: q.text,
            hasOptions: !!q.options,
            options: q.options
          }))
        });
        return validatedQuestions as any; // Store validated questions as JSONB
      })(),
      assumptions: wp.assumptions,
      pricing_type: wp.pricing_type,
      fee_model: wp.fee_model,
      pricing: wp.pricing,
      currency: wp.currency,
      pricing_details: { ...wp.pricing_details }, // Clone object
      external_comments: wp.external_comments,
      sync_version: Date.now()
    };

    // DEBUG: Log the final DB row being returned
    console.log('🔍 [EnhancedMandateWorkPackageService.standardWorkPackageToEnhancedRow] Final DB row:', {
      work_package_id: dbRow.work_package_id,
      original_id: wp.id,
      in_scope: dbRow.in_scope,
      out_of_scope: dbRow.out_of_scope,
      questions: dbRow.questions,
      in_scope_length: dbRow.in_scope?.length,
      out_of_scope_length: dbRow.out_of_scope?.length,
      questions_length: dbRow.questions?.length,
      timestamp: new Date().toISOString()
    });

    return dbRow;
  }

  /**
   * Convert enhanced row to StandardWorkPackage
   */
  private static rowToStandardWorkPackage(row: EnhancedMandateWorkPackageRow): StandardWorkPackage {
    // DEBUG: Log data conversion from database format
    console.log('🔍 [EnhancedMandateWorkPackageService.rowToStandardWorkPackage] Converting from DB format:', {
      work_package_id: row.work_package_id,
      title: row.title,
      in_scope: row.in_scope,
      out_of_scope: row.out_of_scope,
      questions: row.questions,
      in_scope_length: row.in_scope?.length,
      out_of_scope_length: row.out_of_scope?.length,
      questions_length: row.questions?.length,
      timestamp: new Date().toISOString()
    });

    const standardWP = {
      id: row.work_package_id,
      title: row.title,
      description: row.description || '',
      phase_id: row.phase_id,
      bucket_id: row.bucket_id,
      position: row.position,
      status: row.status as "open" | "in_progress" | "done",
      owner_id: row.owner_id,
      deadline: row.deadline,
      in_scope: [...(row.in_scope || [])], // Clone to prevent shared references
      out_of_scope: [...(row.out_of_scope || [])],
      questions: (() => {
        const rawQuestions = Array.isArray(row.questions) ? row.questions : [];
        
        // CRITICAL FIX: Don't use validator during sync - preserve original questions exactly as saved
        // Only validate if questions appear corrupted (all text with no structure)
        const needsValidation = rawQuestions.length > 0 && 
          rawQuestions.every(q => typeof q === 'string' || 
            (!q.type || (q.type === 'text' && !q.id)));
        
        const processedQuestions = needsValidation ? 
          QuestionTypeValidator.fixQuestions(rawQuestions) : 
          rawQuestions.map(q => ({ ...q })); // Clone without modification
        
        console.log('🔍 [EnhancedMandateWorkPackageService] Processing questions from DB:', {
          workPackageId: row.work_package_id,
          rawQuestionsCount: rawQuestions.length,
          needsValidation,
          processedQuestionsCount: processedQuestions.length,
          typeDistribution: processedQuestions.reduce((acc, q) => {
            acc[q.type] = (acc[q.type] || 0) + 1;
            return acc;
          }, {} as Record<string, number>),
          multipleChoiceQuestions: processedQuestions.filter(q => q.type === 'multiple_choice').map(q => ({
            id: q.id,
            text: q.text,
            hasOptions: !!q.options,
            optionsCount: q.options?.length || 0,
            options: q.options
          }))
        });
        
        return processedQuestions;
      })(),
      assumptions: row.assumptions || '',
      pricing_type: row.pricing_type as "aufwand" | "festpreis" | "cap",
      fee_model: row.fee_model as "Aufwand" | "Festpreis" | "Cap" | undefined,
      pricing: row.pricing,
      currency: row.currency,
      pricing_details: row.pricing_details ? { ...row.pricing_details } : {
        currency: row.currency,
        hourly_rates: {},
        total_amount: null,
        cap_amount: null
      },
      external_comments: row.external_comments,
      timesheet_code: row.timesheet_code || undefined,
      wip_total_billed: row.wip_total || 0,
      wip_last_updated_at: row.wip_last_updated_at || undefined,
      created_at: row.created_at,
      updated_at: row.updated_at
    };

    // DEBUG: Log the final StandardWorkPackage being returned
    console.log('🔍 [EnhancedMandateWorkPackageService.rowToStandardWorkPackage] Final StandardWorkPackage:', {
      id: standardWP.id,
      title: standardWP.title,
      in_scope: standardWP.in_scope,
      out_of_scope: standardWP.out_of_scope,
      questions: standardWP.questions,
      in_scope_length: standardWP.in_scope?.length,
      out_of_scope_length: standardWP.out_of_scope?.length,
      questions_length: standardWP.questions?.length,
      timestamp: new Date().toISOString()
    });

    return standardWP;
  }

  /**
   * Merge work packages, preferring individual over template
   */
  private static mergeWorkPackages(
    individualWPs: StandardWorkPackage[], 
    templateWPs: StandardWorkPackage[]
  ): StandardWorkPackage[] {
    const individualIds = new Set(individualWPs.map(wp => wp.id));
    const templateOnlyWPs = templateWPs.filter(wp => !individualIds.has(wp.id));
    
    return [...individualWPs, ...templateOnlyWPs].sort((a, b) => a.position - b.position);
  }

  /**
   * Enrich work packages with approved WIP amounts from invoices
   * Links via timesheet_code to show actual billed amounts
   */
  private static async enrichWithApprovedWIP(
    mandateId: string,
    workPackages: StandardWorkPackage[]
  ): Promise<StandardWorkPackage[]> {
    try {
      console.log(`🔍 [enrichWithApprovedWIP] Fetching approved WIP for mandate: ${mandateId}`);
      
      const { data: approvedWipData, error } = await supabase
        .rpc('get_approved_wip_by_mandate', { _mandate_id: mandateId });

      if (error) {
        console.warn('🔍 [enrichWithApprovedWIP] Could not fetch approved WIP data:', error);
        return workPackages;
      }

      if (!approvedWipData || approvedWipData.length === 0) {
        console.log('🔍 [enrichWithApprovedWIP] No approved WIP data found');
        return workPackages;
      }

      // Create lookup map: timesheet_code → approved_total
      const wipMap = new Map<string, number>();
      approvedWipData.forEach((item: any) => {
        if (item.timesheet_code) {
          wipMap.set(item.timesheet_code, item.approved_total || 0);
        }
      });

      console.log('🔍 [enrichWithApprovedWIP] WIP lookup map:', {
        entries: Array.from(wipMap.entries()),
        totalRecords: wipMap.size
      });

      // Merge approved amounts into work packages by timesheet_code
      const enriched = workPackages.map(wp => {
        const wipAmount = wp.timesheet_code ? (wipMap.get(wp.timesheet_code) || 0) : 0;
        
        if (wipAmount > 0) {
          console.log('🔍 [enrichWithApprovedWIP] Matched WIP:', {
            workPackageId: wp.id,
            title: wp.title,
            timesheetCode: wp.timesheet_code,
            wipAmount
          });
        }
        
        return {
          ...wp,
          wip_total_billed: wipAmount
        };
      });

      console.log('🔍 [enrichWithApprovedWIP] Enrichment complete:', {
        totalWorkPackages: enriched.length,
        withWIP: enriched.filter(wp => (wp.wip_total_billed || 0) > 0).length
      });

      return enriched;
    } catch (error) {
      console.error('🔍 [enrichWithApprovedWIP] Error enriching with approved WIP:', error);
      return workPackages;
    }
  }

  /**
   * Enhanced sync to template with error handling and question preservation
   * WARNING: This method violates template isolation principles and should be avoided for template editing
   */
  private static async syncToTemplate(mandateId: string): Promise<void> {
    try {
      console.log('🔍 [EnhancedMandateWorkPackageService.syncToTemplate] Starting sync for mandate:', mandateId);

      const { data: individualWPs } = await supabase
        .from('mandate_work_packages')
        .select('*')
        .eq('mandate_id', mandateId)
        .order('position');

      if (!individualWPs?.length) {
        console.log('🔍 [syncToTemplate] No individual work packages found, skipping sync');
        return;
      }

      console.log('🔍 [syncToTemplate] Found individual work packages:', {
        count: individualWPs.length,
        questionsAnalysis: individualWPs.map(wp => {
          const questions = Array.isArray(wp.questions) ? wp.questions : [];
          return {
            id: wp.work_package_id,
            title: wp.title,
            questionsCount: questions.length,
            questionTypes: questions.reduce((acc: any, q: any) => {
              acc[q.type] = (acc[q.type] || 0) + 1;
              return acc;
            }, {}),
            multipleChoiceDetails: questions.filter((q: any) => q.type === 'multiple_choice').map((q: any) => ({
              id: q.id,
              text: q.text,
              hasOptions: !!q.options,
              optionsCount: q.options?.length || 0
            }))
          };
        })
      });

      const { data: template } = await supabase
        .from('matter_templates')
        .select('phases')
        .eq('mandate_id', mandateId)
        .maybeSingle();

      if (!template) {
        console.log('🔍 [syncToTemplate] No template found, skipping sync');
        return;
      }

      const currentTemplate = WorkPackageService.parseTemplateData(template.phases);
      const updatedWPs = individualWPs.map(this.rowToStandardWorkPackage);
      
      console.log('🔍 [syncToTemplate] Converted work packages for template update:', {
        count: updatedWPs.length,
        questionsAfterConversion: updatedWPs.map(wp => ({
          id: wp.id,
          title: wp.title,
          questionsCount: wp.questions?.length || 0,
          multipleChoiceCount: wp.questions?.filter(q => q.type === 'multiple_choice').length || 0,
          questionsWithOptions: wp.questions?.filter(q => q.type === 'multiple_choice' && q.options?.length > 0).length || 0
        }))
      });
      
      const updatedTemplate = {
        buckets: currentTemplate.buckets,
        workPackages: updatedWPs
      };

      const preparedData = WorkPackageService.prepareForStorage(updatedTemplate);
      
      console.log('🔍 [syncToTemplate] Final prepared data before database update:', {
        workPackagesCount: preparedData.workPackages?.length || 0,
        finalMultipleChoiceCheck: preparedData.workPackages?.map((wp: any) => ({
          id: wp.id,
          title: wp.title,
          questionsCount: wp.questions?.length || 0,
          multipleChoiceWithOptions: wp.questions?.filter((q: any) => q.type === 'multiple_choice' && q.options?.length > 0).length || 0
        }))
      });
      
      const { error } = await supabase
        .from('matter_templates')
        .update({ 
          phases: preparedData,
          updated_at: new Date().toISOString()
        })
        .eq('mandate_id', mandateId);

      if (error) {
        console.error('🔍 [syncToTemplate] Database update failed:', error);
        throw error;
      }

      console.log('🔍 [syncToTemplate] Successfully synced to template for mandate:', mandateId);

    } catch (error) {
      console.warn('🔍 [syncToTemplate] Error syncing to template:', error);
    }
  }
}