import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Plus, Calculator, Filter, Save, Users, Building, GitCompare, ArrowLeftRight, Shield, Eye } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { formatGermanCurrency, parseGermanCurrency } from '@/utils/currencyUtils';
import { Database } from '@/integrations/supabase/types';
import { useMatterTypes } from '@/hooks/useMatterTypes';
import { useOrganizationAdmin } from '@/hooks/useOrganizationAdmin';
import { useOrganizationContext } from '@/providers/OrganizationProvider';
import { useAuth } from '@/hooks/useAuth';

interface AnbieterRateCardProps {
  anbieter?: {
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

type EuropeanCountry = Database['public']['Enums']['european_country'];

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

interface AnbieterInfo {
  id: string;
  name: string;
}

interface MultiRateData {
  [anbieter_id: string]: {
    [seniorityLevel: string]: number;
  };
}

export function AnbieterRateCard({ anbieter }: AnbieterRateCardProps) {
  const [selectedAnbieter, setSelectedAnbieter] = useState<string[]>(anbieter ? [anbieter.id] : []);
  const [selectedMatterType, setSelectedMatterType] = useState('');
  const [selectedJurisdiction, setSelectedJurisdiction] = useState('');
  const [selectedSeniorityFilter, setSelectedSeniorityFilter] = useState('');
  const [multiRateData, setMultiRateData] = useState<MultiRateData>({});
  const [ratesDisplay, setRatesDisplay] = useState<{[key: string]: string}>({});
  const [hasChanges, setHasChanges] = useState(false);
  
  // Comparison mode state
  const [isComparisonMode, setIsComparisonMode] = useState(false);
  const [comparisonFirms, setComparisonFirms] = useState<string[]>([]);
  
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  // Authentication and organization context
  const { user } = useAuth();
  const { activeOrgId, activeOrg } = useOrganizationContext();
  const { isAdmin, canEdit, isLoading: adminLoading } = useOrganizationAdmin();
  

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
  const { data: matterTypes } = useMatterTypes();

  // Fetch rate data for multiple anbieter (prioritize organization-specific rates)
  const { data: rates, isLoading } = useQuery({
    queryKey: ['multi-anbieter-rates', selectedAnbieter, selectedMatterType, selectedJurisdiction, activeOrgId],
    queryFn: async () => {
      if (selectedAnbieter.length === 0) return [];
      
      let query = supabase
        .from('anbieter_rate_cards')
        .select('*')
        .in('anbieter_id', selectedAnbieter);
      
      if (selectedMatterType) {
        query = query.eq('matter_type', selectedMatterType);
      }
      
      if (selectedJurisdiction) {
        query = query.eq('jurisdiction', selectedJurisdiction as Database['public']['Enums']['european_country']);
      }

      // Prioritize organization-specific rates if available
      if (activeOrgId) {
        query = query.or(`organization_id.eq.${activeOrgId},organization_id.is.null`);
      }
      
      const { data, error } = await query.order('organization_id', { ascending: false, nullsFirst: false });
      if (error) throw error;
      return data as RateData[];
    },
    enabled: selectedAnbieter.length > 0,
  });

  // Process rate data into multi-anbieter format
  useEffect(() => {
    if (rates && selectedAnbieter.length > 0) {
      const newMultiRateData: MultiRateData = {};
      const newRatesDisplay: {[key: string]: string} = {};
      
      // Initialize data structure for all selected anbieter
      selectedAnbieter.forEach(anbieter_id => {
        newMultiRateData[anbieter_id] = {};
      });
      
      // Populate with existing rates
      rates.forEach(rate => {
        if (!newMultiRateData[rate.anbieter_id]) {
          newMultiRateData[rate.anbieter_id] = {};
        }
        newMultiRateData[rate.anbieter_id][rate.seniority_level] = rate.hourly_rate;
        
        // Initialize display values
        const displayKey = `${rate.anbieter_id}-${rate.seniority_level}`;
        newRatesDisplay[displayKey] = formatGermanCurrency(rate.hourly_rate);
      });
      
      setMultiRateData(newMultiRateData);
      setRatesDisplay(newRatesDisplay);
      setHasChanges(false);
    }
  }, [rates, selectedAnbieter]);

  // Handle law firm selection
  const toggleAnbieterSelection = (anbieterId: string) => {
    setSelectedAnbieter(prev => 
      prev.includes(anbieterId) 
        ? prev.filter(id => id !== anbieterId)
        : [...prev, anbieterId]
    );
  };

  const selectAllAnbieter = () => {
    if (allAnbieter) {
      setSelectedAnbieter(allAnbieter.map(a => a.id));
    }
  };

  const clearAllAnbieter = () => {
    setSelectedAnbieter([]);
  };

  // Comparison mode handlers
  const toggleComparisonMode = () => {
    setIsComparisonMode(!isComparisonMode);
    if (!isComparisonMode && comparisonFirms.length === 0) {
      // Initialize with first 2 selected firms if none selected for comparison
      setComparisonFirms(selectedAnbieter.slice(0, 2));
    }
  };

  const toggleComparisonFirm = (firmId: string) => {
    setComparisonFirms(prev => 
      prev.includes(firmId) 
        ? prev.filter(id => id !== firmId)
        : [...prev, firmId]
    );
  };

  const resetComparison = () => {
    setComparisonFirms([]);
    setIsComparisonMode(false);
  };

  // Get displayed firms based on mode
  const displayedFirms = isComparisonMode && comparisonFirms.length > 0 
    ? comparisonFirms 
    : selectedAnbieter;

  // Update rate for specific anbieter
  const updateRate = (anbieterId: string, seniorityLevel: Database['public']['Enums']['seniority_level'], value: string) => {
    const displayKey = `${anbieterId}-${seniorityLevel}`;
    
    // Update display state immediately
    setRatesDisplay(prev => ({
      ...prev,
      [displayKey]: value
    }));
    
    const numericValue = parseGermanCurrency(value);
    
    setMultiRateData(prev => {
      const newData = { ...prev };
      if (!newData[anbieterId]) {
        newData[anbieterId] = {};
      }
      
      if (numericValue !== null && numericValue > 0) {
        newData[anbieterId][seniorityLevel] = numericValue;
      } else {
        delete newData[anbieterId][seniorityLevel];
      }
      
      return newData;
    });
    setHasChanges(true);
  };

  // Handle rate blur for formatting
  const handleRateBlur = (anbieterId: string, seniorityLevel: Database['public']['Enums']['seniority_level']) => {
    const displayKey = `${anbieterId}-${seniorityLevel}`;
    const currentValue = ratesDisplay[displayKey] || '';
    const numericValue = parseGermanCurrency(currentValue);
    
    if (numericValue !== null && numericValue > 0) {
      setRatesDisplay(prev => ({
        ...prev,
        [displayKey]: formatGermanCurrency(numericValue)
      }));
    } else {
      setRatesDisplay(prev => ({
        ...prev,
        [displayKey]: ''
      }));
    }
  };

  // Save rates mutation
  const saveRatesMutation = useMutation({
    mutationFn: async () => {
      // Check admin permissions
      if (!canEdit) {
        throw new Error('Sie haben keine Berechtigung, Stundensätze zu bearbeiten');
      }

      if (!selectedMatterType || !selectedJurisdiction) {
        throw new Error('Bitte wählen Sie Mandatstyp und Jurisdiction aus');
      }

      if (!user?.id || !activeOrgId) {
        throw new Error('Benutzer oder Organisation nicht verfügbar');
      }

      // Prepare data for upsert with organization context
      const ratesToSave: any[] = [];
      
      Object.entries(multiRateData).forEach(([anbieterId, seniorityRates]) => {
        Object.entries(seniorityRates).forEach(([seniorityLevel, rate]) => {
          if (rate && rate > 0) {
            ratesToSave.push({
              anbieter_id: anbieterId,
              matter_type: selectedMatterType,
              jurisdiction: selectedJurisdiction as Database['public']['Enums']['european_country'],
              seniority_level: seniorityLevel as Database['public']['Enums']['seniority_level'],
              hourly_rate: rate,
              created_by: user.id,
              organization_id: activeOrgId,
            });
          }
        });
      });

      // Delete existing rates for these anbieter, matter type, and jurisdiction from this organization
      const { error: deleteError } = await supabase
        .from('anbieter_rate_cards')
        .delete()
        .in('anbieter_id', selectedAnbieter)
        .eq('matter_type', selectedMatterType)
        .eq('jurisdiction', selectedJurisdiction as Database['public']['Enums']['european_country'])
        .eq('organization_id', activeOrgId);
      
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
      queryClient.invalidateQueries({ queryKey: ['multi-anbieter-rates'] });
      setHasChanges(false);
      toast({
        title: "Stundensätze gespeichert",
        description: "Die Rate Cards wurden erfolgreich aktualisiert.",
      });
    },
    onError: (error) => {
      console.error('Error saving rates:', error);
      toast({
        title: "Fehler",
        description: error.message || "Die Stundensätze konnten nicht gespeichert werden.",
        variant: "destructive",
      });
    },
  });

  // Filter seniority levels
  const filteredSeniorityLevels = selectedSeniorityFilter && selectedSeniorityFilter !== 'all' && selectedSeniorityFilter !== ''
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
          <div className="flex items-center gap-3">
            <CardTitle className="flex items-center gap-2">
              <Calculator className="h-5 w-5" />
              Rate Card
            </CardTitle>
            {activeOrg && (
              <Badge variant="outline" className="text-xs">
                {activeOrg.org_name}
              </Badge>
            )}
            {canEdit ? (
              <Badge variant="secondary" className="text-xs flex items-center gap-1">
                <Shield className="h-3 w-3" />
                Admin - Bearbeitbar
              </Badge>
            ) : (
              <Badge variant="outline" className="text-xs flex items-center gap-1">
                <Eye className="h-3 w-3" />
                Nur Anzeige
              </Badge>
            )}
          </div>
          {hasChanges && canEdit && (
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
        {/* Comparison Mode Toggle */}
        {selectedAnbieter.length > 1 && (
          <div className="flex items-center justify-between p-4 bg-primary/5 rounded-lg border">
            <div className="flex items-center gap-3">
              <GitCompare className="h-5 w-5 text-primary" />
              <div>
                <h4 className="font-medium">Vergleichsmodus</h4>
                <p className="text-sm text-muted-foreground">
                  {isComparisonMode 
                    ? `${comparisonFirms.length} Kanzleien im Vergleich` 
                    : 'Kanzleien für fokussierten Vergleich auswählen'
                  }
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              {isComparisonMode && (
                <Button variant="outline" size="sm" onClick={resetComparison}>
                  Zurücksetzen
                </Button>
              )}
              <Button 
                variant={isComparisonMode ? "default" : "outline"} 
                size="sm" 
                onClick={toggleComparisonMode}
              >
                <ArrowLeftRight className="mr-2 h-4 w-4" />
                {isComparisonMode ? 'Vollansicht' : 'Vergleichen'}
              </Button>
            </div>
          </div>
        )}

        {/* Enhanced Filters */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 p-4 bg-muted/50 rounded-lg">
          {/* Law Firms Selection */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label className="flex items-center gap-2">
                <Users className="h-4 w-4" />
                Kanzleien ({selectedAnbieter.length} ausgewählt)
              </Label>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={selectAllAnbieter}>
                  Alle
                </Button>
                <Button variant="outline" size="sm" onClick={clearAllAnbieter}>
                  Keine
                </Button>
              </div>
            </div>
            <ScrollArea className="h-32 rounded border bg-background p-2">
              <div className="space-y-2">
                {allAnbieter?.map(a => (
                  <div key={a.id} className="flex items-center justify-between space-x-2">
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id={a.id}
                        checked={selectedAnbieter.includes(a.id)}
                        onCheckedChange={() => toggleAnbieterSelection(a.id)}
                      />
                      <Label htmlFor={a.id} className="text-sm cursor-pointer">
                        {a.name}
                      </Label>
                    </div>
                    {selectedAnbieter.includes(a.id) && isComparisonMode && (
                      <Button
                        variant={comparisonFirms.includes(a.id) ? "default" : "outline"}
                        size="sm"
                        className="h-6 px-2 text-xs"
                        onClick={() => toggleComparisonFirm(a.id)}
                      >
                        {comparisonFirms.includes(a.id) ? 'Im Vergleich' : 'Hinzufügen'}
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            </ScrollArea>
          </div>

          {/* Matter Type Selection */}
          <div className="space-y-2">
            <Label className="flex items-center gap-2">
              <Building className="h-4 w-4" />
              Mandatstyp *
            </Label>
            <Select value={selectedMatterType} onValueChange={setSelectedMatterType}>
              <SelectTrigger>
                <SelectValue placeholder="Mandatstyp wählen" />
              </SelectTrigger>
              <SelectContent>
                {matterTypes?.map(type => (
                  <SelectItem key={type.id} value={type.matter_type}>
                    {type.matter_name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Jurisdiction Selection */}
          <div className="space-y-2">
            <Label className="flex items-center gap-2">
              <Filter className="h-4 w-4" />
              Jurisdiction *
            </Label>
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
        </div>

        {/* Seniority Filter */}
        <div className="space-y-2">
          <Label>Seniority Level Filter</Label>
          <Select value={selectedSeniorityFilter} onValueChange={setSelectedSeniorityFilter}>
            <SelectTrigger className="w-full max-w-xs">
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

        {/* Admin Help Text */}
        {canEdit && (
          <div className="p-3 bg-primary/5 border border-primary/20 rounded-lg">
            <div className="flex items-start gap-2">
              <Shield className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
              <div className="text-sm">
                <p className="font-medium text-primary">Administrator-Modus</p>
                <p className="text-muted-foreground">
                  Sie können Stundensätze für {activeOrg?.org_name} bearbeiten. 
                  Diese werden von Bietern bereitgestellt und hier gespeichert.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Rate Comparison Table */}
        {selectedAnbieter.length > 0 && selectedMatterType && selectedJurisdiction ? (
          <div className="space-y-4">
            {/* Table Status Info */}
            <div className="flex items-center justify-between text-sm text-muted-foreground">
              <span>
                {isComparisonMode 
                  ? `Vergleich: ${displayedFirms.length} von ${selectedAnbieter.length} Kanzleien`
                  : `Vollansicht: ${displayedFirms.length} Kanzleien`
                }
              </span>
              {displayedFirms.length > 3 && (
                <span className="flex items-center gap-1">
                  <ArrowLeftRight className="h-3 w-3" />
                  Horizontal scrollen für mehr Spalten
                </span>
              )}
            </div>
            
            {/* Enhanced Scrollable Table */}
            <ScrollArea className="w-full">
              <div className="min-w-full overflow-visible">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="min-w-[200px] sticky left-0 bg-background z-20 border-r">
                        Seniority Level
                      </TableHead>
                      {displayedFirms.map(anbieterId => {
                        const anbieterInfo = allAnbieter?.find(a => a.id === anbieterId);
                        return (
                          <TableHead key={anbieterId} className="min-w-[180px] text-center">
                            <div className="space-y-1">
                              <div className="flex items-center justify-center gap-2">
                                <Badge 
                                  variant={isComparisonMode ? "default" : "secondary"} 
                                  className="text-xs"
                                >
                                  {anbieterInfo?.name || 'Unknown'}
                                </Badge>
                                {isComparisonMode && comparisonFirms.includes(anbieterId) && (
                                  <GitCompare className="h-3 w-3 text-primary" />
                                )}
                              </div>
                              <div className="text-xs text-muted-foreground">
                                {selectedMatterType} • {selectedJurisdiction}
                              </div>
                            </div>
                          </TableHead>
                        );
                      })}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredSeniorityLevels.map(level => (
                      <TableRow key={level.key}>
                        <TableCell className="font-medium sticky left-0 bg-background z-20 border-r">
                          <div className="flex items-center gap-2">
                            <span>{level.label}</span>
                          </div>
                        </TableCell>
                        {displayedFirms.map(anbieterId => {
                          const displayKey = `${anbieterId}-${level.label}`;
                          const displayValue = ratesDisplay[displayKey] || '';
                          return (
                            <TableCell key={anbieterId}>
                              <Input
                                type="text"
                                value={displayValue}
                                onChange={(e) => updateRate(anbieterId, level.label as Database['public']['Enums']['seniority_level'], e.target.value)}
                                onBlur={() => handleRateBlur(anbieterId, level.label as Database['public']['Enums']['seniority_level'])}
                                placeholder={canEdit ? "Rate eingeben" : "Keine Rate"}
                                className={`text-right ${canEdit ? 'border-primary/20 focus:border-primary' : 'border-muted bg-muted/50'}`}
                                disabled={!canEdit}
                                title={canEdit ? "Rate bearbeiten" : "Nur für Admins bearbeitbar"}
                              />
                            </TableCell>
                          );
                        })}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </ScrollArea>
          </div>
        ) : (
          <div className="text-center py-8 text-muted-foreground">
            <Calculator className="mx-auto h-12 w-12 mb-4 opacity-50" />
            <p className="text-lg font-medium mb-2">Konfiguration erforderlich</p>
            <p className="text-sm">
              Bitte wählen Sie mindestens eine Kanzlei, einen Mandatstyp und eine Jurisdiction aus, um die Stundensätze zu verwalten.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}