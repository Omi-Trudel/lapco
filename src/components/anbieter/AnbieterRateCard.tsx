import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Plus, Calculator, Filter, Save } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { formatGermanCurrency, parseGermanCurrency } from '@/utils/currencyUtils';
import { Database } from '@/integrations/supabase/types';

interface AnbieterRateCardProps {
  anbieter: {
    id: string;
    name: string;
  };
}

const seniorityLevels = [
  { key: 'equity_partner', label: 'Equity Partner', defaultRate: 1000 },
  { key: 'partner', label: 'Partner', defaultRate: 750 },
  { key: 'counsel', label: 'Counsel', defaultRate: 600 },
  { key: 'associate_8', label: 'Associate 8', defaultRate: 400 },
  { key: 'associate_7', label: 'Associate 7', defaultRate: 375 },
  { key: 'associate_6', label: 'Associate 6', defaultRate: 350 },
  { key: 'associate_5', label: 'Associate 5', defaultRate: 325 },
  { key: 'associate_4', label: 'Associate 4', defaultRate: 300 },
  { key: 'associate_3', label: 'Associate 3', defaultRate: 275 },
  { key: 'associate_2', label: 'Associate 2', defaultRate: 250 },
  { key: 'associate_1', label: 'Associate 1', defaultRate: 225 }
];

const europeanCountries = [
  'Deutschland', 'Österreich', 'Schweiz', 'Frankreich', 'Italien', 'Spanien',
  'Niederlande', 'Belgien', 'Polen', 'Tschechien', 'Ungarn', 'Slowakei',
  'Slowenien', 'Kroatien', 'Rumänien', 'Bulgarien', 'Griechenland',
  'Portugal', 'Irland', 'Dänemark', 'Schweden', 'Norwegen', 'Finnland',
  'Island', 'Luxemburg', 'Malta', 'Zypern', 'Estland', 'Lettland', 'Litauen'
];

type EuropeanCountry = 'Deutschland' | 'Österreich' | 'Schweiz' | 'Frankreich' | 'Italien' | 'Spanien' |
  'Niederlande' | 'Belgien' | 'Polen' | 'Tschechien' | 'Ungarn' | 'Slowakei' |
  'Slowenien' | 'Kroatien' | 'Rumänien' | 'Bulgarien' | 'Griechenland' |
  'Portugal' | 'Irland' | 'Dänemark' | 'Schweden' | 'Norwegen' | 'Finnland' |
  'Island' | 'Luxemburg' | 'Malta' | 'Zypern' | 'Estland' | 'Lettland' | 'Litauen';

type SeniorityLevel = 'Equity Partner' | 'Partner' | 'Counsel' | 'Associate 8' | 'Associate 7' | 
  'Associate 6' | 'Associate 5' | 'Associate 4' | 'Associate 3' | 'Associate 2' | 'Associate 1';

interface RateData {
  id?: string;
  anbieter_id: string;
  matter_type: string;
  jurisdiction: EuropeanCountry;
  seniority_level: Database['public']['Enums']['seniority_level'];
  hourly_rate: number;
}

interface ColumnConfig {
  matter_type: string;
  jurisdiction: EuropeanCountry;
}

