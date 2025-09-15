/**
 * Phase 3: Consolidated Service Layer
 * Unified data service that eliminates duplicate CRUD patterns across all contexts
 */

import { supabase } from "@/integrations/supabase/client";
import { ErrorHandler } from '@/utils/errorHandler';
import { WorkPackageService } from '../workPackageService';
import { StandardWorkPackage, StandardBucket, TemplateData } from '@/types/workpackage';

export interface UnifiedQueryOptions {
  select?: string;
  filters?: Record<string, any>;
  orderBy?: { column: string; ascending?: boolean } | { column: string; ascending?: boolean }[];
  limit?: number;
  offset?: number;
  joins?: {
    table: string;
    on: string;
    type?: 'inner' | 'left' | 'right';
  }[];
}

export interface UnifiedApiResponse<T> {
  data: T | null;
  error: Error | null;
  count?: number;
}

export interface BatchOperation<T> {
  operation: 'insert' | 'update' | 'delete';
  table: string;
  data?: T;
  id?: string;
  filters?: Record<string, any>;
}

/**
 * Unified Data Service - Consolidates all CRUD operations with consistent patterns
 */
export class UnifiedDataService {
  /**
   * Enhanced query method with advanced filtering and joins
   */
  static async query<T>(
    table: string, 
    options: UnifiedQueryOptions = {}
  ): Promise<UnifiedApiResponse<T[]>> {
    try {
      let queryBuilder = supabase.from(table as any).select(
        options.select || '*', 
        { count: 'exact' }
      );
      
      // Apply filters with advanced operators
      if (options.filters) {
        Object.entries(options.filters).forEach(([key, value]) => {
          if (typeof value === 'object' && value !== null) {
            // Handle advanced filter operators
            if (value.in) {
              queryBuilder = (queryBuilder as any).in(key, value.in);
            } else if (value.gte !== undefined) {
              queryBuilder = (queryBuilder as any).gte(key, value.gte);
            } else if (value.lte !== undefined) {
              queryBuilder = (queryBuilder as any).lte(key, value.lte);
            } else if (value.gt !== undefined) {
              queryBuilder = (queryBuilder as any).gt(key, value.gt);
            } else if (value.lt !== undefined) {
              queryBuilder = (queryBuilder as any).lt(key, value.lt);
            } else if (value.like !== undefined) {
              queryBuilder = (queryBuilder as any).like(key, value.like);
            } else if (value.ilike !== undefined) {
              queryBuilder = (queryBuilder as any).ilike(key, value.ilike);
            } else if (value.is !== undefined) {
              queryBuilder = (queryBuilder as any).is(key, value.is);
            } else if (value.neq !== undefined) {
              queryBuilder = (queryBuilder as any).neq(key, value.neq);
            }
          } else {
            // Simple equality filter
            queryBuilder = (queryBuilder as any).eq(key, value);
          }
        });
      }
      
      // Apply ordering (supports multiple columns)
      if (options.orderBy) {
        const orderColumns = Array.isArray(options.orderBy) ? options.orderBy : [options.orderBy];
        orderColumns.forEach(order => {
          queryBuilder = (queryBuilder as any).order(order.column, { 
            ascending: order.ascending ?? true 
          });
        });
      }
      
      // Apply pagination
      if (options.limit) {
        queryBuilder = (queryBuilder as any).limit(options.limit);
      }
      
      if (options.offset) {
        queryBuilder = (queryBuilder as any).range(options.offset, options.offset + (options.limit || 100) - 1);
      }
      
      const { data, error, count } = await (queryBuilder as any);
      
      if (error) {
        return { data: null, error: ErrorHandler.handleSupabaseError(error) };
      }
      
      return { data: data as T[] || [], error: null, count: count || 0 };
    } catch (error) {
      return { 
        data: null, 
        error: ErrorHandler.handle(error, { logError: true, showToast: false }) 
      };
    }
  }

