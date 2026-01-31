import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { ProviderCard } from "@/components/providers/ProviderCard";
import { FilterControls } from "@/components/providers/FilterControls";
import { Loader2 } from "lucide-react";
import { toast } from "@/hooks/use-toast";

interface Provider {
  id: string;
  name: string;
  logo_url?: string;
  description?: string;
  size_desc?: string;
  category?: any;
  specialties: any;
  afa_rate: number;
  mandate_count: number;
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

interface BidderConsoleProps {
  auctionData: any;
}

export function BidderConsole({ auctionData }: BidderConsoleProps) {
  const { t } = useTranslation(['auctions', 'common']);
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
  const [selectedAnbieter, setSelectedAnbieter] = useState<string[]>([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      
      // Load providers
      const { data: providersData, error: providersError } = await supabase
        .from('anbieter')
        .select('id, name, logo_url, description, size_desc, category, specialties, afa_rate, mandate_count');
      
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
        title: t('auctions:bidderConsole.loadError'),
        description: t('auctions:bidderConsole.loadErrorDesc'),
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

  const handleAnbieterSelection = (anbieterId: string, checked: boolean) => {
    if (checked) {
      setSelectedAnbieter(prev => [...prev, anbieterId]);
    } else {
      setSelectedAnbieter(prev => prev.filter(id => id !== anbieterId));
    }
    
    const selectedProvider = providers.find(p => p.id === anbieterId);
    toast({
      title: checked ? t('auctions:bidderConsole.providerAdded') : t('auctions:bidderConsole.providerRemoved'),
      description: checked 
        ? t('auctions:bidderConsole.addedToAuction', { name: selectedProvider?.name })
        : t('auctions:bidderConsole.removedFromAuction', { name: selectedProvider?.name }),
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="mb-8">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold tracking-tight mb-2">{t('auctions:bidderConsole.title')}</h1>
            <p className="text-muted-foreground">
              {t('auctions:bidderConsole.subtitle')}
            </p>
          </div>
        </div>
        <div className="flex gap-2 mt-4">
          <Badge variant="secondary">{filteredProviders.length} {t('auctions:bidderConsole.providers')}</Badge>
          <Badge variant="outline">{ratings.length} {t('auctions:bidderConsole.ratings')}</Badge>
          {selectedAnbieter.length > 0 && (
            <Badge variant="default">
              {t('auctions:bidderConsole.providersSelected', { count: selectedAnbieter.length })}
            </Badge>
          )}
        </div>
      </div>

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

      <div className="space-y-4">
        <ScrollArea className="w-full">
          <div className="flex gap-6 pb-4" style={{ width: `${filteredProviders.length * 400}px` }}>
            {filteredProviders.map((provider) => (
              <div key={provider.id} className="relative">
                <div className="absolute top-4 right-4 z-10">
                  <Checkbox
                    id={provider.id}
                    checked={selectedAnbieter.includes(provider.id)}
                    onCheckedChange={(checked) => handleAnbieterSelection(provider.id, checked as boolean)}
                    className="h-6 w-6 border-2 border-primary bg-background"
                  />
                </div>
                <Label htmlFor={provider.id} className="cursor-pointer block">
                  <ProviderCard
                    provider={provider}
                    ratings={ratings.filter(r => r.anbieter_id === provider.id)}
                    benchmarks={benchmarks}
                    score={getProviderScore(provider.id)}
                    rank={getProviderRank(provider.id)}
                  />
                </Label>
              </div>
            ))}
          </div>
        </ScrollArea>
      </div>

      {filteredProviders.length === 0 && (
        <div className="text-center py-12">
          <p className="text-muted-foreground">
            {t('auctions:bidderConsole.noProvidersMatchingFilter')}
          </p>
        </div>
      )}

      {selectedAnbieter.length > 0 && (
        <Card className="border-primary">
          <CardHeader>
            <CardTitle>{t('auctions:bidderConsole.confirmSelection')}</CardTitle>
            <CardDescription>
              {t('auctions:bidderConsole.confirmSelectionDesc', { count: selectedAnbieter.length })}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {selectedAnbieter.map((anbieterId) => {
                const provider = providers.find(p => p.id === anbieterId);
                return (
                  <div key={anbieterId} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                    <div>
                      <p className="font-medium">{provider?.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {t('auctions:bidderConsole.score')}: {getProviderScore(anbieterId).toFixed(1)} | 
                        {t('auctions:bidderConsole.rank')}: #{getProviderRank(anbieterId)}
                      </p>
                    </div>
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => handleAnbieterSelection(anbieterId, false)}
                    >
                      {t('auctions:bidderConsole.remove')}
                    </Button>
                  </div>
                );
              })}
              <Button variant="professional" className="w-full">
                {t('auctions:bidderConsole.addProvidersToAuction', { count: selectedAnbieter.length })}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
