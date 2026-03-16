import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Building2, Search, Users, Briefcase, Award, Plus } from "lucide-react";
import { LawFirmCrudDialog } from "@/components/lawfirms/LawFirmCrudDialog";
import { Header } from "@/components/layout/Header";
import { Sidebar } from "@/components/layout/Sidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { LawFirmCard } from "@/components/lawfirms/LawFirmCard";
import { LawFirmService } from "@/services/lawFirmService";
import { LawFirmComplete } from "@/types/lawFirm";
import { Card, CardContent } from "@/components/ui/card";
import { useTranslation } from "react-i18next";

export default function LawFirmProfiles() {
  const { t } = useTranslation(['providers']);
  const navigate = useNavigate();
  const [lawFirms, setLawFirms] = useState<LawFirmComplete[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchLocation, setSearchLocation] = useState("");
  const [searchPracticeArea, setSearchPracticeArea] = useState("");
  const [practiceAreas, setPracticeAreas] = useState<string[]>([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [firms, filterOptions] = await Promise.all([
        LawFirmService.getLawFirms(),
        LawFirmService.getFilterOptions()
      ]);
      setLawFirms(firms);
      setPracticeAreas(filterOptions.practice_areas);
    } catch (error) {
      console.error('Error loading law firms:', error);
    } finally {
      setLoading(false);
    }
  };

  const featured = lawFirms.slice(0, 4);
  const totalLawyers = lawFirms.reduce((sum, firm) => sum + firm.lawyers.length, 0);
  const totalPracticeAreas = new Set(lawFirms.flatMap(f => f.practice_areas.map(pa => pa.name))).size;

  const handleSearch = () => {
    const params = new URLSearchParams();
    if (searchLocation) params.set('location', searchLocation);
    if (searchPracticeArea) params.set('practice_area', searchPracticeArea);
    navigate(`/kanzleiprofile/suche?${params.toString()}`);
  };

  return (
    <div className="min-h-screen flex w-full bg-background">
      <Sidebar />
      <div className="flex-1">
        <Header />
        <main className="p-6 space-y-8">
          {/* Hero Section */}
          <div className="bg-gradient-to-r from-primary/10 via-primary/5 to-background rounded-lg p-8 md:p-12">
            <div className="max-w-3xl">
              <h1 className="text-4xl font-bold tracking-tight mb-4">
                {t('providers:lawFirm.findPerfectFirm')}
              </h1>
              <p className="text-xl text-muted-foreground mb-6">
                {t('providers:lawFirm.firmsToCompare', { count: lawFirms.length })}
              </p>
              <div className="flex gap-3">
                <Button size="lg" onClick={() => navigate('/kanzleiprofile/suche')}>
                  <Search className="h-5 w-5 mr-2" />
                  {t('providers:lawFirm.searchFirm')}
                </Button>
                <LawFirmCrudDialog
                  mode="create"
                  onSuccess={loadData}
                  trigger={
                    <Button size="lg" variant="outline">
                      <Plus className="h-5 w-5 mr-2" />
                      {t('providers:lawFirm.addFirm')}
                    </Button>
                  }
                />
              </div>
            </div>
          </div>

          {/* Quick Search */}
          <Card>
            <CardContent className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Select value={searchPracticeArea} onValueChange={setSearchPracticeArea}>
                  <SelectTrigger>
                    <SelectValue placeholder={t('providers:lawFirm.selectPracticeArea')} />
                  </SelectTrigger>
                  <SelectContent>
                    {practiceAreas.map(pa => (
                      <SelectItem key={pa} value={pa}>{pa}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Input 
                  placeholder={t('providers:lawFirm.enterLocation')}
                  value={searchLocation}
                  onChange={(e) => setSearchLocation(e.target.value)}
                />
                <Button onClick={handleSearch} className="w-full">
                  <Search className="h-4 w-4 mr-2" />
                  {t('providers:lawFirm.search')}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Featured Law Firms */}
          {featured.length > 0 && (
            <section>
              <h2 className="text-2xl font-bold mb-4">{t('providers:lawFirm.recommended')}</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {featured.map(firm => (
                  <LawFirmCard key={firm.id} firm={firm} />
                ))}
              </div>
            </section>
          )}

          {/* Stats Section */}
          <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardContent className="p-6 flex items-center gap-4">
                <div className="p-3 rounded-lg bg-primary/10">
                  <Building2 className="h-8 w-8 text-primary" />
                </div>
                <div>
                  <p className="text-3xl font-bold">{lawFirms.length}</p>
                  <p className="text-sm text-muted-foreground">{t('providers:lawFirm.firmsInPortal')}</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6 flex items-center gap-4">
                <div className="p-3 rounded-lg bg-primary/10">
                  <Briefcase className="h-8 w-8 text-primary" />
                </div>
                <div>
                  <p className="text-3xl font-bold">{totalPracticeAreas}</p>
                  <p className="text-sm text-muted-foreground">{t('providers:lawFirm.practiceAreasCovered')}</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6 flex items-center gap-4">
                <div className="p-3 rounded-lg bg-primary/10">
                  <Users className="h-8 w-8 text-primary" />
                </div>
                <div>
                  <p className="text-3xl font-bold">{totalLawyers}</p>
                  <p className="text-sm text-muted-foreground">{t('providers:lawFirm.lawyersAvailable')}</p>
                </div>
              </CardContent>
            </Card>
          </section>

          {/* Practice Areas Grid */}
          {practiceAreas.length > 0 && (
            <section>
              <h2 className="text-2xl font-bold mb-4">{t('providers:lawFirm.browsePracticeAreas')}</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {practiceAreas.slice(0, 10).map(pa => (
                  <Card 
                    key={pa}
                    className="cursor-pointer hover:shadow-lg transition-shadow"
                    onClick={() => navigate(`/kanzleiprofile/suche?practice_area=${encodeURIComponent(pa)}`)}
                  >
                    <CardContent className="p-4 flex items-center gap-3">
                      <Briefcase className="h-5 w-5 text-primary" />
                      <span className="text-sm font-medium">{pa}</span>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </section>
          )}
        </main>
      </div>
    </div>
  );
}
