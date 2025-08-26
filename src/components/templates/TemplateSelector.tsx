import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { FolderOpen, Plus } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useOrganizations } from '@/hooks/useOrganizations';

interface Template {
  id: string;
  name: string;
  description?: string;
  phases: any;
}

interface TemplateSelectorProps {
  onSelectTemplate: (template: Template) => void;
}

export function TemplateSelector({ onSelectTemplate }: TemplateSelectorProps) {
  const { selectedOrganization } = useOrganizations();
  const [systemTemplates, setSystemTemplates] = useState<Template[]>([]);
  const [companyTemplates, setCompanyTemplates] = useState<Template[]>([]);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (isOpen) {
      loadTemplates();
    }
  }, [isOpen, selectedOrganization]);

  const loadTemplates = async () => {
    try {
      // Load system templates
      const { data: sysTemplates } = await supabase
        .from('system_templates')
        .select('*')
        .order('name');
      
      setSystemTemplates(sysTemplates || []);

      // Load company templates for selected organization
      if (selectedOrganization && selectedOrganization !== 'all') {
        const { data: compTemplates } = await supabase
          .from('company_templates')
          .select('*')
          .eq('organization_id', selectedOrganization)
          .order('name');
        
        setCompanyTemplates(compTemplates || []);
      } else {
        setCompanyTemplates([]);
      }
    } catch (error) {
      console.error('Error loading templates:', error);
    }
  };

  const handleSelectTemplate = (template: Template) => {
    onSelectTemplate(template);
    setIsOpen(false);
  };

  const renderTemplateCard = (template: Template) => (
    <Card key={template.id} className="cursor-pointer hover:shadow-md transition-shadow">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-sm">
          <FolderOpen className="h-4 w-4" />
          {template.name}
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <p className="text-xs text-muted-foreground mb-2">
          {template.description}
        </p>
        <div className="flex justify-between items-center">
          <p className="text-xs text-muted-foreground">
            {Array.isArray(template.phases) ? template.phases.length : (template.phases ? Object.keys(template.phases).length : 0)} Phasen
          </p>
          <Button 
            size="sm" 
            onClick={() => handleSelectTemplate(template)}
          >
            Verwenden
          </Button>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="w-full">
          <FolderOpen className="h-4 w-4 mr-2" />
          Aus Vorlage erstellen
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Vorlage auswählen</DialogTitle>
        </DialogHeader>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* System Templates */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Systemvorlagen</h3>
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {systemTemplates.map(renderTemplateCard)}
              {systemTemplates.length === 0 && (
                <div className="text-center text-muted-foreground py-8">
                  Keine Systemvorlagen verfügbar
                </div>
              )}
            </div>
          </div>

          {/* Company Templates */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Firmenvorlagen</h3>
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {companyTemplates.map(renderTemplateCard)}
              {companyTemplates.length === 0 && (
                <div className="text-center text-muted-foreground py-8">
                  {selectedOrganization && selectedOrganization !== 'all' 
                    ? 'Keine Firmenvorlagen verfügbar'
                    : 'Bitte wählen Sie eine Organisation aus'
                  }
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-4">
          <Button variant="outline" onClick={() => setIsOpen(false)}>
            Abbrechen
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}