import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Header } from '@/components/layout/Header';
import { Sidebar } from '@/components/layout/Sidebar';
import { useAuth } from '@/hooks/useAuth';
import { useOrganizations } from '@/hooks/useOrganizations';
import { supabase } from '@/integrations/supabase/client';
import { Settings, Plus, Copy } from 'lucide-react';

export default function Templates() {
  const { user } = useAuth();
  const { selectedOrganization, isSystemAdmin } = useOrganizations();
  const [systemTemplates, setSystemTemplates] = useState<any[]>([]);
  const [companyTemplates, setCompanyTemplates] = useState<any[]>([]);

  useEffect(() => {
    if (user) {
      loadTemplates();
    }
  }, [user, selectedOrganization]);

  const loadTemplates = async () => {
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
    }
  };

  const copySystemTemplate = async (template: any) => {
    if (!selectedOrganization || selectedOrganization === 'all') return;

    const { error } = await supabase
      .from('company_templates')
      .insert({
        organization_id: selectedOrganization,
        name: template.name,
        description: template.description,
        phases: template.phases,
        created_by: user?.id
      });

    if (!error) {
      loadTemplates();
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 p-6">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center justify-between mb-6">
              <h1 className="text-3xl font-bold">Vorlagen</h1>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Neue Vorlage
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* System Templates */}
              <div>
                <h2 className="text-xl font-semibold mb-4">Systemvorlagen</h2>
                <div className="space-y-4">
                  {systemTemplates.map((template) => (
                    <Card key={template.id}>
                      <CardHeader>
                        <CardTitle className="flex items-center justify-between">
                          {template.name}
                          {isSystemAdmin && (
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => copySystemTemplate(template)}
                            >
                              <Copy className="h-4 w-4 mr-2" />
                              Kopieren
                            </Button>
                          )}
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm text-muted-foreground mb-2">
                          {template.description}
                        </p>
                        <p className="text-xs">
                          {Array.isArray(template.phases) ? template.phases.length : 0} Phasen
                        </p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>

              {/* Company Templates */}
              <div>
                <h2 className="text-xl font-semibold mb-4">Unsere Vorlagen</h2>
                <div className="space-y-4">
                  {companyTemplates.map((template) => (
                    <Card key={template.id}>
                      <CardHeader>
                        <CardTitle>{template.name}</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm text-muted-foreground mb-2">
                          {template.description}
                        </p>
                        <p className="text-xs">
                          {Array.isArray(template.phases) ? template.phases.length : 0} Phasen
                        </p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}