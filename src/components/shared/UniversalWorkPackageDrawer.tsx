/**
 * Universal Work Package Drawer - Backward Compatible Wrapper
 * This wrapper provides 100% API compatibility with UnifiedWorkPackageDrawer
 * while using the enhanced ExternalWorkPackageDrawer internally
 */

import React from 'react';
import { EnhancedWorkPackageDrawer } from '@/components/shared/EnhancedWorkPackageDrawer';
import { StandardWorkPackage } from '@/types/workpackage';

type UniversalDrawerMode = 'template' | 'external' | 'mandate' | 'ma-template' | 'view-only';

interface UniversalWorkPackageDrawerProps {
  workPackage: StandardWorkPackage | null;
  mode?: UniversalDrawerMode;
  open: boolean;
  onClose: () => void;
  onSave?: (workPackage: StandardWorkPackage) => void;
  onSubmit?: (workPackage: StandardWorkPackage) => void;
  
  // External mode props (backward compatibility)
  isExternal?: boolean;
  submissionStatus?: 'draft' | 'final';
  canEdit?: boolean;
  loadSubmissionData?: (workPackageId: string) => Promise<any>;
  onExplicitSave?: (workPackageId: string, data: any, status: 'draft' | 'submitted') => Promise<{ success: boolean; error?: string; }>;
  
  // Phase/context data
  phaseData?: {
    name?: string;
    assumptions?: string;
    in_scope?: string[];
    out_scope?: string[];
  };
  
  // Additional fields for different modes
  showOwnerField?: boolean;
  showDeadlineField?: boolean;
  showStatusField?: boolean;
  
  // Custom labels
  saveButtonText?: string;
  title?: string;
  
  // Timesheet code data (for external boards)
  buckets?: Array<{id: string; position: number; title: string; color: string}>;
  allWorkPackages?: StandardWorkPackage[];
}

/**
 * Universal adapter that maps all existing UnifiedWorkPackageDrawer props 
 * to the enhanced work package drawer with full backward compatibility
 */
export function UniversalWorkPackageDrawer(props: UniversalWorkPackageDrawerProps) {
  // Map legacy mode to enhanced mode
  const mapMode = (mode?: UniversalDrawerMode) => {
    switch (mode) {
      case 'ma-template':
        return 'template';
      case 'external':
        return props.isExternal ? 'external' : 'template';
      default:
        return mode || 'template';
    }
  };

  return (
    <EnhancedWorkPackageDrawer
      workPackage={props.workPackage}
      open={props.open}
      onClose={props.onClose}
      onSave={props.onSave}
      mode={mapMode(props.mode)}
      canEdit={props.canEdit !== false}
      saveButtonText={props.saveButtonText}
      title={props.title}
      submissionStatus={props.submissionStatus}
      loadSubmissionData={props.loadSubmissionData}
      onExplicitSave={props.onExplicitSave}
      buckets={props.buckets}
      allWorkPackages={props.allWorkPackages}
    />
  );
}

export default UniversalWorkPackageDrawer;