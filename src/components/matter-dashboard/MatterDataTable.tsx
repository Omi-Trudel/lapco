import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Download, ArrowUpDown } from 'lucide-react';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';
import type { MatterDashboardRow, MatterDashboardFilters } from '@/types/matterDashboard';
import { MatterDashboardService } from '@/services/matterDashboardService';
import { getMatterTypeDisplayName } from '@/utils/matterTypeMapper';

interface MatterDataTableProps {
  rows: MatterDashboardRow[];
  isLoading: boolean;
  filters: MatterDashboardFilters;
}

type SortField = keyof MatterDashboardRow;
type SortDirection = 'asc' | 'desc';

export function MatterDataTable({ rows, isLoading, filters }: MatterDataTableProps) {
  const [sortField, setSortField] = useState<SortField>('rfp_sent_date');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const sortedRows = [...rows].sort((a, b) => {
    const aValue = a[sortField];
    const bValue = b[sortField];
    
    if (aValue === null || aValue === undefined) return 1;
    if (bValue === null || bValue === undefined) return -1;
    
    if (typeof aValue === 'string' && typeof bValue === 'string') {
      return sortDirection === 'asc' 
        ? aValue.localeCompare(bValue)
        : bValue.localeCompare(aValue);
    }
    
    if (typeof aValue === 'number' && typeof bValue === 'number') {
      return sortDirection === 'asc' 
        ? aValue - bValue
        : bValue - aValue;
    }
    
    return 0;
  });

  const handleExport = () => {
    MatterDashboardService.exportToCSV(sortedRows, filters);
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'destructive';
      case 'medium': return 'default';
      case 'low': return 'secondary';
      default: return 'outline';
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('de-DE', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Mandate</CardTitle>
        </CardHeader>
        <CardContent>
          <Skeleton className="h-[400px]" />
        </CardContent>
      </Card>
    );
  }

  if (rows.length === 0) {
    return (
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Mandate</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="h-[200px] flex items-center justify-center text-muted-foreground">
            Keine Mandate gefunden
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Mandate</CardTitle>
            <p className="text-sm text-muted-foreground mt-1">
              {rows.length} {rows.length === 1 ? 'Mandat' : 'Mandate'} gefunden
            </p>
          </div>
          <Button onClick={handleExport} variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Export CSV
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="rounded-md border overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="cursor-pointer" onClick={() => handleSort('mandate_title')}>
                  <div className="flex items-center gap-2">
                    Mandat
                    <ArrowUpDown className="h-4 w-4" />
                  </div>
                </TableHead>
                <TableHead className="cursor-pointer" onClick={() => handleSort('matter_type')}>
                  <div className="flex items-center gap-2">
                    Typ
                    <ArrowUpDown className="h-4 w-4" />
                  </div>
                </TableHead>
                <TableHead>Region</TableHead>
                <TableHead className="cursor-pointer" onClick={() => handleSort('rfp_sent_date')}>
                  <div className="flex items-center gap-2">
                    RfP gesendet
                    <ArrowUpDown className="h-4 w-4" />
                  </div>
                </TableHead>
                <TableHead className="cursor-pointer" onClick={() => handleSort('deadline')}>
                  <div className="flex items-center gap-2">
                    Frist
                    <ArrowUpDown className="h-4 w-4" />
                  </div>
                </TableHead>
                <TableHead className="text-right">Bieter</TableHead>
                <TableHead>Abrechnungsart</TableHead>
                <TableHead className="text-right cursor-pointer" onClick={() => handleSort('total_budget')}>
                  <div className="flex items-center justify-end gap-2">
                    Budget
                    <ArrowUpDown className="h-4 w-4" />
                  </div>
                </TableHead>
                <TableHead className="cursor-pointer" onClick={() => handleSort('priority')}>
                  <div className="flex items-center gap-2">
                    Priorität
                    <ArrowUpDown className="h-4 w-4" />
                  </div>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sortedRows.map((row) => (
                <TableRow key={row.mandate_id}>
                  <TableCell className="font-medium">{row.mandate_title}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{getMatterTypeDisplayName(row.matter_type)}</Badge>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{row.region}</TableCell>
                  <TableCell>
                    {row.rfp_sent_date 
                      ? format(new Date(row.rfp_sent_date), 'dd.MM.yyyy', { locale: de })
                      : '-'}
                  </TableCell>
                  <TableCell>
                    {row.deadline 
                      ? format(new Date(row.deadline), 'dd.MM.yyyy', { locale: de })
                      : '-'}
                  </TableCell>
                  <TableCell className="text-right">
                    <span className="text-sm">
                      {row.total_submitted} / {row.total_invited}
                    </span>
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary">{row.billing_type}</Badge>
                  </TableCell>
                  <TableCell className="text-right font-medium">
                    {formatCurrency(row.total_budget)}
                  </TableCell>
                  <TableCell>
                    <Badge variant={getPriorityColor(row.priority)}>
                      {row.priority === 'high' ? 'Hoch' : row.priority === 'medium' ? 'Mittel' : 'Niedrig'}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
