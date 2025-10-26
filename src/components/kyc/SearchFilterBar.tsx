import { Search, Filter, Grid, List, X } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuCheckboxItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import type { KYCDocumentFilters, KYCVisibilityLevel, KYCLanguage } from '@/types/kyc';
import { VISIBILITY_LABELS, LANGUAGE_LABELS } from '@/types/kyc';

interface SearchFilterBarProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  filters: KYCDocumentFilters;
  onFiltersChange: (filters: KYCDocumentFilters) => void;
  viewMode: 'grid' | 'list';
  onViewModeChange: (mode: 'grid' | 'list') => void;
}

export function SearchFilterBar({
  searchQuery,
  onSearchChange,
  filters,
  onFiltersChange,
  viewMode,
  onViewModeChange
}: SearchFilterBarProps) {
  const activeFilterCount = Object.values(filters).filter(v => v !== undefined).length;

  const clearFilters = () => {
    onFiltersChange({});
    onSearchChange('');
  };

  return (
    <div className="px-6 py-4 border-t">
      <div className="flex items-center gap-4">
        {/* Search */}
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Dokumente durchsuchen..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Filters Dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" className="relative">
              <Filter className="w-4 h-4 mr-2" />
              Filter
              {activeFilterCount > 0 && (
                <Badge variant="destructive" className="ml-2 px-1.5 min-w-[1.25rem] h-5">
                  {activeFilterCount}
                </Badge>
              )}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>Sichtbarkeit</DropdownMenuLabel>
            {Object.entries(VISIBILITY_LABELS).map(([key, label]) => (
              <DropdownMenuCheckboxItem
                key={key}
                checked={filters.visibility_level === key}
                onCheckedChange={(checked) =>
                  onFiltersChange({
                    ...filters,
                    visibility_level: checked ? key as KYCVisibilityLevel : undefined
                  })
                }
              >
                {label}
              </DropdownMenuCheckboxItem>
            ))}

            <DropdownMenuSeparator />
            <DropdownMenuLabel>Sprache</DropdownMenuLabel>
            {Object.entries(LANGUAGE_LABELS).map(([key, label]) => (
              <DropdownMenuCheckboxItem
                key={key}
                checked={filters.language === key}
                onCheckedChange={(checked) =>
                  onFiltersChange({
                    ...filters,
                    language: checked ? key as KYCLanguage : undefined
                  })
                }
              >
                {label}
              </DropdownMenuCheckboxItem>
            ))}

            <DropdownMenuSeparator />
            <DropdownMenuCheckboxItem
              checked={filters.mandatory_only || false}
              onCheckedChange={(checked) =>
                onFiltersChange({
                  ...filters,
                  mandatory_only: checked
                })
              }
            >
              Nur Pflichtdokumente
            </DropdownMenuCheckboxItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Clear Filters */}
        {(activeFilterCount > 0 || searchQuery) && (
          <Button variant="ghost" size="sm" onClick={clearFilters}>
            <X className="w-4 h-4 mr-2" />
            Zurücksetzen
          </Button>
        )}

        {/* View Mode Toggle */}
        <div className="flex border rounded-lg">
          <Button
            variant={viewMode === 'grid' ? 'secondary' : 'ghost'}
            size="sm"
            className="rounded-r-none"
            onClick={() => onViewModeChange('grid')}
          >
            <Grid className="w-4 h-4" />
          </Button>
          <Button
            variant={viewMode === 'list' ? 'secondary' : 'ghost'}
            size="sm"
            className="rounded-l-none border-l"
            onClick={() => onViewModeChange('list')}
          >
            <List className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
