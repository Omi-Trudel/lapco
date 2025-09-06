import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { LoadingSpinner } from "./LoadingSpinner";
import { cn } from "@/lib/utils";

interface DataCardProps {
  title: string;
  subtitle?: string;
  badges?: Array<{ text: string; variant?: "default" | "secondary" | "outline" | "destructive" }>;
  loading?: boolean;
  className?: string;
  children: React.ReactNode;
  actions?: React.ReactNode;
}

export function DataCard({
  title,
  subtitle,
  badges,
  loading,
  className,
  children,
  actions
}: DataCardProps) {
  return (
    <Card className={cn("shadow-card", className)}>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <CardTitle className="text-legal-gray">{title}</CardTitle>
            {subtitle && (
              <p className="text-sm text-muted-foreground">{subtitle}</p>
            )}
            {badges && badges.length > 0 && (
              <div className="flex gap-2">
                {badges.map((badge, index) => (
                  <Badge 
                    key={index} 
                    variant={badge.variant || "secondary"}
                  >
                    {badge.text}
                  </Badge>
                ))}
              </div>
            )}
          </div>
          {actions && (
            <div className="flex gap-2">
              {actions}
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="py-8">
            <LoadingSpinner text="Lädt..." />
          </div>
        ) : (
          children
        )}
      </CardContent>
    </Card>
  );
}