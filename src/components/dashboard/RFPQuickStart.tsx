import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FileText, Building2, Calendar, DollarSign } from "lucide-react";
import { useNavigate } from "react-router-dom";

const rfpTemplates = [
  {
    title: "Mandate",
    description: "Für spezifische rechtliche Angelegenheiten",
    icon: FileText,
    color: "bg-primary-soft text-primary",
  },
  {
    title: "Vorlagen",
    description: "Für Mandatsvorlagen verwalten",
    icon: Calendar,
    color: "bg-accent-soft text-accent",
  },
  {
    title: "VAngbeitsvergleich",
    description: "Für mehrere bevorzugte Kanzleien",
    icon: Building2,
    color: "bg-warning-soft text-warning",
  },
  {
    title: "RfPs",
    description: "Übersicht aller Ausschreibungen",
    icon: DollarSign,
    color: "bg-primary-soft text-primary",
  },
];

export function RFPQuickStart() {
  const navigate = useNavigate();

  const handleTemplateClick = (templateTitle: string) => {
    if (templateTitle === "Vorlagen") {
      navigate('/admin?tab=templates');
    } else if (templateTitle === "RfPs") {
      navigate('/rfps');
    } else if (templateTitle === "VAngbeitsvergleich") {
      navigate('/proposal-comparison');
    } else {
      navigate('/mandates');
    }
  };

  return (
    <Card className="shadow-card">
      <CardHeader>
        <CardTitle className="text-legal-gray">RFP Schnellstart</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          {rfpTemplates.map((template) => (
            <Button
              key={template.title}
              variant="ghost"
              className="h-auto p-4 flex flex-col items-start gap-2 hover:bg-secondary/50"
              onClick={() => handleTemplateClick(template.title)}
            >
              <div className={`p-2 rounded-lg ${template.color}`}>
                <template.icon className="h-4 w-4" />
              </div>
              <div className="text-left">
                <div className="font-medium text-sm">{template.title}</div>
              </div>
            </Button>
          ))}
        </div>
        <Button className="w-full" variant="professional">
          Neue RFP erstellen
        </Button>
      </CardContent>
    </Card>
  );
}