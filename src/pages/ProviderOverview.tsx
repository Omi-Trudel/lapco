import { useState, useEffect, useMemo, useRef } from "react";
import { useTranslation } from 'react-i18next';
import { Header } from "@/components/layout/Header";
import { Sidebar } from "@/components/layout/Sidebar";
import { OrganizationGuard } from "@/components/shared/OrganizationGuard";
import { ProviderCard } from "@/components/providers/ProviderCard";
import { ProviderCrudDialog } from "@/components/providers/ProviderCrudDialog";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, Plus, Search, Building2, Briefcase, Star } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { ProviderService } from "@/services/providerService";
import { Provider, Rating, Benchmark } from "@/types/provider";

const ProviderOverview = () => {
  const { t } = useTranslation(['providers', 'common']);
  const searchRef = useRef<HTMLDivElement>(null);
  const [providers, setProviders] = useState<Provider[]>([]);
  const [ratings, setRatings] = useState<Rating[]>([]);
  const [benchmarks, setBenchmarks] = useState<Benchmark[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterCategory, setFilterCategory] = useState<string>("all");
  const [filterSpecialty, setFilterSpecialty] = useState<string>("all");
  const [criteriaWeights, setCriteriaWeights] = useState<Record<string, number>>({});

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      
      const [providersData, ratingsData, benchmarksData, weightsMap] = await Promise.all([
        ProviderService.getProviders(),
        ProviderService.getRatings(),
        ProviderService.getBenchmarks(),
        ProviderService.getRatingCriteria()
      ]);
      
      setProviders(providersData);
      setRatings(ratingsData);
      setBenchmarks(benchmarksData);
      setCriteriaWeights(weightsMap);
    } catch (error) {
      console.error('Error loading data:', error);
      toast({
        title: t('common:error'),
        description: t('providers:noProviders'),
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const getProviderScore = (providerId: string) => {
    return ProviderService.calculateProviderScore(providerId, ratings, criteriaWeights);
  };

  const getProviderRank = (providerId: string) => {
    return ProviderService.getProviderRank(providerId, providers, ratings, criteriaWeights);
  };

  // Get unique specializations from all providers
  const uniqueSpecializations = useMemo(() => {
    const allSpecs = providers.flatMap(p => p.specialties);
    return [...new Set(allSpecs)].sort();
  }, [providers]);

  // Filter providers
  const filteredProviders = useMemo(() => {
    return providers.filter(provider => {
      if (filterCategory !== "all" && provider.category !== filterCategory) {
        return false;
      }
      if (filterSpecialty !== "all" && !provider.specialties.some(s => s === filterSpecialty)) {
        return false;
      }
      return true;
    });
  }, [providers, filterCategory, filterSpecialty]);

  // Featured providers (top 4 by score)
  const featuredProviders = useMemo(() => {
    return [...providers]
      .sort((a, b) => getProviderScore(b.id) - getProviderScore(a.id))
      .slice(0, 4);
  }, [providers, ratings, criteriaWeights]);

  const scrollToSearch = () => {
    searchRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSpecializationClick = (spec: string) => {
    setFilterSpecialty(spec);
    searchRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const clearFilters = () => {
    setFilterCategory("all");
    setFilterSpecialty("all");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="flex">
          <Sidebar />
          <div className="flex-1 flex items-center justify-center h-96">
            <Loader2 className="h-8 w-8 animate-spin" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 p-6">
          <OrganizationGuard>
            <div className="max-w-7xl mx-auto space-y-8">
              {/* Hero Section */}
              <div className="bg-gradient-to-r from-primary/10 via-primary/5 to-background rounded-lg p-8 md:p-12">
                <div className="max-w-3xl">
                  <h1 className="text-4xl font-bold tracking-tight mb-4">
                    {t('providers:hero.title')}
                  </h1>
                  <p className="text-xl text-muted-foreground mb-6">
                    {t('providers:hero.subtitle', { count: providers.length })}
                  </p>
                  <div className="flex gap-3">
                    <Button size="lg" onClick={scrollToSearch}>
                      <Search className="h-5 w-5 mr-2" />
                      {t('providers:searchProvider')}
                    </Button>
                    <ProviderCrudDialog
                      mode="create"
                      onSuccess={loadData}
                      trigger={
                        <Button size="lg" variant="outline">
                          <Plus className="h-5 w-5 mr-2" />
                          {t('providers:addProvider')}
                        </Button>
                      }
                    />
                  </div>
                </div>
              </div>

              {/* Quick Search Card */}
              <Card ref={searchRef}>
                <CardContent className="p-6">
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <Select value={filterSpecialty} onValueChange={setFilterSpecialty}>
                      <SelectTrigger>
                        <SelectValue placeholder={t('providers:selectSpecialization')} />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">{t('providers:allCategories')}</SelectItem>
                        {uniqueSpecializations.map(spec => (
                          <SelectItem key={spec} value={spec}>{spec}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Select value={filterCategory} onValueChange={setFilterCategory}>
                      <SelectTrigger>
                        <SelectValue placeholder={t('providers:selectCategory')} />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">{t('providers:allCategories')}</SelectItem>
                        <SelectItem value="panel_1st_tier">Panel 1st Tier</SelectItem>
                        <SelectItem value="panel_2nd_tier">Panel 2nd Tier</SelectItem>
                      </SelectContent>
                    </Select>
                    <Button onClick={clearFilters} variant="outline" className="w-full">
                      {t('common:reset')}
                    </Button>
                    <Button className="w-full">
                      <Search className="h-4 w-4 mr-2" />
                      {t('common:search')}
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Featured Providers */}
              {featuredProviders.length > 0 && (
                <section>
                  <h2 className="text-2xl font-bold mb-4">{t('providers:featured')}</h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">">
                    {featuredProviders.map((provider) => (
                      <ProviderCard
                        key={provider.id}
                        provider={provider}
                        ratings={ratings.filter(r => r.anbieter_id === provider.id)}
                        benchmarks={benchmarks}
                        score={getProviderScore(provider.id)}
                        rank={getProviderRank(provider.id)}
                        onUpdate={loadData}
                      />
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
                      <p className="text-3xl font-bold">{providers.length}</p>
                      <p className="text-sm text-muted-foreground">{t('providers:stats.providersInPortal')}</p>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-6 flex items-center gap-4">
                    <div className="p-3 rounded-lg bg-primary/10">
                      <Briefcase className="h-8 w-8 text-primary" />
                    </div>
                    <div>
                      <p className="text-3xl font-bold">{uniqueSpecializations.length}</p>
                      <p className="text-sm text-muted-foreground">{t('providers:stats.specializationsCovered')}</p>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-6 flex items-center gap-4">
                    <div className="p-3 rounded-lg bg-primary/10">
                      <Star className="h-8 w-8 text-primary" />
                    </div>
                    <div>
                      <p className="text-3xl font-bold">{ratings.length}</p>
                      <p className="text-sm text-muted-foreground">{t('providers:stats.ratingsAvailable')}</p>
                    </div>
                  </CardContent>
                </Card>
              </section>

              {/* Browse by Specialization */}
              {uniqueSpecializations.length > 0 && (
                <section>
                  <h2 className="text-2xl font-bold mb-4">{t('providers:browseSpecializations')}</h2>
                  <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
                    {uniqueSpecializations.slice(0, 10).map(spec => (
                      <Card 
                        key={spec}
                        className="cursor-pointer hover:shadow-lg transition-shadow"
                        onClick={() => handleSpecializationClick(spec)}
                      >
                        <CardContent className="p-4 flex items-center gap-3">
                          <Briefcase className="h-5 w-5 text-primary flex-shrink-0" />
                          <span className="text-sm font-medium truncate">{spec}</span>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </section>
              )}

              {/* All Providers */}
              <section>
                <h2 className="text-2xl font-bold mb-4">{t('providers:allProviders')}</h2>
                {filteredProviders.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">">
                    {filteredProviders.map((provider) => (
                      <ProviderCard
                        key={provider.id}
                        provider={provider}
                        ratings={ratings.filter(r => r.anbieter_id === provider.id)}
                        benchmarks={benchmarks}
                        score={getProviderScore(provider.id)}
                        rank={getProviderRank(provider.id)}
                        onUpdate={loadData}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <p className="text-muted-foreground">
                      {t('providers:noProviders')}
                    </p>
                  </div>
                )}
              </section>
            </div>
          </OrganizationGuard>
        </main>
      </div>
    </div>
  );
};

export default ProviderOverview;
