/**
 * Migration wrapper to ensure all Kanban boards use the enhanced ExternalWorkPackageDrawer
 */

import React from 'react';
import { StandardWorkPackage } from '@/types/workpackage';
import { UniversalWorkPackageDrawer } from "@/components/shared/UniversalWorkPackageDrawer";

interface KanbanBoardMigrationWrapperProps {
  children: React.ReactNode;
  selectedWorkPackage: StandardWorkPackage | null;
  isDrawerOpen: boolean;
  onCloseDrawer: () => void;
  onSaveWorkPackage: (workPackage: StandardWorkPackage) => void;
  mode: 'template' | 'external' | 'mandate' | 'ma-template' | 'view-only';
  
  // Optional external mode props
  isExternal?: boolean;
  submissionStatus?: 'draft' | 'final';
  externalSubmissions?: Record<string, any>;
  
  // Optional phase data
  phaseData?: {
    name?: string;
    assumptions?: string;
    in_scope?: string[];
    out_scope?: string[];
  };
}

/**
 * Wrapper component that provides consistent ExternalWorkPackageDrawer integration
 * for all Kanban board implementations across the application
 */
export function KanbanBoardMigrationWrapper({
  children,
  selectedWorkPackage,
  isDrawerOpen,
  onCloseDrawer,
  onSaveWorkPackage,
  mode,
  isExternal = false,
  submissionStatus,
  externalSubmissions,
  phaseData
}: KanbanBoardMigrationWrapperProps) {
  return (
    <>
      {children}
      
      {/* Universal Work Package Drawer - consistent across all board types */}
      <UniversalWorkPackageDrawer
        open={isDrawerOpen}
        onClose={onCloseDrawer}
        workPackage={selectedWorkPackage}
        onSave={onSaveWorkPackage}
        mode={mode}
        isExternal={isExternal}
        submissionStatus={submissionStatus}
        phaseData={phaseData}
        showOwnerField={mode === 'mandate' || mode === 'ma-template'}
        showDeadlineField={mode === 'mandate' || mode === 'ma-template'}
        showStatusField={mode !== 'view-only'}
      />
    </>
  );
}

export default KanbanBoardMigrationWrapper;