import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  FileText, 
  Building2, 
  Clock, 
  CheckCircle, 
  AlertCircle,
  MoreHorizontal 
} from "lucide-react";

const activities = [
  {
    id: 1,
    type: "rfp",
    title: "M&A Beratung Q4 2024",
    company: "Schmidt & Partner",
    status: "pending",
    statusText: "Angebot ausstehend",
    time: "vor 2 Stunden",
    icon: FileText,
  },
  {
    id: 2,
    type: "proposal",
    title: "Arbeitsrecht Panel 2025",
    company: "Keller Rechtsanwälte",
    status: "submitted",
    statusText: "Angebot eingegangen",
    time: "vor 4 Stunden",
    icon: Building2,
  },
  {
    id: 3,
    type: "review",
    title: "IP-Mandat Evaluierung",
    company: "Wagner & Associates",
    status: "completed",
    statusText: "Abgeschlossen",
    time: "vor 1 Tag",
    icon: CheckCircle,
  },
  {
    id: 4,
    type: "urgent",
    title: "Compliance Prüfung",
    company: "Müller Law Group",
    status: "urgent",
    statusText: "Frist läuft ab",
    time: "vor 2 Tagen",
    icon: AlertCircle,
  },
];

const getStatusColor = (status: string) => {
  switch (status) {
    case "pending": return "bg-warning-soft text-warning";
    case "submitted": return "bg-primary-soft text-primary";
    case "completed": return "bg-accent-soft text-accent";
    case "urgent": return "bg-destructive/10 text-destructive";
    default: return "bg-secondary text-secondary-foreground";
  }
};

export function RecentActivity() {
  return (
    <Card className="shadow-card">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-legal-gray">Aktuelle Ausschreibungen</CardTitle>
        <Button variant="ghost" size="icon">
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {activities.map((activity) => (
            <div key={activity.id} className="flex items-center gap-4 p-3 rounded-lg hover:bg-secondary/30 transition-colors">
              <div className="p-2 rounded-lg bg-primary-soft">
                <activity.icon className="h-4 w-4 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h4 className="text-sm font-medium text-legal-gray truncate">
                    {activity.title}
                  </h4>
                  <Badge variant="outline" className={getStatusColor(activity.status)}>
                    {activity.statusText}
                  </Badge>
                </div>
                <div className="flex items-center gap-2 mt-1">
                  <p className="text-xs text-muted-foreground">{activity.company}</p>
                  <span className="text-xs text-muted-foreground">•</span>
                  <div className="flex items-center gap-1">
                    <Clock className="h-3 w-3 text-muted-foreground" />
                    <span className="text-xs text-muted-foreground">{activity.time}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
        <Button variant="ghost" className="w-full mt-4">
          Alle Aktivitäten anzeigen
        </Button>
      </CardContent>
    </Card>
  );
}