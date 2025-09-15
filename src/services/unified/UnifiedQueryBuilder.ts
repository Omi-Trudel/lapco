/**
 * Phase 3: Consolidated Service Layer
 * Unified query builder that eliminates duplicate query patterns
 */

import { UnifiedDataService, UnifiedQueryOptions, UnifiedApiResponse } from './UnifiedDataService';

export interface JoinClause {
  table: string;
  on: string;
  type?: 'inner' | 'left' | 'right';
  select?: string;
}

export interface AggregateOptions {
  count?: string[];
  sum?: string[];
  avg?: string[];
  min?: string[];
  max?: string[];
  groupBy?: string[];
}

/**
 * Unified Query Builder - Provides consistent, chainable query interface
 */
export class UnifiedQueryBuilder<T = any> {
  private tableName: string;
  private options: UnifiedQueryOptions = {};
  private selectFields: string[] = ['*'];
  private joins: JoinClause[] = [];
  private aggregates: AggregateOptions = {};

  constructor(table: string) {
    this.tableName = table;
  }

  /**
   * Select specific fields
   */
  select(fields: string | string[]): this {
    if (typeof fields === 'string') {
      this.selectFields = [fields];
    } else {
      this.selectFields = fields;
    }
    this.options.select = this.selectFields.join(', ');
    return this;
  }

  /**
   * Add where conditions with advanced operators
   */
  where(field: string, operator: string | any, value?: any): this {
    if (!this.options.filters) {
      this.options.filters = {};
    }

    if (typeof operator === 'object' || value === undefined) {
      // Handle complex filters: .where('age', { gte: 18 })
      this.options.filters[field] = operator;
    } else {
      // Handle operator-value pairs: .where('name', 'eq', 'John')
      switch (operator) {
        case 'eq':
        case '=':
          this.options.filters[field] = value;
          break;
        case 'neq':
        case '!=':
          this.options.filters[field] = { neq: value };
          break;
        case 'gt':
        case '>':
          this.options.filters[field] = { gt: value };
          break;
        case 'gte':
        case '>=':
          this.options.filters[field] = { gte: value };
          break;
        case 'lt':
        case '<':
          this.options.filters[field] = { lt: value };
          break;
        case 'lte':
        case '<=':
          this.options.filters[field] = { lte: value };
          break;
        case 'like':
          this.options.filters[field] = { like: value };
          break;
        case 'ilike':
          this.options.filters[field] = { ilike: value };
          break;
        case 'in':
          this.options.filters[field] = { in: Array.isArray(value) ? value : [value] };
          break;
        case 'is':
          this.options.filters[field] = { is: value };
          break;
        default:
          this.options.filters[field] = value;
      }
    }
    return this;
  }

  /**
   * Add multiple where conditions
   */
  whereAll(conditions: Record<string, any>): this {
    if (!this.options.filters) {
      this.options.filters = {};
    }
    Object.assign(this.options.filters, conditions);
    return this;
  }

  /**
   * Add in condition
   */
  whereIn(field: string, values: any[]): this {
    return this.where(field, { in: values });
  }

  /**
   * Add null check
   */
  whereNull(field: string): this {
    return this.where(field, { is: null });
  }

  /**
   * Add not null check
   */
  whereNotNull(field: string): this {
    return this.where(field, { neq: null });
  }

  /**
   * Add like condition
   */
  whereLike(field: string, pattern: string): this {
    return this.where(field, { ilike: `%${pattern}%` });
  }

  /**
   * Add range condition
   */
  whereBetween(field: string, start: any, end: any): this {
    if (!this.options.filters) {
      this.options.filters = {};
    }
    this.options.filters[field] = { gte: start, lte: end };
    return this;
  }

  /**
   * Add join clause
   */
  join(table: string, on: string, type: 'inner' | 'left' | 'right' = 'inner', select?: string): this {
    this.joins.push({ table, on, type, select });
    return this;
  }

  /**
   * Add left join
   */
  leftJoin(table: string, on: string, select?: string): this {
    return this.join(table, on, 'left', select);
  }

  /**
   * Add inner join
   */
  innerJoin(table: string, on: string, select?: string): this {
    return this.join(table, on, 'inner', select);
  }

  /**
   * Add ordering
   */
  orderBy(field: string, direction: 'asc' | 'desc' = 'asc'): this {
    const ascending = direction === 'asc';
    
    if (!this.options.orderBy) {
      this.options.orderBy = [];
    } else if (!Array.isArray(this.options.orderBy)) {
      this.options.orderBy = [this.options.orderBy];
    }
    
    (this.options.orderBy as any[]).push({ column: field, ascending });
    return this;
  }

  /**
   * Add limit
   */
  limit(count: number): this {
    this.options.limit = count;
    return this;
  }

  /**
   * Add offset
   */
  offset(count: number): this {
    this.options.offset = count;
    return this;
  }

  /**
   * Add pagination
   */
  paginate(page: number, pageSize: number = 20): this {
    this.options.limit = pageSize;
    this.options.offset = (page - 1) * pageSize;
    return this;
  }

  /**
   * Add aggregation functions
   */
  count(field?: string): this {
    if (!this.aggregates.count) this.aggregates.count = [];
    this.aggregates.count.push(field || '*');
    return this;
  }

  sum(field: string): this {
    if (!this.aggregates.sum) this.aggregates.sum = [];
    this.aggregates.sum.push(field);
    return this;
  }

  avg(field: string): this {
    if (!this.aggregates.avg) this.aggregates.avg = [];
    this.aggregates.avg.push(field);
    return this;
  }