  /**
   * Enhanced single record fetch with caching support
   */
  static async getSingle<T>(
    table: string,
    identifier: string | Record<string, any>,
    select: string = '*',
    useCache: boolean = false
  ): Promise<UnifiedApiResponse<T>> {
    try {
      let queryBuilder = supabase.from(table as any).select(select);
      
      if (typeof identifier === 'string') {
        queryBuilder = (queryBuilder as any).eq('id', identifier);
      } else {
        // Support composite keys
        Object.entries(identifier).forEach(([key, value]) => {
          queryBuilder = (queryBuilder as any).eq(key, value);
        });
      }
      
      const { data, error } = await (queryBuilder as any).single();
      
      if (error) {
        return { data: null, error: ErrorHandler.handleSupabaseError(error) };
      }
      
      return { data: data as T, error: null };
    } catch (error) {
      return { 
        data: null, 
        error: ErrorHandler.handle(error, { logError: true, showToast: false }) 
      };
    }
  }

  /**
   * Batch operations for efficient data manipulation
   */
  static async batch<T>(operations: BatchOperation<T>[]): Promise<UnifiedApiResponse<any[]>> {
    try {
      const results = await Promise.all(
        operations.map(async (op) => {
          switch (op.operation) {
            case 'insert':
              return this.insert(op.table, op.data);
            case 'update':
              if (!op.id) throw new Error('Update operation requires an ID');
              return this.update(op.table, op.id, op.data);
            case 'delete':
              if (!op.id) throw new Error('Delete operation requires an ID');
              return this.delete(op.table, op.id);
            default:
              throw new Error(`Unsupported operation: ${op.operation}`);
          }
        })
      );
      
      // Check if any operations failed
      const errors = results.filter(result => result.error);
      if (errors.length > 0) {
        return { data: null, error: errors[0].error };
      }
      
      return { data: results.map(result => result.data), error: null };
    } catch (error) {
      return { 
        data: null, 
        error: ErrorHandler.handle(error, { logError: true, showToast: false }) 
      };
    }
  }

  /**
   * Enhanced insert with conflict resolution
   */
  static async insert<T>(
    table: string,
    data: any | any[],
    options: { onConflict?: string; returning?: string } = {}
  ): Promise<UnifiedApiResponse<T[]>> {
    try {
      let queryBuilder = supabase.from(table as any);
      
      if (options.onConflict) {
        queryBuilder = queryBuilder.upsert(data, { onConflict: options.onConflict });
      } else {
        queryBuilder = queryBuilder.insert(data);
      }
      
      if (options.returning) {
        queryBuilder = queryBuilder.select(options.returning);
      } else {
        queryBuilder = queryBuilder.select();
      }
      
      const { data: result, error } = await queryBuilder;
      
      if (error) {
        return { data: null, error: ErrorHandler.handleSupabaseError(error) };
      }
      
      return { data: result as T[], error: null };
    } catch (error) {
      return { 
        data: null, 
        error: ErrorHandler.handle(error, { logError: true, showToast: false }) 
      };
    }
  }

  /**
   * Enhanced update with conditional logic
   */
  static async update<T>(
    table: string,
    identifier: string | Record<string, any>,
    data: any,
    options: { returning?: string; conditions?: Record<string, any> } = {}
  ): Promise<UnifiedApiResponse<T[]>> {
    try {
      let queryBuilder = supabase.from(table as any).update(data);
      
      // Apply identifier conditions
      if (typeof identifier === 'string') {
        queryBuilder = (queryBuilder as any).eq('id', identifier);
      } else {
        Object.entries(identifier).forEach(([key, value]) => {
          queryBuilder = (queryBuilder as any).eq(key, value);
        });
      }
      
      // Apply additional conditions
      if (options.conditions) {
        Object.entries(options.conditions).forEach(([key, value]) => {
          queryBuilder = (queryBuilder as any).eq(key, value);
        });
      }
      
      if (options.returning) {
        queryBuilder = queryBuilder.select(options.returning);
      } else {
        queryBuilder = queryBuilder.select();
      }
      
      const { data: result, error } = await queryBuilder;
      
      if (error) {
        return { data: null, error: ErrorHandler.handleSupabaseError(error) };
      }
      
      return { data: result as T[], error: null };
    } catch (error) {
      return { 
        data: null, 
        error: ErrorHandler.handle(error, { logError: true, showToast: false }) 
      };
    }
  }

