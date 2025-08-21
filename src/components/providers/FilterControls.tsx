import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Filter, SortAsc, X } from "lucide-react";

interface FilterControlsProps {
  sortBy: string;
  onSortChange: (value: string) => void;
  filterSize: string;
  onFilterSizeChange: (value: string) => void;
  filterSpecialty: string;
  onFilterSpecialtyChange: (value: string) => void;
  minAfa: number;
  onMinAfaChange: (value: number) => void;
}

export const FilterControls = ({
  sortBy,
  onSortChange,
  filterSize,
  onFilterSizeChange,
  filterSpecialty,
  onFilterSpecialtyChange,
  minAfa,
  onMinAfaChange
}: FilterControlsProps) => {
  const hasActiveFilters = filterSize || filterSpecialty || minAfa > 0;

  const clearFilters = () => {
    onFilterSizeChange("");
    onFilterSpecialtyChange("");
    onMinAfaChange(0);
  };

  return (
    <Card className="mb-6">
      <CardContent className="p-4">
        <div className="flex items-center gap-4 flex-wrap">
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm font-medium">Filter & Sortierung</span>
          </div>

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
            <Label htmlFor="size-filter" className="text-sm">Größe:</Label>
            <Input
              id="size-filter"
              placeholder="z.B. Boutique, Global..."
              value={filterSize}
              onChange={(e) => onFilterSizeChange(e.target.value)}
              className="w-48"
            />
          </div>

          <div className="flex items-center gap-2">
            <Label htmlFor="specialty-filter" className="text-sm">Spezialisierung:</Label>
            <Input
              id="specialty-filter"
              placeholder="z.B. M&A, Tech..."
              value={filterSpecialty}
              onChange={(e) => onFilterSpecialtyChange(e.target.value)}
              className="w-48"
            />
          </div>

          <div className="flex items-center gap-2">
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

        {hasActiveFilters && (
          <div className="flex gap-2 mt-3 pt-3 border-t">
            <span className="text-sm text-muted-foreground">Aktive Filter:</span>
            {filterSize && (
              <Badge variant="secondary" className="text-xs">
                Größe: {filterSize}
              </Badge>
            )}
            {filterSpecialty && (
              <Badge variant="secondary" className="text-xs">
                Spezialisierung: {filterSpecialty}
              </Badge>
            )}
            {minAfa > 0 && (
              <Badge variant="secondary" className="text-xs">
                AFA: ≥{minAfa}%
              </Badge>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
};