  min(field: string): this {
    if (!this.aggregates.min) this.aggregates.min = [];
    this.aggregates.min.push(field);
    return this;
  }

  max(field: string): this {
    if (!this.aggregates.max) this.aggregates.max = [];
    this.aggregates.max.push(field);
    return this;
  }

  groupBy(field: string): this {
    if (!this.aggregates.groupBy) this.aggregates.groupBy = [];
    this.aggregates.groupBy.push(field);
    return this;
  }

  /**
   * Execute the query and return results
   */
  async get(): Promise<UnifiedApiResponse<T[]>> {
    // Build select clause with joins and aggregates
    let selectClause = this.selectFields.join(', ');
    
    if (this.joins.length > 0) {
      const joinSelects = this.joins
        .filter(join => join.select)
        .map(join => `${join.table}(${join.select})`)
        .join(', ');
      
      if (joinSelects) {
        selectClause = selectClause === '*' ? joinSelects : `${selectClause}, ${joinSelects}`;
      }
    }

    // Add aggregate functions to select
    const aggregateSelects: string[] = [];
    if (this.aggregates.count) {
      aggregateSelects.push(...this.aggregates.count.map(field => 
        field === '*' ? 'count(*)' : `count(${field})`
      ));
    }
    if (this.aggregates.sum) {
      aggregateSelects.push(...this.aggregates.sum.map(field => `sum(${field})`));
    }
    if (this.aggregates.avg) {
      aggregateSelects.push(...this.aggregates.avg.map(field => `avg(${field})`));
    }
    if (this.aggregates.min) {
      aggregateSelects.push(...this.aggregates.min.map(field => `min(${field})`));
    }
    if (this.aggregates.max) {
      aggregateSelects.push(...this.aggregates.max.map(field => `max(${field})`));
    }

    if (aggregateSelects.length > 0) {
      selectClause = aggregateSelects.join(', ');
    }

    this.options.select = selectClause;

    return UnifiedDataService.query<T>(this.tableName, this.options);
  }

  /**
   * Execute the query and return first result
   */
  async first(): Promise<UnifiedApiResponse<T>> {
    this.limit(1);
    const result = await this.get();
    
    if (result.error) {
      return { data: null, error: result.error };
    }
    
    return { 
      data: result.data && result.data.length > 0 ? result.data[0] : null, 
      error: null 
    };
  }

  /**
   * Count records matching the query
   */
  async countRecords(): Promise<UnifiedApiResponse<number>> {
    const countBuilder = new UnifiedQueryBuilder(this.tableName);
    countBuilder.options.filters = this.options.filters;
    countBuilder.select('count(*)');
    
    const result = await countBuilder.first();
    
    if (result.error) {
      return { data: null, error: result.error };
    }
    
    const count = (result.data as any)?.count || 0;
    return { data: count, error: null };
  }

  /**
   * Check if records exist
   */
  async exists(): Promise<UnifiedApiResponse<boolean>> {
    const countResult = await this.countRecords();
    
    if (countResult.error) {
      return { data: null, error: countResult.error };
    }
    
    return { data: (countResult.data || 0) > 0, error: null };
  }
}

/**
 * Factory function for creating query builders
 */
export function createQueryBuilder<T = any>(table: string): UnifiedQueryBuilder<T> {
  return new UnifiedQueryBuilder<T>(table);
}

/**
 * Convenience functions for common queries
 */
export const UnifiedQueries = {
  /**
   * Get mandates with proposal statistics
   */
  getMandatesWithStats: (userId: string, organizationId?: string) => {
    let builder = createQueryBuilder('mandates')
      .select(`
        *,
        profiles!mandates_owner_id_fkey(display_name),
        rfps(id, status)
      `)
      .orderBy('created_at', 'desc');
    
    if (organizationId) {
      builder = builder.where('organization_id', organizationId);
    } else {
      builder = builder.where('owner_id', userId);
    }
    
    return builder;
  },

  /**
   * Get RFP invitations with related data
   */
  getRFPInvitationsWithData: (anbieterId: string) => {
    return createQueryBuilder('rfp_invitations')
      .select(`
        *,
        rfps!inner(id, step_data, status),
        anbieter!inner(id, name)
      `)
      .where('anbieter_id', anbieterId)
      .orderBy('invited_at', 'desc');
  },

  /**
   * Get proposals with comprehensive data
   */
  getProposalsForRFP: (rfpId: string) => {
    return createQueryBuilder('rfp_invitations')
      .select(`
        id,
        rfp_id,
        anbieter_id,
        status,
        created_at,
        updated_at,
        rfps!inner (
          id,
          mandate_id,
          status,
          step_data,
          mandates!inner (
            id,
            title,
            matter_type
          )
        ),
        anbieter!inner (
          id,
          name,
          logo_url,
          description,
          size_desc,
          specialties,
          afa_rate
        )
      `)
      .where('rfp_id', rfpId);
  },

  /**
   * Get work packages by context
   */
  getWorkPackagesByContext: (context: 'template' | 'mandate' | 'external', contextId: string) => {
    const tableMap = {
      template: 'work_package_templates',
      mandate: 'work_packages',
      external: 'external_work_package_submissions'
    };
    
    const contextField = context === 'template' ? 'template_id' : 
                        context === 'mandate' ? 'mandate_id' : 'rfp_invitation_id';
    
    return createQueryBuilder(tableMap[context])
      .select('*')
      .where(contextField, contextId)
      .orderBy('position', 'asc');
  }
};