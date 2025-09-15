/**
 * Template Workflow Board - Adapter component for MigratedTemplateWorkflowBoard
 * Provides backward compatibility while enabling individual work package storage
 */

import { MigratedTemplateWorkflowBoard } from './MigratedTemplateWorkflowBoard';
import { TemplateData } from '@/types/workpackage';

interface TemplateWorkflowBoardProps {
  templateId: string;
  templateData: TemplateData;
  mandateId?: string;
  onSave: (data: TemplateData) => Promise<void>;
  readOnly?: boolean;
}

export function TemplateWorkflowBoard({
  templateId,
  templateData,
  mandateId,
  onSave,
  readOnly = false
}: TemplateWorkflowBoardProps) {
  
  const handleSave = (data: TemplateData) => {
    // Convert async to sync for compatibility
    onSave(data).catch(error => {
      console.error('Error saving template:', error);
    });
  };

  return (
    <MigratedTemplateWorkflowBoard
      templateId={templateId}
      templateData={templateData}
      mandateId={mandateId}
      onSave={handleSave}
      readOnly={readOnly}
      externalMode={false}
    />
  );
}