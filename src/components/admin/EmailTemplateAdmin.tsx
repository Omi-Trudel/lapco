import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Plus, Trash2, Edit, Mail, Info } from 'lucide-react';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Alert, AlertDescription } from '@/components/ui/alert';

interface EmailTemplate {
  id: string;
  name: string;
  subject: string;
  body: string;
  placeholders: any;
  is_default: boolean;
  created_at: string;
}

const AVAILABLE_PLACEHOLDERS = [
  { key: '{company_name}', description: 'Name der Kanzlei/Firma' },
  { key: '{contact_name}', description: 'Name des Ansprechpartners' },
  { key: '{contact_email}', description: 'E-Mail des Ansprechpartners' },
  { key: '{rfp_title}', description: 'Titel des RFP' },
  { key: '{rfp_description}', description: 'Beschreibung des RFP' },
  { key: '{deadline}', description: 'Abgabefrist' },
  { key: '{project_value}', description: 'Projektwert' },
  { key: '{matter_type}', description: 'Art des Mandats' },
  { key: '{sender_name}', description: 'Name des Absenders' },
  { key: '{sender_company}', description: 'Firma des Absenders' },
];

export function EmailTemplateAdmin() {
  const [templates, setTemplates] = useState<EmailTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingTemplate, setEditingTemplate] = useState<EmailTemplate | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    subject: '',
    body: '',
    is_default: false
  });

  useEffect(() => {
    loadTemplates();
  }, []);

  const loadTemplates = async () => {
    try {
      const { data, error } = await supabase
        .from('rfp_email_templates')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setTemplates(data || []);
    } catch (error) {
      console.error('Error loading email templates:', error);
      toast.error('Fehler beim Laden der E-Mail-Vorlagen');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      // Extract placeholders from the template body
      const placeholderRegex = /\{[^}]+\}/g;
      const extractedPlaceholders = formData.body.match(placeholderRegex) || [];

      if (editingTemplate) {
        const { error } = await supabase
          .from('rfp_email_templates')
          .update({
            name: formData.name,
            subject: formData.subject,
            body: formData.body,
            placeholders: extractedPlaceholders,
            is_default: formData.is_default
          })
          .eq('id', editingTemplate.id);

        if (error) throw error;
        toast.success('E-Mail-Vorlage aktualisiert');
      } else {
        const { error } = await supabase
          .from('rfp_email_templates')
          .insert({
            name: formData.name,
            subject: formData.subject,
            body: formData.body,
            placeholders: extractedPlaceholders,
            is_default: formData.is_default,
            created_by: (await supabase.auth.getUser()).data.user?.id
          });

        if (error) throw error;
        toast.success('E-Mail-Vorlage erstellt');
      }

      resetForm();
      loadTemplates();
    } catch (error) {
      console.error('Error saving email template:', error);
      toast.error('Fehler beim Speichern der E-Mail-Vorlage');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const { error } = await supabase
        .from('rfp_email_templates')
        .delete()
        .eq('id', id);

      if (error) throw error;
      toast.success('E-Mail-Vorlage gelöscht');
      loadTemplates();
    } catch (error) {
      console.error('Error deleting email template:', error);
      toast.error('Fehler beim Löschen der E-Mail-Vorlage');
    }
  };

  const handleEdit = (template: EmailTemplate) => {
    setEditingTemplate(template);
    setFormData({
      name: template.name,
      subject: template.subject,
      body: template.body,
      is_default: template.is_default
    });
    setIsDialogOpen(true);
  };

  const resetForm = () => {
    setFormData({
      name: '',
      subject: '',
      body: '',
      is_default: false
    });
    setEditingTemplate(null);
    setIsDialogOpen(false);
  };

  const insertPlaceholder = (placeholder: string) => {
    setFormData(prev => ({
      ...prev,
      body: prev.body + placeholder
    }));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-lg font-semibold">E-Mail-Vorlagen für RFPs</h3>
          <p className="text-sm text-muted-foreground">
            Verwalten Sie E-Mail-Vorlagen für den Versand von RFPs an Anbieter
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => resetForm()}>
              <Plus className="h-4 w-4 mr-2" />
              Neue Vorlage
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingTemplate ? 'E-Mail-Vorlage bearbeiten' : 'Neue E-Mail-Vorlage'}
              </DialogTitle>
              <DialogDescription>
                Erstellen Sie eine E-Mail-Vorlage für den Versand von RFPs. Verwenden Sie Platzhalter, um dynamische Inhalte einzufügen.
              </DialogDescription>
            </DialogHeader>
            
            <div className="grid gap-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="template-name">Vorlagenname *</Label>
                  <Input
                    id="template-name"
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="Standard RFP Einladung"
                  />
                </div>
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="is-default"
                      checked={formData.is_default}
                      onChange={(e) => setFormData(prev => ({ ...prev, is_default: e.target.checked }))}
                    />
                    <Label htmlFor="is-default">Als Standard-Vorlage verwenden</Label>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="subject">Betreff *</Label>
                <Input
                  id="subject"
                  value={formData.subject}
                  onChange={(e) => setFormData(prev => ({ ...prev, subject: e.target.value }))}
                  placeholder="Einladung zur Teilnahme an RFP: {rfp_title}"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="body">E-Mail-Text *</Label>
                <Textarea
                  id="body"
                  value={formData.body}
                  onChange={(e) => setFormData(prev => ({ ...prev, body: e.target.value }))}
                  placeholder="Sehr geehrte Damen und Herren,..."
                  className="min-h-[200px]"
                />
              </div>

              <Alert>
                <Info className="h-4 w-4" />
                <AlertDescription>
                  Verfügbare Platzhalter (klicken zum Einfügen):
                  <div className="flex flex-wrap gap-2 mt-2">
                    {AVAILABLE_PLACEHOLDERS.map((placeholder) => (
                      <Badge
                        key={placeholder.key}
                        variant="outline"
                        className="cursor-pointer hover:bg-muted"
                        onClick={() => insertPlaceholder(placeholder.key)}
                        title={placeholder.description}
                      >
                        {placeholder.key}
                      </Badge>
                    ))}
                  </div>
                </AlertDescription>
              </Alert>

              <div className="flex justify-end space-x-2">
                <Button variant="outline" onClick={resetForm}>
                  Abbrechen
                </Button>
                <Button 
                  onClick={handleSave} 
                  disabled={!formData.name || !formData.subject || !formData.body}
                >
                  {editingTemplate ? 'Aktualisieren' : 'Erstellen'}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4">
        {templates.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-8">
              <Mail className="h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-muted-foreground text-center">
                Noch keine E-Mail-Vorlagen vorhanden.
                <br />
                Erstellen Sie die erste Vorlage für RFP-E-Mails.
              </p>
            </CardContent>
          </Card>
        ) : (
          templates.map((template) => (
            <Card key={template.id}>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <Mail className="h-5 w-5" />
                      {template.name}
                      {template.is_default && (
                        <Badge variant="default">Standard</Badge>
                      )}
                    </CardTitle>
                    <CardDescription>
                      Betreff: {template.subject}
                    </CardDescription>
                  </div>
                  <div className="flex space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleEdit(template)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDelete(template.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="text-sm">
                    <strong>Platzhalter verwendet:</strong>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {template.placeholders.map((placeholder, index) => (
                        <Badge key={index} variant="secondary" className="text-xs">
                          {placeholder}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    <strong>Vorschau:</strong>
                    <div className="mt-1 p-2 bg-muted rounded text-xs max-h-20 overflow-hidden">
                      {template.body.slice(0, 200)}
                      {template.body.length > 200 && '...'}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}