/**
 * Kanban Board Migration Status Tracker
 * 
 * This file tracks the migration progress of all Kanban boards to use
 * the enhanced ExternalWorkPackageDrawer and StandardWorkPackage interface.
 */

export interface KanbanBoardStatus {
  componentPath: string;
  status: 'migrated' | 'in-progress' | 'pending';
  features: {
    unifiedDrawer: boolean;
    standardWorkPackage: boolean;
    enhancedPricing: boolean;
    germanCurrency: boolean;
    activitiesSupport: boolean;
    contextAware: boolean;
  };
  notes?: string;
}

export const KANBAN_MIGRATION_STATUS: Record<string, KanbanBoardStatus> = {
  // Phase 1 & 2: Core Infrastructure (COMPLETED)
  'core-types': {
    componentPath: 'src/types/workpackage.ts',
    status: 'migrated',
    features: {
      unifiedDrawer: true,
      standardWorkPackage: true,
      enhancedPricing: true,
      germanCurrency: true,
      activitiesSupport: true,
      contextAware: true,
    },
    notes: 'Enhanced StandardWorkPackage with 10-level pricing matrix and activities support'
  },
  
  'unified-drawer': {
    componentPath: 'src/components/shared/UniversalWorkPackageDrawer.tsx',
    status: 'migrated',
    features: {
      unifiedDrawer: true,
      standardWorkPackage: true,
      enhancedPricing: true,
      germanCurrency: true,
      activitiesSupport: true,
      contextAware: true,
    },
    notes: 'Universal wrapper providing backward compatibility while using ExternalWorkPackageDrawer internally'
  },

  // Phase 3: Legacy Kanban Components Migration (IN PROGRESS)
  'ma-template-kanban': {
    componentPath: 'src/components/ma-template/KanbanBoard.tsx',
    status: 'migrated',
    features: {
      unifiedDrawer: true,
      standardWorkPackage: true,
      enhancedPricing: true,
      germanCurrency: true,
      activitiesSupport: true,
      contextAware: true,
    },
    notes: 'Converted to use ExternalWorkPackageDrawer via UniversalWorkPackageDrawer wrapper'
  },

  'external-anbieter-board': {
    componentPath: 'src/pages/ExternalAnbieterBoard.tsx',
    status: 'migrated',
    features: {
      unifiedDrawer: true,
      standardWorkPackage: true,
      enhancedPricing: true,
      germanCurrency: true,
      activitiesSupport: true,
      contextAware: true,
    },
    notes: 'Uses ExternalWorkPackageDrawer directly for external law firm mode'
  },

  'template-kanban-board': {
    componentPath: 'src/components/templates/TemplateKanbanBoard.tsx',
    status: 'in-progress',
    features: {
      unifiedDrawer: false,
      standardWorkPackage: false,
      enhancedPricing: false,
      germanCurrency: false,
      activitiesSupport: false,
      contextAware: false,
    },
    notes: 'Large legacy component - needs comprehensive migration'
  },

  'enhanced-template-kanban': {
    componentPath: 'src/components/templates/EnhancedTemplateKanbanBoard.tsx',
    status: 'migrated',
    features: {
      unifiedDrawer: true,
      standardWorkPackage: true,
      enhancedPricing: true,
      germanCurrency: true,
      activitiesSupport: true,
      contextAware: true,
    },
    notes: 'Enhanced version now uses ExternalWorkPackageDrawer via UniversalWorkPackageDrawer'
  },

  // Phase 4: Modern Board Components (COMPLETED)
  'migrated-template-workflow': {
    componentPath: 'src/components/templates/MigratedTemplateWorkflowBoard.tsx',
    status: 'migrated',
    features: {
      unifiedDrawer: true,
      standardWorkPackage: true,
      enhancedPricing: true,
      germanCurrency: true,
      activitiesSupport: true,
      contextAware: true,
    },
    notes: 'Uses ExternalWorkPackageDrawer via UniversalWorkPackageDrawer wrapper'
  },

  'mandate-board': {
    componentPath: 'src/pages/MandateBoard.tsx',
    status: 'migrated',
    features: {
      unifiedDrawer: true,
      standardWorkPackage: true,
      enhancedPricing: true,
      germanCurrency: true,
      activitiesSupport: true,
      contextAware: true,
    },
    notes: 'Uses ExternalWorkPackageDrawer via MigratedTemplateWorkflowBoard → UniversalWorkPackageDrawer'
  },

  // Phase 5: Context-Specific Features (PENDING)
  'rfp-creation-boards': {
    componentPath: 'Various RFP creation components',
    status: 'pending',
    features: {
      unifiedDrawer: false,
      standardWorkPackage: false,
      enhancedPricing: false,
      germanCurrency: false,
      activitiesSupport: false,
      contextAware: false,
    },
    notes: 'Need to identify and migrate RFP creation kanban components'
  },

  // Phase 6: Data Persistence & Testing (IN PROGRESS)
  'enhanced-mandate-service': {
    componentPath: 'src/services/enhancedMandateWorkPackageService.ts',
    status: 'migrated',
    features: {
      unifiedDrawer: true,
      standardWorkPackage: true,
      enhancedPricing: true,
      germanCurrency: true,
      activitiesSupport: true,
      contextAware: true,
    },
    notes: 'Enhanced service with full data persistence support'
  },

  'backward-compatibility': {
    componentPath: 'src/services/workPackageService.ts',
    status: 'migrated',
    features: {
      unifiedDrawer: true,
      standardWorkPackage: true,
      enhancedPricing: true,
      germanCurrency: true,
      activitiesSupport: true,
      contextAware: true,
    },
    notes: 'Normalization functions ensure backward compatibility'
  }
};

