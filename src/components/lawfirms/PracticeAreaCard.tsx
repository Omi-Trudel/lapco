import { Briefcase, Handshake, Cpu, DollarSign, Building2, Users, Gavel, Home, Calculator, Shield } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PracticeArea } from "@/types/lawFirm";
import { LucideIcon } from "lucide-react";

interface PracticeAreaCardProps {
  practiceArea: PracticeArea;
}

const iconMap: Record<string, LucideIcon> = {
  "M&A": Handshake,
  "Tech": Cpu,
  "IP": Cpu,
  "Banking": DollarSign,
  "Finance": DollarSign,
  "Corporate": Building2,
  "Unternehmensrecht": Building2,
  "Employment": Users,
  "Litigation": Gavel,
  "Real Estate": Home,
  "Tax": Calculator,
  "Compliance": Shield,
};

function getIcon(name: string): LucideIcon {
  const key = Object.keys(iconMap).find(k => name.toLowerCase().includes(k.toLowerCase()));
  return key ? iconMap[key] : Briefcase;
}

export function PracticeAreaCard({ practiceArea }: PracticeAreaCardProps) {
  const Icon = getIcon(practiceArea.name);

  return (
    <Card className={practiceArea.is_featured ? "border-primary" : ""}>
      <CardHeader>
        <div className="flex items-start gap-3">
          <div className="p-2 rounded-lg bg-primary/10">
            <Icon className="h-5 w-5 text-primary" />
          </div>
          <div className="flex-1">
            <CardTitle className="text-lg">{practiceArea.name}</CardTitle>
            {practiceArea.is_featured && (
              <Badge variant="secondary" className="mt-2">Featured</Badge>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {practiceArea.description && (
          <CardDescription>{practiceArea.description}</CardDescription>
        )}
        {practiceArea.key_services.length > 0 && (
          <div>
            <p className="text-sm font-medium mb-2">Key Services:</p>
            <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1">
              {practiceArea.key_services.map((service, idx) => (
                <li key={idx}>{service}</li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
