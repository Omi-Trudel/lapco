import { Mail, Phone, Award, Briefcase } from "lucide-react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Lawyer } from "@/types/lawFirm";
import { useNavigate } from "react-router-dom";

interface LawyerCardProps {
  lawyer: Lawyer;
  firmId: string;
}

const seniorityColors: Record<string, string> = {
  "Partner": "bg-yellow-500 text-white",
  "Equity Partner": "bg-yellow-600 text-white",
  "Counsel": "bg-blue-500 text-white",
  "Associate 5": "bg-gray-400",
  "Associate 4": "bg-gray-400",
  "Associate 3": "bg-gray-400",
  "Associate 2": "bg-gray-400",
  "Associate 1": "bg-gray-300",
};

export function LawyerCard({ lawyer, firmId }: LawyerCardProps) {
  const navigate = useNavigate();
  const initials = `${lawyer.first_name[0]}${lawyer.last_name[0]}`;
  const seniorityColor = seniorityColors[lawyer.seniority_level] || "bg-gray-300";

  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader>
        <div className="flex items-start gap-4">
          <Avatar className="h-16 w-16">
            <AvatarImage src={lawyer.photo_url} alt={`${lawyer.first_name} ${lawyer.last_name}`} />
            <AvatarFallback>{initials}</AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <CardTitle className="text-lg">
              {lawyer.first_name} {lawyer.last_name}
            </CardTitle>
            <CardDescription>{lawyer.title}</CardDescription>
            <Badge className={`mt-2 ${seniorityColor}`}>
              {lawyer.seniority_level}
            </Badge>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-3">
        {/* Practice Areas */}
        {lawyer.practice_areas.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {lawyer.practice_areas.slice(0, 3).map((pa, idx) => (
              <Badge key={idx} variant="outline">
                <Briefcase className="h-3 w-3 mr-1" />
                {pa}
              </Badge>
            ))}
          </div>
        )}

        {/* Experience */}
        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-1">
            <Award className="h-4 w-4" />
            {lawyer.years_experience} Jahre
          </div>
          {lawyer.hourly_rate && (
            <div className="font-medium">
              €{lawyer.hourly_rate.toFixed(0)}/h
            </div>
          )}
        </div>

        {/* Contact */}
        <div className="flex gap-2 text-sm text-muted-foreground">
          {lawyer.email && (
            <div className="flex items-center gap-1">
              <Mail className="h-3 w-3" />
            </div>
          )}
          {lawyer.phone && (
            <div className="flex items-center gap-1">
              <Phone className="h-3 w-3" />
            </div>
          )}
        </div>
      </CardContent>

      <CardFooter>
        <Button 
          variant="outline"
          className="w-full"
          onClick={() => navigate(`/kanzleiprofile/${firmId}/anwaelte/${lawyer.id}`)}
        >
          Profil ansehen
        </Button>
      </CardFooter>
    </Card>
  );
}