/**
 * Get overall migration progress
 */
export function getMigrationProgress(): {
  completed: number;
  total: number;
  percentage: number;
  summary: string;
} {
  const statuses = Object.values(KANBAN_MIGRATION_STATUS);
  const completed = statuses.filter(s => s.status === 'migrated').length;
  const total = statuses.length;
  const percentage = Math.round((completed / total) * 100);
  
  const inProgress = statuses.filter(s => s.status === 'in-progress').length;
  const pending = statuses.filter(s => s.status === 'pending').length;
  
  return {
    completed,
    total,
    percentage,
    summary: `${completed}/${total} components migrated (${percentage}%). ${inProgress} in progress, ${pending} pending.`
  };
}

/**
 * Get components by migration status
 */
export function getComponentsByStatus(status: 'migrated' | 'in-progress' | 'pending'): KanbanBoardStatus[] {
  return Object.values(KANBAN_MIGRATION_STATUS).filter(s => s.status === status);
}

/**
 * Check if a specific feature is fully implemented across all components
 */
export function isFeatureFullyImplemented(feature: keyof KanbanBoardStatus['features']): {
  implemented: boolean;
  coverage: number;
  missingComponents: string[];
} {
  const statuses = Object.values(KANBAN_MIGRATION_STATUS);
  const totalComponents = statuses.length;
  const implementedComponents = statuses.filter(s => s.features[feature]).length;
  const coverage = Math.round((implementedComponents / totalComponents) * 100);
  
  const missingComponents = statuses
    .filter(s => !s.features[feature])
    .map(s => s.componentPath);
  
  return {
    implemented: implementedComponents === totalComponents,
    coverage,
    missingComponents
  };
}

/**
 * Generate migration report
 */
export function generateMigrationReport(): string {
  const progress = getMigrationProgress();
  const features = [
    'unifiedDrawer',
    'standardWorkPackage', 
    'enhancedPricing',
    'germanCurrency',
    'activitiesSupport',
    'contextAware'
  ] as const;
  
  let report = `# Kanban Board Migration Report\n\n`;
  report += `## Overall Progress: ${progress.summary}\n\n`;
  
  report += `## Feature Implementation Status:\n`;
  features.forEach(feature => {
    const status = isFeatureFullyImplemented(feature);
    report += `- ${feature}: ${status.coverage}% (${status.implemented ? '✅' : '❌'})\n`;
  });
  
  report += `\n## Components by Status:\n`;
  ['migrated', 'in-progress', 'pending'].forEach(status => {
    const components = getComponentsByStatus(status as any);
    report += `\n### ${status.toUpperCase()}:\n`;
    components.forEach(comp => {
      report += `- ${comp.componentPath}${comp.notes ? ` - ${comp.notes}` : ''}\n`;
    });
  });
  
  return report;
}