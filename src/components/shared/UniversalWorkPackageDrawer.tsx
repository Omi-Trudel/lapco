/**
 * Universal Work Package Drawer - Backward Compatible Wrapper
 * This wrapper provides 100% API compatibility with UnifiedWorkPackageDrawer
 * while using the enhanced ExternalWorkPackageDrawer internally
 */

import React from 'react';
import { ExternalWorkPackageDrawer } from '@/components/external/ExternalWorkPackageDrawer';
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
}

/**
 * Universal adapter that maps all existing UnifiedWorkPackageDrawer props 
 * to the enhanced ExternalWorkPackageDrawer
 */
export function UniversalWorkPackageDrawer(props: UniversalWorkPackageDrawerProps) {
  return (
    <ExternalWorkPackageDrawer
      open={props.open}
      onClose={props.onClose}
      workPackage={props.workPackage}
      mode={props.mode as any || 'template'}
      onUniversalSave={props.onSave}
      onSubmit={props.onSubmit}
      showOwnerField={props.showOwnerField}
      showDeadlineField={props.showDeadlineField}
      showStatusField={props.showStatusField}
      canEdit={props.canEdit}
      isExternal={props.isExternal}
      submissionStatus={props.submissionStatus}
      phaseData={props.phaseData}
      saveButtonText={props.saveButtonText}
      title={props.title}
    />
  );
}

export default UniversalWorkPackageDrawer;