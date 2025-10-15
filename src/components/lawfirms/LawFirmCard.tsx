import { Building2, MapPin, Users, Calendar } from "lucide-react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { LawFirmComplete, OfficeLocation } from "@/types/lawFirm";
import { useNavigate } from "react-router-dom";

interface LawFirmCardProps {
  firm: LawFirmComplete;
}

export function LawFirmCard({ firm }: LawFirmCardProps) {
  const navigate = useNavigate();
  const { profile, practice_areas, lawyers } = firm;

  const offices = (profile?.office_locations as OfficeLocation[]) || [];
  const headquarter = offices.find(o => o.is_headquarters) || offices[0];

  const displayPracticeAreas = practice_areas.slice(0, 3);
  const remainingCount = practice_areas.length - 3;

  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader>
        <div className="flex items-start gap-4">
          {firm.logo_url && (
            <img 
              src={firm.logo_url} 
              alt={`${firm.name} Logo`}
              className="h-12 w-12 object-contain rounded"
            />
          )}
          <div className="flex-1">
            <CardTitle className="text-xl">{firm.name}</CardTitle>
            {profile?.slogan && (
              <CardDescription className="mt-1">{profile.slogan}</CardDescription>
            )}
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Office Locations */}
        <div className="flex flex-wrap gap-2">
          {headquarter && (
            <Badge variant="secondary" className="flex items-center gap-1">
              <MapPin className="h-3 w-3" />
              {headquarter.city}
            </Badge>
          )}
          {offices.length > 1 && (
            <Badge variant="outline">
              +{offices.length - 1} weitere
            </Badge>
          )}
        </div>

        {/* Practice Areas */}
        {displayPracticeAreas.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {displayPracticeAreas.map(pa => (
              <Badge key={pa.id} variant="default">
                {pa.name}
              </Badge>
            ))}
            {remainingCount > 0 && (
              <Badge variant="outline">
                +{remainingCount} mehr
              </Badge>
            )}
          </div>
        )}

        {/* Quick Stats */}
        <div className="flex gap-4 text-sm text-muted-foreground">
          {lawyers.length > 0 && (
            <div className="flex items-center gap-1">
              <Users className="h-4 w-4" />
              {lawyers.length} Anwälte
            </div>
          )}
          {offices.length > 0 && (
            <div className="flex items-center gap-1">
              <Building2 className="h-4 w-4" />
              {offices.length} Standorte
            </div>
          )}
          {profile?.founded_year && (
            <div className="flex items-center gap-1">
              <Calendar className="h-4 w-4" />
              Seit {profile.founded_year}
            </div>
          )}
        </div>
      </CardContent>

      <CardFooter>
        <Button 
          className="w-full"
          onClick={() => navigate(`/kanzleiprofile/${firm.id}`)}
        >
          Profil ansehen
        </Button>
      </CardFooter>
    </Card>
  );
}
