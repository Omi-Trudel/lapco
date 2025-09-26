import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FileText, Building2, Calendar, Euro } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";

const quickStartActions = [
  {
    title: "RfPs",
    description: "Übersicht aller Ausschreibungen",
    icon: Euro,
    route: "/rfps"
  },
  {
    title: "Mandate",
    description: "Für spezifische rechtliche Angelegenheiten", 
    icon: FileText,
    route: "/mandates"
  },
  {
    title: "Angebotsvergleich",
    description: "Für mehrere bevorzugte Kanzleien",
    icon: Building2,
    route: "/proposal-comparison"
  },
  {
    title: "Vorlagen",
    description: "Für Mandatsvorlagen verwalten",
    icon: Calendar,
    route: "/admin?tab=templates"
  }
];

interface QuickStartCardProps {
  title: string;
  description: string;
  icon: React.ComponentType<any>;
  onClick: () => void;
}

function QuickStartCard({ title, description, icon: Icon, onClick }: QuickStartCardProps) {
  return (
    <Card 
      className={cn(
        "shadow-card hover:shadow-elevated transition-all duration-300 cursor-pointer"
      )}
      onClick={onClick}
    >
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        <Icon className="h-4 w-4 text-primary" />
      </CardHeader>
      <CardContent>
        <div className="text-xs text-muted-foreground">{description}</div>
      </CardContent>
    </Card>
  );
}

export function RFPQuickStart() {
  const navigate = useNavigate();

  return (
    <>
      {quickStartActions.map((action) => (
        <QuickStartCard
          key={action.title}
          title={action.title}
          description={action.description}
          icon={action.icon}
          onClick={() => navigate(action.route)}
        />
      ))}
    </>
  );
}