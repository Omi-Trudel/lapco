import React, { useState, useEffect } from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Target, Calendar } from 'lucide-react';

interface RFPOption {
  id: string;
  mandate_title: string;
  matter_type: string;
  created_at: string;
  status: string;
  total_invitations: number;
  submitted_count: number;
}

interface RFPSelectorProps {
  selectedRFPId: string | null;
  onRFPSelect: (rfpId: string | null) => void;
}

export const RFPSelector: React.FC<RFPSelectorProps> = ({
  selectedRFPId,
  onRFPSelect
}) => {
  const { toast } = useToast();
  const [rfpOptions, setRfpOptions] = useState<RFPOption[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadRFPOptions();
  }, []);

  const loadRFPOptions = async () => {
    setLoading(true);
    try {
      const { data: rfps, error } = await supabase
        .from('rfps')
        .select(`
          id,
          created_at,
          status,
          mandates!rfps_mandate_id_fkey!inner (
            title,
            matter_type
          ),
          rfp_invitations (
            id,
            status
          )
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;

      const formattedOptions: RFPOption[] = (rfps || []).map(rfp => ({
        id: rfp.id,
        mandate_title: rfp.mandates.title,
        matter_type: rfp.mandates.matter_type || 'Unbekannt',
        created_at: rfp.created_at,
        status: rfp.status,
        total_invitations: rfp.rfp_invitations?.length || 0,
        submitted_count: rfp.rfp_invitations?.filter(inv => inv.status === 'submitted').length || 0
      }));

      setRfpOptions(formattedOptions);
    } catch (error: any) {
      console.error('Error loading RFP options:', error);
      toast({
        title: 'Fehler beim Laden',
        description: 'RFP-Optionen konnten nicht geladen werden.',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('de-DE', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'sent':
        return <Badge variant="default">Gesendet</Badge>;
      case 'open':
        return <Badge variant="outline">Offen</Badge>;
      case 'closed':
        return <Badge variant="secondary">Geschlossen</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center gap-2">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span className="text-muted-foreground">Lade RFP-Optionen...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent className="p-6">
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Target className="h-5 w-5 text-primary" />
            <h3 className="text-lg font-semibold">RFP auswählen</h3>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="flex-1">
              <Select value={selectedRFPId || ""} onValueChange={(value) => onRFPSelect(value || null)}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Wählen Sie ein RFP zum Vergleichen aus..." />
                </SelectTrigger>
                <SelectContent>
                  {rfpOptions.map((rfp) => (
                    <SelectItem key={rfp.id} value={rfp.id}>
                      <div className="flex items-center justify-between w-full">
                        <div className="flex flex-col items-start">
                          <div className="font-medium">{rfp.mandate_title}</div>
                          <div className="text-xs text-muted-foreground flex items-center gap-2">
                            <span>{rfp.matter_type}</span>
                            <span>•</span>
                            <Calendar className="h-3 w-3" />
                            <span>{formatDate(rfp.created_at)}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 ml-4">
                          {getStatusBadge(rfp.status)}
                          <Badge variant="outline" className="text-xs">
                            {rfp.submitted_count}/{rfp.total_invitations}
                          </Badge>
                        </div>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            {selectedRFPId && (
              <Button
                variant="outline"
                onClick={() => onRFPSelect(null)}
              >
                Auswahl zurücksetzen
              </Button>
            )}
          </div>

          {!selectedRFPId && (
            <div className="text-center py-8">
              <div className="text-muted-foreground">
                Bitte wählen Sie ein RFP aus, um die Vergleichsdaten anzuzeigen.
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};