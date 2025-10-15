import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Mail, Phone, Award, Briefcase, GraduationCap, Languages, FileText } from "lucide-react";
import { Header } from "@/components/layout/Header";
import { Sidebar } from "@/components/layout/Sidebar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { LawFirmService } from "@/services/lawFirmService";
import { Lawyer, LawFirmComplete, Education } from "@/types/lawFirm";
import { Skeleton } from "@/components/ui/skeleton";

export default function LawyerProfile() {
  const { firmId, lawyerId } = useParams<{ firmId: string; lawyerId: string }>();
  const navigate = useNavigate();
  const [lawyer, setLawyer] = useState<Lawyer | null>(null);
  const [firm, setFirm] = useState<LawFirmComplete | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (firmId && lawyerId) {
      loadData(firmId, lawyerId);
    }
  }, [firmId, lawyerId]);

  const loadData = async (fId: string, lId: string) => {
    try {
      const [lawyerData, firmData] = await Promise.all([
        LawFirmService.getLawyerById(fId, lId),
        LawFirmService.getLawFirmById(fId)
      ]);
      setLawyer(lawyerData);
      setFirm(firmData);
    } catch (error) {
      console.error('Error loading lawyer:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex w-full bg-background">
        <Sidebar />
        <div className="flex-1">
          <Header />
          <main className="p-6">
            <Skeleton className="h-64 w-full" />
          </main>
        </div>
      </div>
    );
  }

  if (!lawyer || !firm) {
    return <div>Anwalt nicht gefunden</div>;
  }

  const initials = `${lawyer.first_name[0]}${lawyer.last_name[0]}`;
  const education = (lawyer.education as Education[]) || [];

  return (
    <div className="min-h-screen flex w-full bg-background">
      <Sidebar />
      <div className="flex-1">
        <Header />
        <main className="p-6">
          {/* Breadcrumb */}
          <div className="text-sm text-muted-foreground mb-6">
            <button onClick={() => navigate('/kanzleiprofile')} className="hover:underline">
              Kanzleiprofile
            </button>
            {' > '}
            <button onClick={() => navigate(`/kanzleiprofile/${firmId}`)} className="hover:underline">
              {firm.name}
            </button>
            {' > '}
            {lawyer.first_name} {lawyer.last_name}
          </div>

          {/* Profile Header */}
          <div className="bg-gradient-to-r from-primary/10 to-background rounded-lg p-8 mb-6">
            <div className="flex flex-col md:flex-row gap-6">
              <Avatar className="h-32 w-32">
                <AvatarImage src={lawyer.photo_url} alt={`${lawyer.first_name} ${lawyer.last_name}`} />
                <AvatarFallback className="text-3xl">{initials}</AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <h1 className="text-4xl font-bold mb-2">
                  {lawyer.first_name} {lawyer.last_name}
                </h1>
                <p className="text-xl text-muted-foreground mb-4">{lawyer.title}</p>
                <div className="flex flex-wrap gap-2 mb-4">
                  <Badge className="bg-yellow-500 text-white">
                    {lawyer.seniority_level}
                  </Badge>
                  <Badge variant="secondary" className="flex items-center gap-1">
                    <Award className="h-3 w-3" />
                    {lawyer.years_experience} Jahre Erfahrung
                  </Badge>
                  {lawyer.practice_areas.map((pa, idx) => (
                    <Badge key={idx} variant="outline">
                      <Briefcase className="h-3 w-3 mr-1" />
                      {pa}
                    </Badge>
                  ))}
                </div>
                <div className="flex gap-2">
                  {lawyer.email && (
                    <Button variant="outline" size="sm">
                      <Mail className="h-4 w-4 mr-2" />
                      {lawyer.email}
                    </Button>
                  )}
                  {lawyer.phone && (
                    <Button variant="outline" size="sm">
                      <Phone className="h-4 w-4 mr-2" />
                      {lawyer.phone}
                    </Button>
                  )}
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <Button size="lg">Kontaktieren</Button>
                <Button size="lg" variant="outline">Termin buchen</Button>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main Column */}
            <div className="lg:col-span-2 space-y-6">
              {/* Bio */}
              {lawyer.bio && (
                <Card>
                  <CardHeader>
                    <CardTitle>Über</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground">{lawyer.bio}</p>
                  </CardContent>
                </Card>
              )}

              {/* Education */}
              {education.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <GraduationCap className="h-5 w-5" />
                      Ausbildung
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {education.map((edu, idx) => (
                      <div key={idx}>
                        <p className="font-semibold">{edu.degree}</p>
                        <p className="text-sm text-muted-foreground">{edu.institution}</p>
                        <p className="text-sm text-muted-foreground">{edu.year}</p>
                        {idx < education.length - 1 && <Separator className="mt-4" />}
                      </div>
                    ))}
                  </CardContent>
                </Card>
              )}

              {/* Publications */}
              {lawyer.publications && Array.isArray(lawyer.publications) && lawyer.publications.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <FileText className="h-5 w-5" />
                      Publikationen
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {(lawyer.publications as any[]).map((pub: any, idx) => (
                      <div key={idx}>
                        <p className="font-medium">{pub.title}</p>
                        <p className="text-sm text-muted-foreground">{pub.year}</p>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Firm Info */}
              <Card>
                <CardContent className="p-6">
                  {firm.logo_url && (
                    <img 
                      src={firm.logo_url} 
                      alt={firm.name}
                      className="h-16 w-auto object-contain mb-4"
                    />
                  )}
                  <h3 className="font-semibold mb-2">{firm.name}</h3>
                  <Button 
                    variant="outline" 
                    className="w-full"
                    onClick={() => navigate(`/kanzleiprofile/${firmId}`)}
                  >
                    Zur Kanzlei
                  </Button>
                </CardContent>
              </Card>

              {/* Hourly Rate */}
              {lawyer.hourly_rate && (
                <Card>
                  <CardContent className="p-6 text-center">
                    <p className="text-sm text-muted-foreground mb-2">Stundensatz</p>
                    <p className="text-3xl font-bold">€{lawyer.hourly_rate.toFixed(0)}</p>
                    <p className="text-xs text-muted-foreground mt-2">
                      Basierend auf Seniorität
                    </p>
                  </CardContent>
                </Card>
              )}

              {/* Languages */}
              {lawyer.languages.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base flex items-center gap-2">
                      <Languages className="h-4 w-4" />
                      Sprachen
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap gap-2">
                      {lawyer.languages.map((lang, idx) => (
                        <Badge key={idx} variant="secondary">{lang}</Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Bar Admissions */}
              {lawyer.bar_admissions.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Zulassungen</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {lawyer.bar_admissions.map((bar, idx) => (
                        <Badge key={idx} variant="outline" className="w-full justify-start">
                          {bar}
                        </Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
