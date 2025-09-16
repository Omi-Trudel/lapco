import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { ChevronDown, X } from "lucide-react";

interface RateCardData {
  anbieter_id: string;
  anbieter_name: string;
  jurisdiction: string;
  seniority_level: string;
  matter_type: string;
  hourly_rate: number;
}

interface RateCardFiltersProps {
  rateData: RateCardData[];
  selectedMatterType: string;
  onMatterTypeChange: (value: string) => void;
  selectedJurisdiction: string;
  onJurisdictionChange: (value: string) => void;
  selectedSeniority: string;
  onSeniorityChange: (value: string) => void;
  selectedProviders: string[];
  onProvidersChange: (value: string[]) => void;
}

export const RateCardFilters = ({
  rateData,
  selectedMatterType,
  onMatterTypeChange,
  selectedJurisdiction,
  onJurisdictionChange,
  selectedSeniority,
  onSeniorityChange,
  selectedProviders,
  onProvidersChange
}: RateCardFiltersProps) => {
  const [matterTypes, setMatterTypes] = useState<string[]>([]);
  const [jurisdictions, setJurisdictions] = useState<string[]>([]);
  const [seniorityLevels, setSeniorityLevels] = useState<string[]>([]);
  const [providers, setProviders] = useState<{ id: string; name: string }[]>([]);

  useEffect(() => {
    if (rateData.length > 0) {
      // Extract unique values from rate data
      const uniqueMatterTypes = [...new Set(rateData.map(item => item.matter_type))].sort();
      const uniqueJurisdictions = [...new Set(rateData.map(item => item.jurisdiction))].sort();
      const uniqueSeniorityLevels = [...new Set(rateData.map(item => item.seniority_level))].sort();
      const uniqueProviders = [...new Set(rateData.map(item => ({ 
        id: item.anbieter_id, 
        name: item.anbieter_name 
      })))]
        .filter((provider, index, self) => 
          index === self.findIndex(p => p.id === provider.id)
        )
        .sort((a, b) => a.name.localeCompare(b.name));

      setMatterTypes(uniqueMatterTypes);
      setJurisdictions(uniqueJurisdictions);
      setSeniorityLevels(uniqueSeniorityLevels);
      setProviders(uniqueProviders);
    }
  }, [rateData]);

  const hasActiveFilters = 
    selectedMatterType !== "all" || 
    selectedJurisdiction !== "all" || 
    selectedSeniority !== "all" || 
    selectedProviders.length > 0;

  const clearFilters = () => {
    onMatterTypeChange("all");
    onJurisdictionChange("all");
    onSeniorityChange("all");
    onProvidersChange([]);
  };

  return (
    <Card>
      <CardContent className="p-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
          <div className="space-y-2">
            <Label className="text-sm">Rechtsgebiet:</Label>
            <Select value={selectedMatterType} onValueChange={onMatterTypeChange}>
              <SelectTrigger>
                <SelectValue placeholder="Rechtsgebiet wählen" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Alle Rechtsgebiete</SelectItem>
                {matterTypes.map((type) => (
                  <SelectItem key={type} value={type}>
                    {type}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label className="text-sm">Jurisdiction:</Label>
            <Select value={selectedJurisdiction} onValueChange={onJurisdictionChange}>
              <SelectTrigger>
                <SelectValue placeholder="Jurisdiction wählen" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Alle Jurisdictions</SelectItem>
                {jurisdictions.map((jurisdiction) => (
                  <SelectItem key={jurisdiction} value={jurisdiction}>
                    {jurisdiction}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label className="text-sm">Seniorität:</Label>
            <Select value={selectedSeniority} onValueChange={onSeniorityChange}>
              <SelectTrigger>
                <SelectValue placeholder="Seniorität wählen" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Alle Stufen</SelectItem>
                {seniorityLevels.map((level) => (
                  <SelectItem key={level} value={level}>
                    {level}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label className="text-sm">Anbieter:</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" className="w-full justify-between">
                  {selectedProviders.length === 0 
                    ? "Anbieter wählen" 
                    : `${selectedProviders.length} ausgewählt`}
                  <ChevronDown className="h-4 w-4 opacity-50" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-80 p-0" align="start">
                <div className="max-h-64 overflow-y-auto">
                  {providers.map((provider) => (
                    <div key={provider.id} className="flex items-center space-x-2 p-3 hover:bg-muted cursor-pointer">
                      <Checkbox
                        id={provider.id}
                        checked={selectedProviders.includes(provider.id)}
                        onCheckedChange={(checked) => {
                          if (checked) {
                            onProvidersChange([...selectedProviders, provider.id]);
                          } else {
                            onProvidersChange(selectedProviders.filter(id => id !== provider.id));
                          }
                        }}
                      />
                      <Label htmlFor={provider.id} className="text-sm cursor-pointer">
                        {provider.name}
                      </Label>
                    </div>
                  ))}
                </div>
              </PopoverContent>
            </Popover>
          </div>
        </div>

        {hasActiveFilters && (
          <div className="flex items-center justify-between pt-4 border-t">
            <div className="flex gap-2 flex-wrap">
              <span className="text-sm text-muted-foreground">Aktive Filter:</span>
              {selectedMatterType !== "all" && (
                <Badge variant="secondary" className="text-xs">
                  Rechtsgebiet: {selectedMatterType}
                </Badge>
              )}
              {selectedJurisdiction !== "all" && (
                <Badge variant="secondary" className="text-xs">
                  Jurisdiction: {selectedJurisdiction}
                </Badge>
              )}
              {selectedSeniority !== "all" && (
                <Badge variant="secondary" className="text-xs">
                  Seniorität: {selectedSeniority}
                </Badge>
              )}
              {selectedProviders.length > 0 && (
                <Badge variant="secondary" className="text-xs">
                  {selectedProviders.length} Anbieter
                </Badge>
              )}
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={clearFilters}
              className="text-muted-foreground hover:text-foreground"
            >
              <X className="h-4 w-4 mr-1" />
              Filter zurücksetzen
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
};