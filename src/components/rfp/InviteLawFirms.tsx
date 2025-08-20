import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Checkbox } from "@/components/ui/checkbox";
import { Search, Building2, Mail, Users, Star, MapPin, Award } from "lucide-react";

interface InviteLawFirmsProps {
  data: any;
  onNext: (data: any) => void;
  onPrev: () => void;
  isFirstStep: boolean;
  isLastStep: boolean;
}

export function InviteLawFirms({ data, onNext, onPrev }: InviteLawFirmsProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedFirms, setSelectedFirms] = useState<string[]>([]);
  const [manualEmails, setManualEmails] = useState([""]);
  
  // Mock data for law firms
  const ownDatabase = [
    {
      id: "1",
      name: "Hengeler Mueller",
      specialties: ["M&A", "Corporate", "Banking"],
      location: "Deutschland",
      rating: 4.8,
      lastUsed: "März 2024",
      experience: "25+ Jahre",
      diversity: "Sehr gut"
    },
    {
      id: "2", 
      name: "Freshfields Bruckhaus Deringer",
      specialties: ["Litigation", "Regulatory", "EU Law"],
      location: "Deutschland/UK",
      rating: 4.9,
      lastUsed: "Januar 2024",
      experience: "30+ Jahre",
      diversity: "Exzellent"
    },
    {
      id: "3",
      name: "Gleiss Lutz",
      specialties: ["IP/IT", "Employment", "Real Estate"],
      location: "Deutschland",
      rating: 4.7,
      lastUsed: "Dezember 2023",
      experience: "20+ Jahre", 
      diversity: "Gut"
    }
  ];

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

  const filteredFirms = ownDatabase.filter(firm =>
    firm.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    firm.specialties.some(spec => spec.toLowerCase().includes(searchTerm.toLowerCase()))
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
                            <div className="flex items-center gap-1">
                              <Star className="h-4 w-4 text-warning fill-current" />
                              <span className="text-sm font-medium">{firm.rating}</span>
                            </div>
                          </div>
                          
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                            <div>
                              <span className="font-medium text-legal-gray block">Fachgebiete:</span>
                              <div className="flex flex-wrap gap-1 mt-1">
                                {firm.specialties.map(spec => (
                                  <Badge key={spec} variant="outline" className="text-xs">
                                    {spec}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                            
                            <div>
                              <span className="font-medium text-legal-gray block">Details:</span>
                              <div className="space-y-1 mt-1">
                                <div className="flex items-center gap-1 text-muted-foreground">
                                  <MapPin className="h-3 w-3" />
                                  <span>{firm.location}</span>
                                </div>
                                <div className="flex items-center gap-1 text-muted-foreground">
                                  <Award className="h-3 w-3" />
                                  <span>{firm.experience}</span>
                                </div>
                              </div>
                            </div>
                            
                            <div>
                              <span className="font-medium text-legal-gray block">Performance:</span>
                              <div className="space-y-1 mt-1">
                                <span className="text-muted-foreground">Letztes Mandat: {firm.lastUsed}</span>
                                <div className="flex items-center gap-1">
                                  <span className="text-muted-foreground">Diversität:</span>
                                  <Badge 
                                    className={`text-xs ${
                                      firm.diversity === "Exzellent" ? "bg-accent text-accent-foreground" :
                                      firm.diversity === "Sehr gut" ? "bg-primary text-primary-foreground" :
                                      "bg-warning text-warning-foreground"
                                    }`}
                                  >
                                    {firm.diversity}
                                  </Badge>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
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

      {/* Selected Summary */}
      {selectedFirms.length > 0 && (
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle className="text-legal-gray">Ausgewählte Kanzleien</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 mb-2">
              <Badge className="bg-primary text-primary-foreground">
                {selectedFirms.length} ausgewählt
              </Badge>
            </div>
            <div className="flex flex-wrap gap-2">
              {selectedFirms.map(firmId => {
                const firm = ownDatabase.find(f => f.id === firmId);
                return firm ? (
                  <Badge key={firmId} variant="outline">
                    {firm.name}
                  </Badge>
                ) : null;
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Navigation */}
      <div className="flex justify-between">
        <Button variant="outline" onClick={onPrev}>
          Zurück
        </Button>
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