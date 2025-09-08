import { useState, useEffect } from "react";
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

interface Provider {
  id: string;
  name: string;
  logo_url?: string;
  description?: string;
  size_desc?: string;
  category?: any;
  specialties: any; // JSON from Supabase
  afa_rate: number;
  mandate_count: number;
  ansprechpartner?: string;
}

interface Rating {
  id: string;
  anbieter_id: string;
  category: string;
  stars: number;
  comment?: string;
}

interface Benchmark {
  category: string;
  average_stars: number;
  peer_group_avg?: number;
}

const ProviderOverview = () => {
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
      
      // Load providers
      const { data: providersData, error: providersError } = await supabase
        .from('anbieter')
        .select('id, name, logo_url, description, size_desc, category, specialties, afa_rate, mandate_count, ansprechpartner');
      
      if (providersError) throw providersError;

      // Load ratings
      const { data: ratingsData, error: ratingsError } = await supabase
        .from('bewertungen')
        .select('*');
      
      if (ratingsError) throw ratingsError;

      // Load benchmarks
      const { data: benchmarksData, error: benchmarksError } = await supabase
        .from('benchmark')
        .select('*');
      
      if (benchmarksError) throw benchmarksError;

      // Load criteria weights
      const { data: criteriaData, error: criteriaError } = await supabase
        .from('rating_criteria')
        .select('name, weight')
        .eq('is_active', true);
      
      if (criteriaError) throw criteriaError;

      // Create weights map
      const weightsMap: Record<string, number> = {};
      (criteriaData || []).forEach(criteria => {
        weightsMap[criteria.name] = criteria.weight;
      });

      // Transform provider data to handle JSON specialties
      const transformedProviders = (providersData || []).map(provider => ({
        ...provider,
        specialties: Array.isArray(provider.specialties) ? provider.specialties : []
      }));
      
      setProviders(transformedProviders);
      setRatings(ratingsData || []);
      setBenchmarks(benchmarksData || []);
      setCriteriaWeights(weightsMap);
    } catch (error) {
      console.error('Error loading data:', error);
      toast({
        title: "Fehler beim Laden der Daten",
        description: "Die Anbieterübersicht konnte nicht geladen werden.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  // Calculate scores for providers using dynamic criteria weights
  const getProviderScore = (providerId: string) => {
    const providerRatings = ratings.filter(r => r.anbieter_id === providerId);
    if (providerRatings.length === 0) return 0;

    let totalScore = 0;
    let totalWeight = 0;

    providerRatings.forEach(rating => {
      const weight = criteriaWeights[rating.category] || 0;
      totalScore += rating.stars * weight;
      totalWeight += weight;
    });

    return totalWeight > 0 ? totalScore / totalWeight : 0;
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
        filterSpecialty.some(filter => s.toLowerCase().includes(filter.toLowerCase()))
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

  // Get ranking for provider
  const getProviderRank = (providerId: string) => {
    const sortedByScore = [...providers].sort((a, b) => 
      getProviderScore(b.id) - getProviderScore(a.id)
    );
    return sortedByScore.findIndex(p => p.id === providerId) + 1;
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
                  <h1 className="text-3xl font-bold tracking-tight mb-2">Anbieterübersicht</h1>
                  <p className="text-muted-foreground">
                    Vergleichen Sie Kanzleiprofile mit Bewertungsmatrix und Benchmarking
                  </p>
                </div>
                <ProviderCrudDialog
                  mode="create"
                  onSuccess={loadData}
                  trigger={
                    <Button>
                      <Plus className="h-4 w-4 mr-2" />
                      Neuer Anbieter
                    </Button>
                  }
                />
              </div>
              
              <div className="flex gap-2">
                <Badge variant="secondary">{filteredProviders.length} Anbieter</Badge>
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
                    Keine Anbieter gefunden, die Ihren Filterkriterien entsprechen.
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