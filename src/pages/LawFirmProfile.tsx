import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Building2, MapPin, Users, Calendar, Globe, ExternalLink, Mail, Phone, Share2 } from "lucide-react";
import { Header } from "@/components/layout/Header";
import { Sidebar } from "@/components/layout/Sidebar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PracticeAreaCard } from "@/components/lawfirms/PracticeAreaCard";
import { LawyerCard } from "@/components/lawfirms/LawyerCard";
import { CaseStudyCard } from "@/components/lawfirms/CaseStudyCard";
import { AwardBadge } from "@/components/lawfirms/AwardBadge";
import { ThoughtLeadershipCard } from "@/components/lawfirms/ThoughtLeadershipCard";
import { LawFirmService } from "@/services/lawFirmService";
import { LawFirmComplete, OfficeLocation } from "@/types/lawFirm";
import { Skeleton } from "@/components/ui/skeleton";

export default function LawFirmProfile() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [firm, setFirm] = useState<LawFirmComplete | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      loadFirm(id);
      LawFirmService.incrementProfileView(id);
    }
  }, [id]);

  const loadFirm = async (firmId: string) => {
    try {
      const data = await LawFirmService.getLawFirmById(firmId);
      setFirm(data);
    } catch (error) {
      console.error('Error loading firm:', error);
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
            <Skeleton className="h-64 w-full mb-6" />
            <div className="space-y-4">
              <Skeleton className="h-12 w-3/4" />
              <Skeleton className="h-32 w-full" />
            </div>
          </main>
        </div>
      </div>
    );
  }

  if (!firm) {
    return <div>Kanzlei nicht gefunden</div>;
  }

  const { profile } = firm;
  const offices = (profile?.office_locations as OfficeLocation[]) || [];
  const headquarter = offices.find(o => o.is_headquarters);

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
            {firm.name}
          </div>

          {/* Profile Header */}
          <div className="bg-gradient-to-r from-primary/10 to-background rounded-lg p-8 mb-6">
            <div className="flex flex-col md:flex-row gap-6">
              {firm.logo_url && (
                <img 
                  src={firm.logo_url} 
                  alt={`${firm.name} Logo`}
                  className="h-24 w-24 object-contain rounded"
                />
              )}
              <div className="flex-1">
                <h1 className="text-4xl font-bold mb-2">{firm.name}</h1>
                {profile?.slogan && (
                  <p className="text-xl text-muted-foreground mb-4">{profile.slogan}</p>
                )}
                <div className="flex flex-wrap gap-2 mb-4">
                  {headquarter && (
                    <Badge variant="secondary" className="flex items-center gap-1">
                      <MapPin className="h-3 w-3" />
                      {headquarter.city}, {headquarter.country}
                    </Badge>
                  )}
                  {offices.length > 1 && (
                    <Badge variant="outline">
                      +{offices.length - 1} weitere Standorte
                    </Badge>
                  )}
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <Button size="lg">
                  <Mail className="h-4 w-4 mr-2" />
                  Kontaktieren
                </Button>
                <Button size="lg" variant="secondary">
                  RFP senden
                </Button>
                <Button size="lg" variant="outline">
                  <Share2 className="h-4 w-4 mr-2" />
                  Teilen
                </Button>
              </div>
            </div>
          </div>

          {/* Info Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            {profile?.founded_year && (
              <Card>
                <CardContent className="p-4 flex items-center gap-3">
                  <Calendar className="h-8 w-8 text-primary" />
                  <div>
                    <p className="text-sm text-muted-foreground">Gegründet</p>
                    <p className="text-xl font-bold">{profile.founded_year}</p>
                  </div>
                </CardContent>
              </Card>
            )}
            {firm.lawyers.length > 0 && (
              <Card>
                <CardContent className="p-4 flex items-center gap-3">
                  <Users className="h-8 w-8 text-primary" />
                  <div>
                    <p className="text-sm text-muted-foreground">Anwälte</p>
                    <p className="text-xl font-bold">{firm.lawyers.length}</p>
                  </div>
                </CardContent>
              </Card>
            )}
            {offices.length > 0 && (
              <Card>
                <CardContent className="p-4 flex items-center gap-3">
                  <Building2 className="h-8 w-8 text-primary" />
                  <div>
                    <p className="text-sm text-muted-foreground">Standorte</p>
                    <p className="text-xl font-bold">{offices.length}</p>
                  </div>
                </CardContent>
              </Card>
            )}
            {profile?.languages && (
              <Card>
                <CardContent className="p-4 flex items-center gap-3">
                  <Globe className="h-8 w-8 text-primary" />
                  <div>
                    <p className="text-sm text-muted-foreground">Sprachen</p>
                    <p className="text-xl font-bold">{profile.languages.length}</p>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Tabs */}
          <Tabs defaultValue="overview" className="space-y-6">
            <TabsList>
              <TabsTrigger value="overview">Überblick</TabsTrigger>
              <TabsTrigger value="practice-areas">
                Praxisbereiche ({firm.practice_areas.length})
              </TabsTrigger>
              <TabsTrigger value="lawyers">
                Anwälte ({firm.lawyers.length})
              </TabsTrigger>
              <TabsTrigger value="case-studies">
                Referenzen ({firm.case_studies.length})
              </TabsTrigger>
              <TabsTrigger value="awards">
                Auszeichnungen ({firm.awards.length})
              </TabsTrigger>
              {firm.thought_leadership.length > 0 && (
                <TabsTrigger value="thought-leadership">
                  Thought Leadership ({firm.thought_leadership.length})
                </TabsTrigger>
              )}
            </TabsList>

            <TabsContent value="overview" className="space-y-6">
              {firm.description && (
                <Card>
                  <CardContent className="p-6">
                    <h2 className="text-2xl font-bold mb-4">Über uns</h2>
                    <p className="text-muted-foreground">{firm.description}</p>
                  </CardContent>
                </Card>
              )}
              {profile?.industry_focus && profile.industry_focus.length > 0 && (
                <Card>
                  <CardContent className="p-6">
                    <h3 className="font-semibold mb-3">Branchenfokus</h3>
                    <div className="flex flex-wrap gap-2">
                      {profile.industry_focus.map((industry, idx) => (
                        <Badge key={idx} variant="secondary">{industry}</Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="practice-areas">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {firm.practice_areas.map(pa => (
                  <PracticeAreaCard key={pa.id} practiceArea={pa} />
                ))}
              </div>
            </TabsContent>

            <TabsContent value="lawyers">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {firm.lawyers.map(lawyer => (
                  <LawyerCard key={lawyer.id} lawyer={lawyer} firmId={firm.id} />
                ))}
              </div>
            </TabsContent>

            <TabsContent value="case-studies">
              <div className="space-y-4">
                {firm.case_studies.map(cs => (
                  <CaseStudyCard key={cs.id} caseStudy={cs} />
                ))}
              </div>
            </TabsContent>

            <TabsContent value="awards">
              <div className="flex flex-wrap gap-3">
                {firm.awards.map(award => (
                  <AwardBadge key={award.id} award={award} />
                ))}
              </div>
            </TabsContent>

            <TabsContent value="thought-leadership">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {firm.thought_leadership.map(content => (
                  <ThoughtLeadershipCard key={content.id} content={content} />
                ))}
              </div>
            </TabsContent>
          </Tabs>
        </main>
      </div>
    </div>
  );
}
