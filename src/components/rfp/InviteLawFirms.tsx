import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Checkbox } from "@/components/ui/checkbox";
import { Search, Building2, Mail, Users, Star, MapPin, Award } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface InviteLawFirmsProps {
  data: any;
  onNext: (data: any) => void;
  onPrev: () => void;
  onSave?: (data: any) => void;
  isFirstStep: boolean;
  isLastStep: boolean;
}

interface Anbieter {
  id: string;
  name: string;
  logo_url?: string;
  description?: string;
  category?: string;
  size_desc?: string;
  specialties?: string[];
  afa_rate?: number;
  mandate_count?: number;
  ansprechpartner?: string;
  invitation_emails?: string[];
}

export function InviteLawFirms({ data, onNext, onPrev, onSave }: InviteLawFirmsProps) {
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedFirms, setSelectedFirms] = useState<string[]>([]);
  const [manualEmails, setManualEmails] = useState([""]);
  const [anbieter, setAnbieter] = useState<Anbieter[]>([]);
  const [loading, setLoading] = useState(true);

  // Load existing data when component mounts or data changes
  useEffect(() => {
    if (data) {
      // Load RFP data
      
      if (data.selectedFirms) {
        setSelectedFirms(data.selectedFirms);
      }
      if (data.manualEmails) {
        setManualEmails(data.manualEmails);
      }
      if (data.searchTerm) {
        setSearchTerm(data.searchTerm);
      }
    }
  }, [data]);

  useEffect(() => {
    loadAnbieter();
  }, []);

  const loadAnbieter = async () => {
    try {
      const { data: anbieterData, error } = await supabase
        .from('anbieter')
        .select('*')
        .order('name');

      if (error) throw error;

      const formattedData = anbieterData?.map(item => ({
        id: item.id,
        name: item.name,
        logo_url: item.logo_url,
        description: item.description,
        category: item.category,
        size_desc: item.size_desc,
        specialties: Array.isArray(item.specialties) ? item.specialties as string[] : [],
        afa_rate: item.afa_rate,
        mandate_count: item.mandate_count,
        ansprechpartner: item.ansprechpartner,
        invitation_emails: Array.isArray(item.invitation_emails) ? item.invitation_emails as string[] : [],
      })) || [];

      setAnbieter(formattedData);
    } catch (error) {
      console.error('Error loading anbieter:', error);
    } finally {
      setLoading(false);
    }
  };

  const panelLists = [
    {
      id: "ip-panel",
      name: "IP/IT Panel 2024",
      description: "Spezialisierte Kanzleien für Intellectual Property",
      firms: ["Taylor Wessing", "Bird & Bird", "Bardehle Pagenberg"],
      count: 12
    },
    {
      id: "employment-panel",
      name: "Employment Law Panel",
      description: "Arbeitsrecht-spezialisierte Sozietäten",
      firms: ["Kliemt.HR Lawyers", "Luther", "CMS"],
      count: 8
    },
    {
      id: "namwolf-panel",
      name: "NAMWOLF Diversity Panel",
      description: "Diverse Kanzleien nach NAMWOLF-Kriterien",
      firms: ["Minority-owned firms", "Women-owned practices"],
      count: 15
    }
  ];

  const filteredFirms = anbieter.filter(firm =>
    firm.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (firm.specialties && firm.specialties.some(spec => spec.toLowerCase().includes(searchTerm.toLowerCase())))
  );

  const toggleFirmSelection = (firmId: string) => {
    setSelectedFirms(prev => 
      prev.includes(firmId) 
        ? prev.filter(id => id !== firmId)
        : [...prev, firmId]
    );
  };

  const addManualEmail = () => {
    setManualEmails(prev => [...prev, ""]);
  };

  const updateManualEmail = (index: number, value: string) => {
    setManualEmails(prev => prev.map((email, i) => i === index ? value : email));
  };

  const removeManualEmail = (index: number) => {
    setManualEmails(prev => prev.filter((_, i) => i !== index));
  };

  const handleNext = () => {
    const invitationData = {
      selectedFirms,
      manualEmails: manualEmails.filter(email => email.trim() !== ""),
      selectedPanels: [] // Could be extended to track panel selections
    };
    onNext(invitationData);
  };

  return (
    <div className="space-y-6">
      <Tabs defaultValue="database" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="database">Eigene Datenbank</TabsTrigger>
          <TabsTrigger value="panels">Panel-Listen</TabsTrigger>
          <TabsTrigger value="manual">Manuelle Eingabe</TabsTrigger>
        </TabsList>

        {/* Own Database */}
        <TabsContent value="database" className="space-y-4">
          <Card className="shadow-card">
            <CardHeader>
              <CardTitle className="text-legal-gray flex items-center gap-2">
                <Building2 className="h-5 w-5" />
                Kanzlei-Datenbank
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-4">
                <div className="flex-1 relative">
                  <Search className="h-4 w-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder="Nach Kanzlei oder Fachgebiet suchen..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <Button variant="outline">
                  Filter
                </Button>
              </div>

              {loading ? (
                <div className="flex justify-center py-8">
                  <div className="text-muted-foreground">Lade Kanzleien...</div>
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredFirms.map(firm => (
                    <Card 
                      key={firm.id}
                      className={`cursor-pointer transition-all hover:shadow-elevated border-2 ${
                        selectedFirms.includes(firm.id)
                          ? "border-primary shadow-professional"
                          : "border-border hover:border-primary/50"
                      }`}
                    >
                      <CardContent className="p-4">
                        <div className="flex items-start gap-4">
                          <Checkbox
                            checked={selectedFirms.includes(firm.id)}
                            onCheckedChange={() => toggleFirmSelection(firm.id)}
                          />
                          
                          <div className="flex-1">
                            <div className="flex items-center justify-between mb-2">
                              <h3 className="font-semibold text-legal-gray">{firm.name}</h3>
                            </div>
                            
                            {firm.description && (
                              <p className="text-sm text-muted-foreground mb-3">{firm.description}</p>
                            )}
                            
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                              <div>
                                <span className="font-medium text-legal-gray block">Fachgebiete:</span>
                                <div className="flex flex-wrap gap-1 mt-1">
                                  {firm.specialties && firm.specialties.length > 0 ? (
                                    firm.specialties.map(spec => (
                                      <Badge key={spec} variant="outline" className="text-xs">
                                        {spec}
                                      </Badge>
                                    ))
                                  ) : (
                                    <span className="text-muted-foreground text-xs">Keine Fachgebiete angegeben</span>
                                  )}
                                </div>
                              </div>
                              
                              <div>
                                <span className="font-medium text-legal-gray block">Details:</span>
                                <div className="space-y-1 mt-1">
                                  {firm.category && (
                                    <div className="flex items-center gap-1 text-muted-foreground">
                                      <Building2 className="h-3 w-3" />
                                      <span>{firm.category}</span>
                                    </div>
                                  )}
                                  {firm.size_desc && (
                                    <div className="flex items-center gap-1 text-muted-foreground">
                                      <Award className="h-3 w-3" />
                                      <span>{firm.size_desc}</span>
                                    </div>
                                  )}
                                </div>
                              </div>
                              
                              <div>
                                <span className="font-medium text-legal-gray block">Performance:</span>
                                <div className="space-y-1 mt-1">
                                  {firm.mandate_count !== null && (
                                    <span className="text-muted-foreground">Mandate: {firm.mandate_count}</span>
                                  )}
                                  {firm.ansprechpartner && (
                                    <div className="text-muted-foreground text-xs">
                                      Kontakt: {firm.ansprechpartner}
                                    </div>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                  {filteredFirms.length === 0 && !loading && (
                    <div className="text-center py-8 text-muted-foreground">
                      Keine Kanzleien gefunden
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Panel Lists */}
        <TabsContent value="panels" className="space-y-4">
          <Card className="shadow-card">
            <CardHeader>
              <CardTitle className="text-legal-gray flex items-center gap-2">
                <Users className="h-5 w-5" />
                Panel-Listen
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {panelLists.map(panel => (
                <Card key={panel.id} className="border hover:shadow-elevated transition-all">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="font-semibold text-legal-gray">{panel.name}</h3>
                          <Badge variant="outline">{panel.count} Kanzleien</Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mb-3">{panel.description}</p>
                        <div className="flex flex-wrap gap-1">
                          {panel.firms.map(firm => (
                            <Badge key={firm} variant="outline" className="text-xs">
                              {firm}
                            </Badge>
                          ))}
                        </div>
                      </div>
                      <Button variant="outline" size="sm">
                        Auswählen
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Manual Entry */}
        <TabsContent value="manual" className="space-y-4">
          <Card className="shadow-card">
            <CardHeader>
              <CardTitle className="text-legal-gray flex items-center gap-2">
                <Mail className="h-5 w-5" />
                Manuelle E-Mail-Eingabe
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Geben Sie E-Mail-Adressen von Kanzleien ein, die nicht in Ihrer Datenbank sind.
              </p>
              
              {manualEmails.map((email, index) => (
                <div key={index} className="flex gap-2">
                  <Input
                    type="email"
                    placeholder="beispiel@kanzlei.de"
                    value={email}
                    onChange={(e) => updateManualEmail(index, e.target.value)}
                    className="flex-1"
                  />
                  {manualEmails.length > 1 && (
                    <Button
                      variant="outline"
                      onClick={() => removeManualEmail(index)}
                    >
                      Entfernen
                    </Button>
                  )}
                </div>
              ))}
              
              <Button variant="outline" onClick={addManualEmail} className="w-full">
                + E-Mail hinzufügen
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Selected Summary with Invitation Emails */}
      {selectedFirms.length > 0 && (
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle className="text-legal-gray flex items-center gap-2">
              <Mail className="h-5 w-5" />
              Ausgewählte Kanzleien & Empfänger
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 mb-4">
              <Badge className="bg-primary text-primary-foreground">
                {selectedFirms.length} ausgewählt
              </Badge>
            </div>
            <div className="space-y-3">
              {selectedFirms.map(firmId => {
                const firm = anbieter.find(f => f.id === firmId);
                if (!firm) return null;
                const emails = firm.invitation_emails && firm.invitation_emails.length > 0
                  ? firm.invitation_emails
                  : (() => {
                      try {
                        const parsed = JSON.parse(firm.ansprechpartner || '{}');
                        return parsed.email ? [parsed.email] : [];
                      } catch { return []; }
                    })();
                return (
                  <div key={firmId} className="flex items-start gap-3 p-3 rounded-md border border-border">
                    <div className="flex-1">
                      <p className="font-medium text-foreground">{firm.name}</p>
                      {emails.length > 0 ? (
                        <div className="flex flex-wrap gap-1 mt-1">
                          {emails.map(email => (
                            <Badge key={email} variant="outline" className="text-xs gap-1">
                              <Mail className="h-3 w-3" />
                              {email}
                            </Badge>
                          ))}
                        </div>
                      ) : (
                        <p className="text-xs text-destructive mt-1">
                          Keine E-Mail-Adresse hinterlegt
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Navigation */}
      <div className="flex justify-between items-center">
        <Button variant="outline" onClick={onPrev}>
          Zurück
        </Button>
        {onSave && (
          <Button variant="outline" onClick={() => {
            const invitationData = {
              selectedFirms,
              manualEmails: manualEmails.filter(email => email.trim() !== ""),
              selectedPanels: []
            };
            onSave?.(invitationData);
          }}>
            Save as Draft
          </Button>
        )}
        <Button 
          variant="professional" 
          onClick={handleNext}
          disabled={selectedFirms.length === 0 && manualEmails.every(email => email.trim() === "")}
        >
          Weiter
        </Button>
      </div>
    </div>
  );
}