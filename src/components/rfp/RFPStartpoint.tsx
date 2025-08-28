import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FileText, Building2, Calendar, Gavel, Users, FileCheck, PlusCircle, User } from "lucide-react";

const templates = [
  {
    id: "litigation",
    title: "Litigation",
    description: "Für Streitverfahren und gerichtliche Auseinandersetzungen",
    icon: Gavel,
    badge: "Häufig verwendet",
    badgeColor: "bg-accent text-accent-foreground",
    sections: ["Case Summary", "Court Procedures", "Expert Witnesses", "Timeline"],
    pricing: "Phasenbasiert mit Success Fee",
  },
  {
    id: "ma",
    title: "M&A Transaktion",
    description: "Für Fusionen, Übernahmen und Unternehmenskäufe",
    icon: Building2,
    badge: "Komplex",
    badgeColor: "bg-warning text-warning-foreground",
    sections: ["Deal Structure", "Due Diligence", "Regulatory", "Post-Closing"],
    pricing: "Transaktionswert-basiert",
  },
  {
    id: "panel",
    title: "Panel Review",
    description: "Für die Auswahl bevorzugter Kanzlei-Partner",
    icon: Users,
    badge: "Strategisch",
    badgeColor: "bg-primary text-primary-foreground",
    sections: ["Firm Overview", "Practice Areas", "Diversity Metrics", "Rate Cards"],
    pricing: "Jahres-Pauschale",
  },
  {
    id: "secondment",
    title: "Secondment",
    description: "Für temporäre Anwaltsentsendu  ngen",
    icon: Calendar,
    badge: "Flexibel",
    badgeColor: "bg-accent text-accent-foreground",
    sections: ["Role Description", "Duration", "Integration", "Handover"],
    pricing: "Tages- oder Monatssatz",
  },
];

interface RFPStartpointProps {
  data: any;
  onNext: (data: any) => void;
  onPrev: () => void;
  isFirstStep: boolean;
  isLastStep: boolean;
}

export function RFPStartpoint({ onNext }: RFPStartpointProps) {
  const [selectedOption, setSelectedOption] = useState<string>("");
  const [selectedTemplate, setSelectedTemplate] = useState<string>("");

  const handleNext = () => {
    if (selectedOption === "template" && selectedTemplate) {
      if (selectedTemplate === "ma") {
        window.location.href = "/ma-template";
        return;
      }
      onNext({ startOption: selectedOption, template: selectedTemplate });
    } else if (selectedOption === "scratch") {
      onNext({ startOption: selectedOption });
    }
  };

  return (
    <div className="space-y-6">
      {/* Option Selection */}
      <Card className="shadow-card">
        <CardHeader>
          <CardTitle className="text-legal-gray">Wie möchten Sie beginnen?</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Button
              variant={selectedOption === "scratch" ? "professional" : "outline"}
              className="h-24 flex flex-col gap-2 text-left"
              onClick={() => setSelectedOption("scratch")}
            >
              <PlusCircle className="h-6 w-6" />
              <div>
                <div className="font-semibold">Start from Scratch</div>
                <div className="text-xs opacity-75">Beginnen Sie ohne Vorlage</div>
              </div>
            </Button>
            
            <Button
              variant={selectedOption === "template" ? "professional" : "outline"}
              className="h-24 flex flex-col gap-2 text-left"
              onClick={() => setSelectedOption("template")}
            >
              <FileText className="h-6 w-6" />
              <div>
                <div className="font-semibold">Use Template</div>
                <div className="text-xs opacity-75">Wählen Sie eine Vorlage</div>
              </div>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Kanban Template Management - appears after Use Template is selected */}
      {selectedOption === "template" && (
        <div className="space-y-6">
          <div>
            <h2 className="text-2xl font-bold">Vorlagen-Verwaltung</h2>
            <p className="text-muted-foreground">
              Kanban-Board zur Verwaltung von System-, Unternehmens- und persönlichen Vorlagen
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="shadow-card">
              <CardHeader>
                <div className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  <CardTitle className="text-lg">Systemvorlagen</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">System-definierte Vorlagen</p>
              </CardContent>
            </Card>
            
            <Card className="shadow-card">
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Building2 className="h-5 w-5" />
                  <CardTitle className="text-lg">Unternehmensvorlagen</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">Unternehmens-spezifische Vorlagen</p>
              </CardContent>
            </Card>
            
            <Card className="shadow-card">
              <CardHeader>
                <div className="flex items-center gap-2">
                  <User className="h-5 w-5" />
                  <CardTitle className="text-lg">Meine Vorlagen</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">Persönliche Vorlagen</p>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {/* Template Selection */}
      {selectedOption === "template" && (
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle className="text-legal-gray">Template auswählen</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4">
              {templates.map((template) => (
                <Card
                  key={template.id}
                  className={`cursor-pointer transition-all hover:shadow-elevated border-2 ${
                    selectedTemplate === template.id
                      ? "border-primary shadow-professional"
                      : "border-border hover:border-primary/50"
                  }`}
                  onClick={() => setSelectedTemplate(template.id)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start gap-4">
                      <div className="p-3 rounded-lg bg-primary-soft">
                        <template.icon className="h-6 w-6 text-primary" />
                      </div>
                      
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="font-semibold text-legal-gray">{template.title}</h3>
                          <Badge className={`text-xs ${template.badgeColor}`}>
                            {template.badge}
                          </Badge>
                        </div>
                        
                        <p className="text-sm text-muted-foreground mb-3">
                          {template.description}
                        </p>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                          <div>
                            <span className="font-medium text-legal-gray">Enthaltene Abschnitte:</span>
                            <ul className="mt-1 space-y-1">
                              {template.sections.map((section) => (
                                <li key={section} className="flex items-center gap-1">
                                  <FileCheck className="h-3 w-3 text-accent" />
                                  <span className="text-muted-foreground">{section}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                          
                          <div>
                            <span className="font-medium text-legal-gray">Preismodell:</span>
                            <p className="mt-1 text-muted-foreground">{template.pricing}</p>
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
      )}

      {/* Navigation */}
      <div className="flex justify-between">
        <div></div>
        <Button
          variant="professional"
          onClick={handleNext}
          disabled={!selectedOption || (selectedOption === "template" && !selectedTemplate)}
        >
          Weiter
        </Button>
      </div>
    </div>
  );
}