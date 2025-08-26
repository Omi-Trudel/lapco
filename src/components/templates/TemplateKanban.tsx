import React from 'react';
import { TemplateKanbanBoard } from './TemplateKanbanBoard';

interface Template {
  id: string;
  name: string;
  description?: string;
  phases: any[];
  type: 'system' | 'company';
}

interface TemplateKanbanProps {
  systemTemplates: Template[];
  companyTemplates: Template[];
  selectedOrganization: string | null;
  isSystemAdmin: boolean;
  userId: string;
  onRefresh: () => void;
}

export function TemplateKanban({
  systemTemplates,
  companyTemplates,
  selectedOrganization,
  isSystemAdmin,
  userId,
  onRefresh
}: TemplateKanbanProps) {
  return (
    <div>
      <TemplateKanbanBoard 
        onTemplateSelect={(template) => {
          console.log('Template selected:', template);
          // Handle template selection here
        }} 
      />
    </div>
  );
}