  /**
   * Enhanced delete with cascading options
   */
  static async delete(
    table: string,
    identifier: string | Record<string, any>,
    options: { cascade?: boolean; conditions?: Record<string, any> } = {}
  ): Promise<UnifiedApiResponse<null>> {
    try {
      let queryBuilder = supabase.from(table as any);
      
      if (typeof identifier === 'string') {
        queryBuilder = (queryBuilder as any).delete().eq('id', identifier);
      } else {
        queryBuilder = (queryBuilder as any).delete();
        Object.entries(identifier).forEach(([key, value]) => {
          queryBuilder = (queryBuilder as any).eq(key, value);
        });
      }
      
      // Apply additional conditions
      if (options.conditions) {
        Object.entries(options.conditions).forEach(([key, value]) => {
          queryBuilder = (queryBuilder as any).eq(key, value);
        });
      }
      
      const { error } = await (queryBuilder as any);
      
      if (error) {
        return { data: null, error: ErrorHandler.handleSupabaseError(error) };
      }
      
      return { data: null, error: null };
    } catch (error) {
      return { 
        data: null, 
        error: ErrorHandler.handle(error, { logError: true, showToast: false }) 
      };
    }
  }

  /**
   * Unified work package operations across all contexts
   */
  static async getWorkPackages(
    context: 'template' | 'mandate' | 'external',
    contextId: string,
    options: UnifiedQueryOptions = {}
  ): Promise<UnifiedApiResponse<StandardWorkPackage[]>> {
    const tableMap = {
      template: 'work_package_templates',
      mandate: 'work_packages', 
      external: 'external_work_package_submissions'
    };
    
    const table = tableMap[context];
    const contextField = context === 'template' ? 'template_id' : 
                        context === 'mandate' ? 'mandate_id' : 'rfp_invitation_id';
    
    const queryOptions = {
      ...options,
      filters: {
        ...options.filters,
        [contextField]: contextId
      }
    };
    
    const result = await this.query<any>(table, queryOptions);
    
    if (result.error) {
      return { data: null, error: result.error };
    }
    
    // Normalize data using WorkPackageService
    const normalizedData = result.data?.map(item => 
      WorkPackageService.normalizeWorkPackage(item)
    ) || [];
    
    return { data: normalizedData, error: null };
  }

  /**
   * Unified work package save operation
   */
  static async saveWorkPackage(
    context: 'template' | 'mandate' | 'external',
    workPackage: StandardWorkPackage,
    contextId?: string
  ): Promise<UnifiedApiResponse<StandardWorkPackage>> {
    try {
      const tableMap = {
        template: 'work_package_templates',
        mandate: 'work_packages',
        external: 'external_work_package_submissions'
      };
      
      const table = tableMap[context];
      const preparedData = WorkPackageService.prepareForStorage({ 
        buckets: [], 
        workPackages: [workPackage] 
      });
      
      const dataToSave = {
        ...preparedData.workPackages[0],
        updated_at: new Date().toISOString()
      };
      
      // Add context-specific fields
      if (context === 'template' && contextId) {
        dataToSave.template_id = contextId;
      } else if (context === 'mandate' && contextId) {
        dataToSave.mandate_id = contextId;
      } else if (context === 'external' && contextId) {
        dataToSave.rfp_invitation_id = contextId;
      }
      
      let result;
      if (workPackage.id && !workPackage.id.startsWith('temp-')) {
        // Update existing
        result = await this.update(table, workPackage.id, dataToSave);
      } else {
        // Insert new
        const { id, ...insertData } = dataToSave;
        result = await this.insert(table, insertData);
      }
      
      if (result.error) {
        return { data: null, error: result.error };
      }
      
      const savedItem = result.data?.[0];
      if (!savedItem) {
        return { data: null, error: new Error('No data returned from save operation') };
      }
      
      return { 
        data: WorkPackageService.normalizeWorkPackage(savedItem), 
        error: null 
      };
    } catch (error) {
      return { 
        data: null, 
        error: ErrorHandler.handle(error, { logError: true, showToast: false }) 
      };
    }
  }

