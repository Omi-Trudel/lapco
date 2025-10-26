import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Checkbox } from "@/components/ui/checkbox";
import { Filter, SortAsc, X, ChevronDown, CreditCard } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

interface FilterControlsProps {
  sortBy: string;
  onSortChange: (value: string) => void;
  filterSize: string;
  onFilterSizeChange: (value: string) => void;
  filterCategory: string;
  onFilterCategoryChange: (value: string) => void;
  filterSpecialty: string[];
  onFilterSpecialtyChange: (value: string[]) => void;
  minAfa: number;
  onMinAfaChange: (value: number) => void;
  filterPreferredOnly?: boolean;
  onFilterPreferredChange?: (value: boolean) => void;
  filterRiskRating?: string;
  onFilterRiskRatingChange?: (value: string) => void;
  minAvgRating?: number;
  onMinAvgRatingChange?: (value: number) => void;
}

export const FilterControls = ({
  sortBy,
  onSortChange,
  filterSize,
  onFilterSizeChange,
  filterCategory,
  onFilterCategoryChange,
  filterSpecialty,
  onFilterSpecialtyChange,
  minAfa,
  onMinAfaChange,
  filterPreferredOnly,
  onFilterPreferredChange,
  filterRiskRating,
  onFilterRiskRatingChange,
  minAvgRating,
  onMinAvgRatingChange
}: FilterControlsProps) => {
  const navigate = useNavigate();
  const [sizeCategories, setSizeCategories] = useState<string[]>([]);
  const [availableCategories, setAvailableCategories] = useState<string[]>([]);
  const [availableSpecialties, setAvailableSpecialties] = useState<string[]>([]);
  
  useEffect(() => {
    loadSizeCategories();
    loadCategories();
    loadSpecialties();
  }, []);

  const loadSizeCategories = async () => {
    try {
      const { data, error } = await supabase
        .from('size_categories')
        .select('name')
        .eq('is_active', true)
        .order('display_order');

      if (error) throw error;
      setSizeCategories(data?.map(s => s.name) || []);
    } catch (error) {
      console.error('Error loading size categories:', error);
    }
  };

  const loadCategories = async () => {
    try {
      const { data, error } = await supabase
        .from('anbieter')
        .select('category');

      if (error) throw error;
      
      // Extract unique categories from all providers
      const allCategories = new Set<string>();
      (data || []).forEach(provider => {
        if (provider.category && typeof provider.category === 'string') {
          allCategories.add(provider.category.trim());
        }
      });
      
      setAvailableCategories(Array.from(allCategories).sort());
    } catch (error) {
      console.error('Error loading categories:', error);
    }
  };

  const loadSpecialties = async () => {
    try {
      const { data, error } = await supabase
        .from('anbieter')
        .select('specialties');

      if (error) throw error;
      
      // Extract unique specialties from all providers
      const allSpecialties = new Set<string>();
      (data || []).forEach(provider => {
        if (Array.isArray(provider.specialties)) {
          provider.specialties.forEach(specialty => {
            if (specialty && typeof specialty === 'string') {
              allSpecialties.add(specialty.trim());
            }
          });
        }
      });
      
      setAvailableSpecialties(Array.from(allSpecialties).sort());
    } catch (error) {
      console.error('Error loading specialties:', error);
    }
  };

  const hasActiveFilters = (filterSize && filterSize !== "all") || 
    (filterCategory && filterCategory !== "all") || 
    filterSpecialty.length > 0 || 
    minAfa > 0 ||
    filterPreferredOnly ||
    (filterRiskRating && filterRiskRating !== 'all') ||
    (minAvgRating && minAvgRating > 0);

  const clearFilters = () => {
    onFilterSizeChange("all");
    onFilterCategoryChange("all");
    onFilterSpecialtyChange([]);
    onMinAfaChange(0);
    if (onFilterPreferredChange) onFilterPreferredChange(false);
    if (onFilterRiskRatingChange) onFilterRiskRatingChange('all');
    if (onMinAvgRatingChange) onMinAvgRatingChange(0);
  };

  return (
    <Card className="mb-6">
      <CardContent className="p-4">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-4 flex-wrap">

          <div className="flex items-center gap-2">
            <SortAsc className="h-4 w-4 text-muted-foreground" />
            <Label htmlFor="sort" className="text-sm">Sortieren nach:</Label>
            <Select value={sortBy} onValueChange={onSortChange}>
              <SelectTrigger className="w-48" id="sort">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-background border shadow-lg z-50">
                <SelectItem value="score">Gesamtscore</SelectItem>
                <SelectItem value="name">Name</SelectItem>
                <SelectItem value="afa_rate">AFA-Quote</SelectItem>
                <SelectItem value="Operative Effizienz">Operative Effizienz</SelectItem>
                <SelectItem value="Rechtliche Kompetenz">Rechtliche Kompetenz</SelectItem>
                <SelectItem value="Value for Money">Value for Money</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center gap-2">
            <Label htmlFor="category-filter" className="text-sm">Kategorie:</Label>
            <Select value={filterCategory} onValueChange={onFilterCategoryChange}>
              <SelectTrigger className="w-48" id="category-filter">
                <SelectValue placeholder="Kategorie auswählen" />
              </SelectTrigger>
              <SelectContent className="bg-background border shadow-lg z-50">
                <SelectItem value="all">Alle Kategorien</SelectItem>
                {availableCategories.map((category) => (
                  <SelectItem key={category} value={category}>
                    {category}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>


          <div className="flex items-center gap-2">
            <Label className="text-sm">Spezialisierung:</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" className="w-48 justify-between">
                  {filterSpecialty.length === 0 
                    ? "Bitte wählen" 
                    : `${filterSpecialty.length} ausgewählt`}
                  <ChevronDown className="h-4 w-4 opacity-50" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-48 p-0" align="start">
                <div className="max-h-64 overflow-y-auto">
                  {availableSpecialties.map((specialty) => (
                    <div key={specialty} className="flex items-center space-x-2 p-3 hover:bg-muted cursor-pointer">
                      <Checkbox
                        id={specialty}
                        checked={filterSpecialty.includes(specialty)}
                        onCheckedChange={(checked) => {
                          if (checked) {
                            onFilterSpecialtyChange([...filterSpecialty, specialty]);
                          } else {
                            onFilterSpecialtyChange(filterSpecialty.filter(s => s !== specialty));
                          }
                        }}
                      />
                      <Label htmlFor={specialty} className="text-sm cursor-pointer">
                        {specialty}
                      </Label>
                    </div>
                  ))}
                </div>
              </PopoverContent>
            </Popover>
          </div>

          <div className="flex items-center gap-2 hidden">
            <Label htmlFor="afa-filter" className="text-sm">Min. AFA-Quote:</Label>
            <Input
              id="afa-filter"
              type="number"
              min="0"
              max="100"
              placeholder="0"
              value={minAfa || ""}
              onChange={(e) => onMinAfaChange(Number(e.target.value) || 0)}
              className="w-24"
            />
            <span className="text-sm text-muted-foreground">%</span>
          </div>

          {/* SRM Filters */}
          {onFilterPreferredChange && (
            <div className="flex items-center space-x-2">
              <Checkbox
                id="preferred-filter"
                checked={filterPreferredOnly || false}
                onCheckedChange={(checked) => onFilterPreferredChange(!!checked)}
              />
              <Label htmlFor="preferred-filter" className="text-sm cursor-pointer">
                Nur bevorzugte Lieferanten
              </Label>
            </div>
          )}

          {onFilterRiskRatingChange && (
            <div className="flex items-center gap-2">
              <Label htmlFor="risk-filter" className="text-sm">Risikobewertung:</Label>
              <Select value={filterRiskRating || 'all'} onValueChange={onFilterRiskRatingChange}>
                <SelectTrigger id="risk-filter" className="w-32">
                  <SelectValue placeholder="Alle" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Alle</SelectItem>
                  <SelectItem value="low">Niedrig</SelectItem>
                  <SelectItem value="medium">Mittel</SelectItem>
                  <SelectItem value="high">Hoch</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}

          {onMinAvgRatingChange && (
            <div className="flex items-center gap-2">
              <Label htmlFor="rating-filter" className="text-sm">Min. Bewertung:</Label>
              <Select 
                value={(minAvgRating || 0).toString()} 
                onValueChange={(v) => onMinAvgRatingChange(Number(v))}
              >
                <SelectTrigger id="rating-filter" className="w-24">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="0">Alle</SelectItem>
                  <SelectItem value="3">3+ ⭐</SelectItem>
                  <SelectItem value="3.5">3.5+ ⭐</SelectItem>
                  <SelectItem value="4">4+ ⭐</SelectItem>
                  <SelectItem value="4.5">4.5+ ⭐</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}

          {hasActiveFilters && (
            <Button
              variant="ghost"
              size="sm"
              onClick={clearFilters}
              className="text-muted-foreground hover:text-foreground"
            >
              <X className="h-4 w-4 mr-1" />
              Filter zurücksetzen
            </Button>
          )}
          </div>

          <Button
            variant="default"
            onClick={() => navigate('/rate-cards')}
            className="flex items-center gap-2"
          >
            <CreditCard className="h-4 w-4" />
            Rate Cards
          </Button>
        </div>

        {hasActiveFilters && (
          <div className="flex gap-2 mt-3 pt-3 border-t">
            <span className="text-sm text-muted-foreground">Aktive Filter:</span>
            {filterCategory && filterCategory !== "all" && (
              <Badge variant="secondary" className="text-xs">
                Kategorie: {filterCategory}
              </Badge>
            )}
            {filterSize && filterSize !== "all" && (
              <Badge variant="secondary" className="text-xs">
                Größe: {filterSize}
              </Badge>
            )}
            {filterSpecialty.length > 0 && (
              <div className="flex gap-1 flex-wrap">
                {filterSpecialty.map(specialty => (
                  <Badge key={specialty} variant="secondary" className="text-xs">
                    {specialty}
                  </Badge>
                ))}
              </div>
            )}
            {minAfa > 0 && (
              <Badge variant="secondary" className="text-xs">
                Min. AFA: {minAfa}%
              </Badge>
            )}
            {filterPreferredOnly && (
              <Badge variant="default" className="text-xs">
                Bevorzugte Lieferanten
              </Badge>
            )}
            {filterRiskRating && filterRiskRating !== 'all' && (
              <Badge variant="secondary" className="text-xs">
                Risiko: {filterRiskRating === 'low' ? 'Niedrig' : filterRiskRating === 'medium' ? 'Mittel' : 'Hoch'}
              </Badge>
            )}
            {minAvgRating && minAvgRating > 0 && (
              <Badge variant="secondary" className="text-xs">
                Min. Bewertung: {minAvgRating}+ ⭐
              </Badge>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
};