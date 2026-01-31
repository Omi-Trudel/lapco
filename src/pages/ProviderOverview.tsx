import { useState, useEffect } from "react";
import { useTranslation } from 'react-i18next';
import { supabase } from "@/integrations/supabase/client";
import { Header } from "@/components/layout/Header";
import { Sidebar } from "@/components/layout/Sidebar";
import { OrganizationGuard } from "@/components/shared/OrganizationGuard";
import { ProviderCard } from "@/components/providers/ProviderCard";
import { FilterControls } from "@/components/providers/FilterControls";
import { ProviderCrudDialog } from "@/components/providers/ProviderCrudDialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Loader2, Plus } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { ProviderService } from "@/services/providerService";
import { Provider, Rating, Benchmark } from "@/types/provider";

const ProviderOverview = () => {
  const { t } = useTranslation(['providers', 'common']);
  const [providers, setProviders] = useState<Provider[]>([]);
  const [ratings, setRatings] = useState<Rating[]>([]);
  const [benchmarks, setBenchmarks] = useState<Benchmark[]>([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState<string>("score");
  const [filterSize, setFilterSize] = useState<string>("all");
  const [filterCategory, setFilterCategory] = useState<string>("all");
  const [filterSpecialty, setFilterSpecialty] = useState<string[]>([]);
  const [minAfa, setMinAfa] = useState<number>(0);
  const [criteriaWeights, setCriteriaWeights] = useState<Record<string, number>>({});

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      
      // Use ProviderService.getProviders() to load providers WITH RFP statistics
      console.log('🔄 DEBUG: Loading provider data in ProviderOverview...');
      
      // Load providers with RFP stats and other data separately
      const [providersData, ratingsData, benchmarksData, weightsMap] = await Promise.all([
        ProviderService.getProviders(), // This includes RFP stats
        ProviderService.getRatings(),
        ProviderService.getBenchmarks(),
        ProviderService.getRatingCriteria()
      ]);
      
      console.log('📦 DEBUG: Loaded providers data with RFP stats:', providersData);
      console.log('⭐ DEBUG: Loaded ratings data:', ratingsData);
      console.log('📊 DEBUG: Loaded benchmarks data:', benchmarksData);
      console.log('⚖️ DEBUG: Loaded criteria weights:', weightsMap);
      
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

  // Calculate scores for providers using ProviderService
  const getProviderScore = (providerId: string) => {
    return ProviderService.calculateProviderScore(providerId, ratings, criteriaWeights);
  };

  // Filter and sort providers
  const filteredProviders = providers
    .filter(provider => {
      if (filterSize && filterSize !== "all" && !provider.size_desc?.toLowerCase().includes(filterSize.toLowerCase())) {
        return false;
      }
      if (filterCategory && filterCategory !== "all" && provider.category !== filterCategory) {
        return false;
      }
      if (filterSpecialty.length > 0 && !provider.specialties.some(s => 
        filterSpecialty.some(filter => s.name.toLowerCase().includes(filter.toLowerCase()))
      )) {
        return false;
      }
      if (provider.afa_rate < minAfa) {
        return false;
      }
      return true;
    })
    .sort((a, b) => {
      if (sortBy === "score") {
        return getProviderScore(b.id) - getProviderScore(a.id);
      }
      if (sortBy === "name") {
        return a.name.localeCompare(b.name);
      }
      if (sortBy === "afa_rate") {
        return b.afa_rate - a.afa_rate;
      }
      return 0;
    });

  // Get ranking for provider using ProviderService
  const getProviderRank = (providerId: string) => {
    return ProviderService.getProviderRank(providerId, providers, ratings, criteriaWeights);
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
            <div className="max-w-6xl mx-auto space-y-6">
              {/* Header */}
              <div className="flex justify-between items-start">
                <div>
                  <h1 className="text-3xl font-bold tracking-tight mb-2">{t('providers:title')}</h1>
                  <p className="text-muted-foreground">
                    {t('providers:subtitle')}
                  </p>
                </div>
                <ProviderCrudDialog
                  mode="create"
                  onSuccess={loadData}
                  trigger={
                    <Button>
                      <Plus className="h-4 w-4 mr-2" />
                      {t('providers:addProvider')}
                    </Button>
                  }
                />
              </div>
              
              <div className="flex gap-2">
                <Badge variant="secondary">{filteredProviders.length} {t('providers:title')}</Badge>
                <Badge variant="outline">{ratings.length} Bewertungen</Badge>
              </div>

              {/* Filter Controls */}
              <FilterControls
                sortBy={sortBy}
                onSortChange={setSortBy}
                filterSize={filterSize}
                onFilterSizeChange={setFilterSize}
                filterCategory={filterCategory}
                onFilterCategoryChange={setFilterCategory}
                filterSpecialty={filterSpecialty}
                onFilterSpecialtyChange={setFilterSpecialty}
                minAfa={minAfa}
                onMinAfaChange={setMinAfa}
              />

              {/* Provider Cards */}
              <ScrollArea className="w-full">
                <div className="flex gap-6 pb-4" style={{ width: `${filteredProviders.length * 400}px` }}>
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
              </ScrollArea>

              {filteredProviders.length === 0 && (
                <div className="text-center py-12">
                  <p className="text-muted-foreground">
                    {t('providers:noProviders')}
                  </p>
                </div>
              )}
            </div>
          </OrganizationGuard>
        </main>
      </div>
    </div>
  );
};

export default ProviderOverview;