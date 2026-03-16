import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { Search, SlidersHorizontal } from "lucide-react";
import { Header } from "@/components/layout/Header";
import { Sidebar } from "@/components/layout/Sidebar";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { LawFirmCard } from "@/components/lawfirms/LawFirmCard";
import { LawFirmService } from "@/services/lawFirmService";
import { LawFirmComplete, LawFirmSearchFilters } from "@/types/lawFirm";
import { Skeleton } from "@/components/ui/skeleton";
import { useTranslation } from "react-i18next";

export default function LawFirmSearch() {
  const { t } = useTranslation(['providers', 'common']);
  const [searchParams, setSearchParams] = useSearchParams();
  const [lawFirms, setLawFirms] = useState<LawFirmComplete[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("relevance");
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const [filters, setFilters] = useState<LawFirmSearchFilters>({
    practice_area: searchParams.get('practice_area') || undefined,
    location: searchParams.get('location') || undefined,
  });

  useEffect(() => {
    loadLawFirms();
  }, [filters]);

  const loadLawFirms = async () => {
    setLoading(true);
    try {
      const firms = await LawFirmService.getLawFirms(filters);
      setLawFirms(firms);
    } catch (error) {
      console.error('Error loading law firms:', error);
    } finally {
      setLoading(false);
    }
  };

  const removeFilter = (key: keyof LawFirmSearchFilters) => {
    const newFilters = { ...filters };
    delete newFilters[key];
    setFilters(newFilters);
    
    const params = new URLSearchParams(searchParams);
    params.delete(key);
    setSearchParams(params);
  };

  const activeFilters = Object.entries(filters).filter(([_, value]) => value !== undefined);

  return (
    <div className="min-h-screen flex w-full bg-background">
      <Sidebar />
      <div className="flex-1">
        <Header />
        <main className="p-6">
          {/* Breadcrumb */}
          <div className="text-sm text-muted-foreground mb-6">
            {t('providers:lawFirm.breadcrumbProfiles')}  &gt; {t('providers:lawFirm.breadcrumbSearch')}
          </div>

          {/* Search Bar & Active Filters */}
          <div className="space-y-4 mb-6">
            <div className="flex gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input 
                  placeholder={t('providers:lawFirm.searchFirm')}
                  className="pl-10"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <Button variant="outline">
                <SlidersHorizontal className="h-4 w-4 mr-2" />
                {t('common:filter')}
              </Button>
            </div>

            {/* Active Filters */}
            {activeFilters.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {activeFilters.map(([key, value]) => (
                  <Badge 
                    key={key} 
                    variant="secondary"
                    className="cursor-pointer"
                    onClick={() => removeFilter(key as keyof LawFirmSearchFilters)}
                  >
                    {key}: {value as string}
                    <span className="ml-2">×</span>
                  </Badge>
                ))}
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={() => {
                    setFilters({});
                    setSearchParams(new URLSearchParams());
                  }}
                >
                  {t('providers:lawFirm.resetAll')}
                </Button>
              </div>
            )}
          </div>

          {/* Results Header */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-4">
              <Badge variant="outline" className="px-3 py-1">
                {lawFirms.length} {t('providers:lawFirm.firmsFound')}
              </Badge>
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder={t('providers:lawFirm.sortBy')} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="relevance">{t('providers:lawFirm.relevance')}</SelectItem>
                  <SelectItem value="name">{t('providers:lawFirm.name')}</SelectItem>
                  <SelectItem value="size">{t('providers:size')}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Results Grid */}
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map(i => (
                <div key={i} className="space-y-3">
                  <Skeleton className="h-48 w-full" />
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-4 w-1/2" />
                </div>
              ))}
            </div>
          ) : lawFirms.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-lg text-muted-foreground mb-4">{t('providers:lawFirm.noFirmsFound')}</p>
              <p className="text-sm text-muted-foreground mb-6">
                {t('providers:lawFirm.adjustFilters')}
              </p>
              <Button onClick={() => {
                setFilters({});
                setSearchParams(new URLSearchParams());
              }}>
                {t('providers:lawFirm.resetFilters')}
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {lawFirms.map(firm => (
                <LawFirmCard key={firm.id} firm={firm} />
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