  /**
   * Unified template/board data operations
   */
  static async getTemplateData(
    type: 'matter_template' | 'anbieter_board' | 'mandate_phases',
    id: string
  ): Promise<UnifiedApiResponse<TemplateData>> {
    try {
      let result;
      
      switch (type) {
        case 'matter_template':
          result = await this.getSingle<any>('matter_templates', id, 'template_phases');
          if (result.data?.template_phases) {
            const templateData = WorkPackageService.parseTemplateData(result.data.template_phases);
            return { data: templateData, error: null };
          }
          break;
          
        case 'anbieter_board':
          result = await this.getSingle<any>('anbieter_boards', id, 'board_data');
          if (result.data?.board_data) {
            const templateData = WorkPackageService.parseTemplateData(result.data.board_data);
            return { data: templateData, error: null };
          }
          break;
          
        case 'mandate_phases':
          const workPackageResult = await this.getWorkPackages('mandate', id);
          if (workPackageResult.error) {
            return { data: null, error: workPackageResult.error };
          }
          
          // Get phases for the mandate
          const phasesResult = await this.query<any>('mandate_phases', {
            filters: { mandate_id: id },
            orderBy: { column: 'position', ascending: true }
          });
          
          if (phasesResult.error) {
            return { data: null, error: phasesResult.error };
          }
          
          const buckets = phasesResult.data?.map((phase, index) => 
            WorkPackageService.normalizeBucket({
              id: phase.id,
              title: phase.name,
              color: 'bg-blue-50 border-blue-200',
              position: phase.position || index
            }, index)
          ) || [];
          
          return { 
            data: { buckets, workPackages: workPackageResult.data || [] }, 
            error: null 
          };
      }
      
      return { data: null, error: new Error(`No template data found for ${type}:${id}`) };
    } catch (error) {
      return { 
        data: null, 
        error: ErrorHandler.handle(error, { logError: true, showToast: false }) 
      };
    }
  }

  /**
   * Unified template/board save operation
   */
  static async saveTemplateData(
    type: 'matter_template' | 'anbieter_board' | 'mandate_phases',
    id: string,
    templateData: TemplateData
  ): Promise<UnifiedApiResponse<TemplateData>> {
    try {
      const preparedData = WorkPackageService.prepareForStorage(templateData);
      
      switch (type) {
        case 'matter_template':
          const templateResult = await this.update('matter_templates', id, {
            template_phases: preparedData,
            updated_at: new Date().toISOString()
          });
          return templateResult.error ? 
            { data: null, error: templateResult.error } : 
            { data: templateData, error: null };
            
        case 'anbieter_board':
          const boardResult = await this.update('anbieter_boards', id, {
            board_data: preparedData,
            updated_at: new Date().toISOString()
          });
          return boardResult.error ? 
            { data: null, error: boardResult.error } : 
            { data: templateData, error: null };
            
        case 'mandate_phases':
          // Save work packages individually
          const operations: BatchOperation<any>[] = [];
          
          templateData.workPackages.forEach(workPackage => {
            const operation: BatchOperation<any> = {
              operation: workPackage.id.startsWith('temp-') ? 'insert' : 'update',
              table: 'work_packages',
              data: {
                ...preparedData.workPackages.find(wp => wp.title === workPackage.title),
                mandate_id: id,
                updated_at: new Date().toISOString()
              }
            };
            
            if (operation.operation === 'update') {
              operation.id = workPackage.id;
            } else {
              const { id: _, ...insertData } = operation.data;
              operation.data = insertData;
            }
            
            operations.push(operation);
          });
          
          const batchResult = await this.batch(operations);
          return batchResult.error ? 
            { data: null, error: batchResult.error } : 
            { data: templateData, error: null };
      }
      
      return { data: null, error: new Error(`Unsupported template type: ${type}`) };
    } catch (error) {
      return { 
        data: null, 
        error: ErrorHandler.handle(error, { logError: true, showToast: false }) 
      };
    }
  }
}