export function AnbieterRateCard({ anbieter }: AnbieterRateCardProps) {
  const [selectedAnbieter, setSelectedAnbieter] = useState(anbieter.id);
  const [selectedMatterType, setSelectedMatterType] = useState('');
  const [selectedJurisdiction, setSelectedJurisdiction] = useState('');
  const [selectedSeniorityFilter, setSelectedSeniorityFilter] = useState('');
  const [columns, setColumns] = useState<ColumnConfig[]>([]);
  const [rateData, setRateData] = useState<Record<string, number>>({});
  const [hasChanges, setHasChanges] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch all anbieter for dropdown
  const { data: allAnbieter } = useQuery({
    queryKey: ['all-anbieter'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('anbieter')
        .select('id, name')
        .order('name');
      
      if (error) throw error;
      return data;
    },
  });

  // Fetch matter types
  const { data: matterTypes } = useQuery({
    queryKey: ['matter-types'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('matter_types')
        .select('matter_type')
        .order('matter_type');
      
      if (error) throw error;
      return data.map(mt => mt.matter_type);
    },
  });

  // Fetch rate data
  const { data: rates, isLoading } = useQuery({
    queryKey: ['anbieter-rates', selectedAnbieter],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('anbieter_rate_cards')
        .select('*')
        .eq('anbieter_id', selectedAnbieter);
      
      if (error) throw error;
      return data as RateData[];
    },
    enabled: !!selectedAnbieter,
  });

  // Process rate data into table format
  useEffect(() => {
    if (rates) {
      const newRateData: Record<string, number> = {};
      const newColumns: ColumnConfig[] = [];
      
      rates.forEach(rate => {
        const key = `${rate.seniority_level}_${rate.matter_type}_${rate.jurisdiction}`;
        newRateData[key] = rate.hourly_rate;
        
        const columnKey = `${rate.matter_type}_${rate.jurisdiction}`;
        if (!newColumns.some(col => `${col.matter_type}_${col.jurisdiction}` === columnKey)) {
          newColumns.push({
            matter_type: rate.matter_type,
            jurisdiction: rate.jurisdiction as EuropeanCountry
          });
        }
      });
      
      setRateData(newRateData);
      setColumns(newColumns);
      setHasChanges(false);
    }
  }, [rates]);

  // Add new column
  const addColumn = () => {
    if (!selectedMatterType || !selectedJurisdiction) {
      toast({
        title: "Fehlende Auswahl",
        description: "Bitte wählen Sie Mandatstyp und Jurisdiction aus.",
        variant: "destructive",
      });
      return;
    }

    const columnExists = columns.some(
      col => col.matter_type === selectedMatterType && col.jurisdiction === selectedJurisdiction
    );

    if (columnExists) {
      toast({
        title: "Spalte existiert bereits",
        description: "Diese Kombination wurde bereits hinzugefügt.",
        variant: "destructive",
      });
      return;
    }

    setColumns([...columns, {
      matter_type: selectedMatterType,
      jurisdiction: selectedJurisdiction as EuropeanCountry
    }]);
    setSelectedMatterType('');
    setSelectedJurisdiction('');
  };

  // Update rate
  const updateRate = (seniorityLevel: Database['public']['Enums']['seniority_level'], matterType: string, jurisdiction: EuropeanCountry, value: string) => {
    const numericValue = parseGermanCurrency(value);
    const key = `${seniorityLevel}_${matterType}_${jurisdiction}`;
    
    if (numericValue !== null) {
      setRateData(prev => ({ ...prev, [key]: numericValue }));
    } else {
      setRateData(prev => {
        const newData = { ...prev };
        delete newData[key];
        return newData;
      });
    }
    setHasChanges(true);
  };

  // Save rates mutation
  const saveRatesMutation = useMutation({
    mutationFn: async () => {
      // Prepare data for upsert
      const ratesToSave: Omit<RateData, 'id'>[] = [];
      
      columns.forEach(column => {
        seniorityLevels.forEach(level => {
          const key = `${level.label}_${column.matter_type}_${column.jurisdiction}`;
          const rate = rateData[key];
          
          if (rate && rate > 0) {
            ratesToSave.push({
              anbieter_id: selectedAnbieter,
              matter_type: column.matter_type,
              jurisdiction: column.jurisdiction,
              seniority_level: level.label as Database['public']['Enums']['seniority_level'],
              hourly_rate: rate,
            });
          }
        });
      });

      // Delete existing rates for this anbieter
      const { error: deleteError } = await supabase
        .from('anbieter_rate_cards')
        .delete()
        .eq('anbieter_id', selectedAnbieter);
      
      if (deleteError) throw deleteError;

      // Insert new rates
      if (ratesToSave.length > 0) {
        const { error: insertError } = await supabase
          .from('anbieter_rate_cards')
          .insert(ratesToSave);
        
        if (insertError) throw insertError;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['anbieter-rates', selectedAnbieter] });
      setHasChanges(false);
      toast({
        title: "Stundensätze gespeichert",
        description: "Die Rate Card wurde erfolgreich aktualisiert.",
      });
    },
    onError: (error) => {
      console.error('Error saving rates:', error);
      toast({
        title: "Fehler",
        description: "Die Stundensätze konnten nicht gespeichert werden.",
        variant: "destructive",
      });
    },
  });

  // Filter seniority levels
  const filteredSeniorityLevels = selectedSeniorityFilter && selectedSeniorityFilter !== 'all'
    ? seniorityLevels.filter(level => level.label === selectedSeniorityFilter)
    : seniorityLevels;

  if (isLoading) {
    return (
      <Card>
        <CardContent className="pt-6">
          <LoadingSpinner />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Calculator className="h-5 w-5" />
            Rate Card
          </CardTitle>
          {hasChanges && (
            <Button 
              onClick={() => saveRatesMutation.mutate()}
              disabled={saveRatesMutation.isPending}
            >
              <Save className="mr-2 h-4 w-4" />
              {saveRatesMutation.isPending ? 'Speichern...' : 'Änderungen speichern'}
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Filters */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 p-4 bg-muted/50 rounded-lg">
          <div className="space-y-2">
            <Label className="flex items-center gap-2">
              <Filter className="h-4 w-4" />
              Kanzlei
            </Label>
            <Select value={selectedAnbieter} onValueChange={setSelectedAnbieter}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {allAnbieter?.map(a => (
                  <SelectItem key={a.id} value={a.id}>
                    {a.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Seniority Level Filter</Label>
            <Select value={selectedSeniorityFilter} onValueChange={setSelectedSeniorityFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Alle anzeigen" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Alle anzeigen</SelectItem>
                {seniorityLevels.map(level => (
                  <SelectItem key={level.key} value={level.label}>
                    {level.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Add Column Controls */}
        <div className="space-y-4 p-4 border rounded-lg">
          <h3 className="font-medium flex items-center gap-2">
            <Plus className="h-4 w-4" />
            Neue Spalte hinzufügen
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>Mandatstyp</Label>
              <Select value={selectedMatterType} onValueChange={setSelectedMatterType}>
                <SelectTrigger>
                  <SelectValue placeholder="Mandatstyp wählen" />
                </SelectTrigger>
                <SelectContent>
                  {matterTypes?.map(type => (
                    <SelectItem key={type} value={type}>
                      {type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Jurisdiction</Label>
              <Select value={selectedJurisdiction} onValueChange={setSelectedJurisdiction}>
                <SelectTrigger>
                  <SelectValue placeholder="Land wählen" />
                </SelectTrigger>
                <SelectContent>
                  {europeanCountries.map(country => (
                    <SelectItem key={country} value={country}>
                      {country}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-end">
              <Button onClick={addColumn} className="w-full">
                <Plus className="mr-2 h-4 w-4" />
                Spalte hinzufügen
              </Button>
            </div>
          </div>
        </div>

        {/* Rate Table */}
        {columns.length > 0 ? (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="min-w-[200px] sticky left-0 bg-background z-10">
                    Seniority Level
                  </TableHead>
                  {columns.map((column, index) => (
                    <TableHead key={index} className="min-w-[180px] text-center">
                      <div className="space-y-1">
                        <Badge variant="outline" className="text-xs">
                          {column.matter_type}
                        </Badge>
                        <div className="text-xs text-muted-foreground">
                          {column.jurisdiction}
                        </div>
                      </div>
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredSeniorityLevels.map(level => (
                  <TableRow key={level.key}>
                    <TableCell className="font-medium sticky left-0 bg-background z-10">
                      {level.label}
                    </TableCell>
                    {columns.map((column, colIndex) => {
                      const key = `${level.label}_${column.matter_type}_${column.jurisdiction}`;
                      const value = rateData[key];
                      return (
                        <TableCell key={colIndex}>
                          <Input
                            type="text"
                            value={value ? formatGermanCurrency(value) : ''}
                            onChange={(e) => updateRate(level.label as Database['public']['Enums']['seniority_level'], column.matter_type, column.jurisdiction, e.target.value)}
                            placeholder="0,00"
                            className="text-right"
                          />
                        </TableCell>
                      );
                    })}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        ) : (
          <div className="text-center py-8 text-muted-foreground">
            <Calculator className="mx-auto h-12 w-12 mb-4 opacity-50" />
            <p className="text-lg font-medium mb-2">Keine Spalten definiert</p>
            <p className="text-sm">
              Fügen Sie Spalten hinzu, um Stundensätze für verschiedene Mandatstypen und Jurisdictions zu verwalten.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}