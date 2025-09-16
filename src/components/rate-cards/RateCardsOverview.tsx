import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RateCardFilters } from "./RateCardFilters";
import { RateCardsTable } from "./RateCardsTable";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Download } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { toast } from "sonner";

interface RateCardData {
  anbieter_id: string;
  anbieter_name: string;
  jurisdiction: string;
  seniority_level: string;
  matter_type: string;
  hourly_rate: number;
}

export const RateCardsOverview = () => {
  const navigate = useNavigate();
  const [rateData, setRateData] = useState<RateCardData[]>([]);
  const [filteredData, setFilteredData] = useState<RateCardData[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedMatterType, setSelectedMatterType] = useState<string>("all");
  const [selectedJurisdiction, setSelectedJurisdiction] = useState<string>("all");
  const [selectedSeniority, setSelectedSeniority] = useState<string>("all");
  const [selectedProviders, setSelectedProviders] = useState<string[]>([]);

  useEffect(() => {
    loadRateCards();
  }, []);

  useEffect(() => {
    filterData();
  }, [rateData, selectedMatterType, selectedJurisdiction, selectedSeniority, selectedProviders]);

  const loadRateCards = async () => {
    try {
      setLoading(true);
      
      // Join rate cards with anbieter to get provider names
      const { data, error } = await supabase
        .from('anbieter_rate_cards')
        .select(`
          anbieter_id,
          jurisdiction,
          seniority_level,
          matter_type,
          hourly_rate,
          anbieter!inner(name)
        `)
        .order('hourly_rate', { ascending: false });

      if (error) throw error;

      const formattedData: RateCardData[] = (data || []).map(item => ({
        anbieter_id: item.anbieter_id,
        anbieter_name: (item.anbieter as any)?.name || 'Unknown',
        jurisdiction: item.jurisdiction,
        seniority_level: item.seniority_level,
        matter_type: item.matter_type,
        hourly_rate: Number(item.hourly_rate)
      }));

      setRateData(formattedData);
    } catch (error) {
      console.error('Error loading rate cards:', error);
      toast.error('Fehler beim Laden der Rate Cards');
    } finally {
      setLoading(false);
    }
  };

  const filterData = () => {
    let filtered = [...rateData];

    if (selectedMatterType !== "all") {
      filtered = filtered.filter(item => item.matter_type === selectedMatterType);
    }

    if (selectedJurisdiction !== "all") {
      filtered = filtered.filter(item => item.jurisdiction === selectedJurisdiction);
    }

    if (selectedSeniority !== "all") {
      filtered = filtered.filter(item => item.seniority_level === selectedSeniority);
    }

    if (selectedProviders.length > 0) {
      filtered = filtered.filter(item => selectedProviders.includes(item.anbieter_id));
    }

    setFilteredData(filtered);
  };

  const exportToCSV = () => {
    if (filteredData.length === 0) {
      toast.error('Keine Daten zum Exportieren verfügbar');
      return;
    }

    const headers = ['Anbieter', 'Rechtsgebiet', 'Jurisdiction', 'Seniorität', 'Stundensatz (EUR)'];
    const csvContent = [
      headers.join(','),
      ...filteredData.map(row => [
        `"${row.anbieter_name}"`,
        `"${row.matter_type}"`,
        `"${row.jurisdiction}"`,
        `"${row.seniority_level}"`,
        row.hourly_rate.toString()
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `rate-cards-${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    toast.success('Rate Cards erfolgreich exportiert');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Button 
          variant="outline" 
          onClick={() => navigate('/providers')}
          className="flex items-center gap-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Zurück zu Anbietern
        </Button>
        
        <Button 
          onClick={exportToCSV}
          className="flex items-center gap-2"
          disabled={filteredData.length === 0}
        >
          <Download className="h-4 w-4" />
          CSV Export
        </Button>
      </div>

      <RateCardFilters
        rateData={rateData}
        selectedMatterType={selectedMatterType}
        onMatterTypeChange={setSelectedMatterType}
        selectedJurisdiction={selectedJurisdiction}
        onJurisdictionChange={setSelectedJurisdiction}
        selectedSeniority={selectedSeniority}
        onSeniorityChange={setSelectedSeniority}
        selectedProviders={selectedProviders}
        onProvidersChange={setSelectedProviders}
      />

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Rate Cards Übersicht</span>
            <span className="text-sm font-normal text-muted-foreground">
              {filteredData.length} von {rateData.length} Einträgen
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <RateCardsTable data={filteredData} />
        </CardContent>
      </Card>
    </div>
  );
};