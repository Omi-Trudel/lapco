import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { X } from 'lucide-react';
import type { MatterDashboardFilters } from '@/types/matterDashboard';
import { format, startOfMonth, startOfYear, subYears } from 'date-fns';
import { useActiveMandates } from '@/hooks/useActiveMandates';
import { getMatterTypeDisplayName } from '@/utils/matterTypeMapper';

interface TimePeriodFilterPanelProps {
  filters: MatterDashboardFilters;
  onChange: (filters: MatterDashboardFilters) => void;
}

export function TimePeriodFilterPanel({ filters, onChange }: TimePeriodFilterPanelProps) {
  const { data: activeMandates, isLoading: loadingMandates } = useActiveMandates();
  
  const handleSelectCurrentMonth = () => {
    const month = format(startOfMonth(new Date()), 'yyyy-MM');
    onChange({ ...filters, timePeriodType: 'month', specificMonth: month });
  };

  const handleSelectCurrentYear = () => {
    const year = format(new Date(), 'yyyy');
    onChange({ ...filters, timePeriodType: 'year', specificYear: year });
  };

  const handleSelectLastYear = () => {
    const year = format(subYears(new Date(), 1), 'yyyy');
    onChange({ ...filters, timePeriodType: 'year', specificYear: year });
  };

  const handleClearFilters = () => {
    onChange({
      selectedMandateId: null,
      matterName: '',
      matterTypes: [],
      regions: [],
      priorities: [],
      timePeriodType: 'all-time',
    });
  };

  const activeFilterCount = [
    filters.selectedMandateId !== null,
    filters.matterName,
    filters.matterTypes.length > 0,
    filters.regions.length > 0,
    filters.priorities.length > 0,
    filters.timePeriodType !== 'all-time'
  ].filter(Boolean).length;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Filter & Zeitraum</CardTitle>
          {activeFilterCount > 0 && (
            <div className="flex items-center gap-2">
              <Badge variant="secondary">{activeFilterCount} aktive Filter</Badge>
              <Button variant="ghost" size="sm" onClick={handleClearFilters}>
                Alle löschen
              </Button>
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* First Row - Matter Selection, Search and Time Period */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="space-y-2">
            <Label>Mandat auswählen</Label>
            <Select 
              value={filters.selectedMandateId || 'all'}
              onValueChange={(value) => onChange({
                ...filters, 
                selectedMandateId: value === 'all' ? null : value
              })}
              disabled={loadingMandates}
            >
              <SelectTrigger className="bg-background">
                <SelectValue placeholder="Alle Mandate" />
              </SelectTrigger>
              <SelectContent className="bg-background z-50">
                <SelectItem value="all">Alle Mandate</SelectItem>
                {activeMandates?.map((mandate) => (
                  <SelectItem key={mandate.id} value={mandate.id}>
                    {mandate.title} ({getMatterTypeDisplayName(mandate.matter_type)})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          
          <div className="space-y-2">
            <Label>Mandat</Label>
            <Input 
              placeholder="Suche nach Name..."
              value={filters.matterName}
              onChange={(e) => onChange({...filters, matterName: e.target.value})}
            />
          </div>
          
          <div className="space-y-2">
            <Label>Zeitraum</Label>
            <Select 
              value={filters.timePeriodType} 
              onValueChange={(value: any) => onChange({...filters, timePeriodType: value})}
            >
              <SelectTrigger className="bg-background">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-background z-50">
                <SelectItem value="all-time">Alle Zeiträume</SelectItem>
                <SelectItem value="month">Monat</SelectItem>
                <SelectItem value="quarter">Quartal</SelectItem>
                <SelectItem value="year">Jahr</SelectItem>
                <SelectItem value="custom">Benutzerdefiniert</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          {filters.timePeriodType === 'month' && (
            <div className="space-y-2">
              <Label>Monat auswählen</Label>
              <Input 
                type="month"
                value={filters.specificMonth || ''}
                onChange={(e) => onChange({...filters, specificMonth: e.target.value})}
              />
            </div>
          )}
          
          {filters.timePeriodType === 'year' && (
            <div className="space-y-2">
              <Label>Jahr</Label>
              <Input 
                type="number"
                placeholder="z.B. 2025"
                value={filters.specificYear || ''}
                onChange={(e) => onChange({...filters, specificYear: e.target.value})}
              />
            </div>
          )}

          {filters.timePeriodType === 'quarter' && (
            <div className="space-y-2">
              <Label>Quartal</Label>
              <Select 
                value={filters.specificQuarter || ''}
                onValueChange={(value) => onChange({...filters, specificQuarter: value})}
              >
                <SelectTrigger className="bg-background">
                  <SelectValue placeholder="Quartal wählen" />
                </SelectTrigger>
                <SelectContent className="bg-background z-50">
                  <SelectItem value="2025-Q1">Q1 2025</SelectItem>
                  <SelectItem value="2025-Q2">Q2 2025</SelectItem>
                  <SelectItem value="2025-Q3">Q3 2025</SelectItem>
                  <SelectItem value="2025-Q4">Q4 2025</SelectItem>
                  <SelectItem value="2024-Q4">Q4 2024</SelectItem>
                  <SelectItem value="2024-Q3">Q3 2024</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}
        </div>

        {/* Custom Date Range */}
        {filters.timePeriodType === 'custom' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Von</Label>
              <Input 
                type="date"
                value={filters.customDateFrom || ''}
                onChange={(e) => onChange({...filters, customDateFrom: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <Label>Bis</Label>
              <Input 
                type="date"
                value={filters.customDateTo || ''}
                onChange={(e) => onChange({...filters, customDateTo: e.target.value})}
              />
            </div>
          </div>
        )}
        
        {/* Quick Period Buttons */}
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={handleSelectCurrentMonth}>
            Aktueller Monat
          </Button>
          <Button variant="outline" size="sm" onClick={handleSelectCurrentYear}>
            Aktuelles Jahr
          </Button>
          <Button variant="outline" size="sm" onClick={handleSelectLastYear}>
            Vorjahr
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
