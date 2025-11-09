import { useState } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { ArrowUpDown, ArrowUp, ArrowDown } from "lucide-react";
import { getMatterTypeDisplayName } from "@/utils/matterTypeMapper";

interface RateCardData {
  anbieter_id: string;
  anbieter_name: string;
  jurisdiction: string;
  seniority_level: string;
  matter_type: string;
  hourly_rate: number;
}

interface RateCardsTableProps {
  data: RateCardData[];
}

type SortField = keyof RateCardData;
type SortDirection = 'asc' | 'desc' | null;

export const RateCardsTable = ({ data }: RateCardsTableProps) => {
  const [sortField, setSortField] = useState<SortField | null>(null);
  const [sortDirection, setSortDirection] = useState<SortDirection>(null);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      if (sortDirection === 'asc') {
        setSortDirection('desc');
      } else if (sortDirection === 'desc') {
        setSortField(null);
        setSortDirection(null);
      } else {
        setSortDirection('asc');
      }
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const sortedData = [...data].sort((a, b) => {
    if (!sortField || !sortDirection) return 0;

    const aVal = a[sortField];
    const bVal = b[sortField];

    if (typeof aVal === 'number' && typeof bVal === 'number') {
      return sortDirection === 'asc' ? aVal - bVal : bVal - aVal;
    }

    const aStr = String(aVal).toLowerCase();
    const bStr = String(bVal).toLowerCase();
    
    if (sortDirection === 'asc') {
      return aStr.localeCompare(bStr);
    } else {
      return bStr.localeCompare(aStr);
    }
  });

  const getSortIcon = (field: SortField) => {
    if (sortField !== field) {
      return <ArrowUpDown className="h-4 w-4" />;
    }
    if (sortDirection === 'asc') {
      return <ArrowUp className="h-4 w-4" />;
    }
    if (sortDirection === 'desc') {
      return <ArrowDown className="h-4 w-4" />;
    }
    return <ArrowUpDown className="h-4 w-4" />;
  };

  if (data.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        Keine Rate Cards gefunden. Passen Sie Ihre Filter an oder fügen Sie Rate Cards hinzu.
      </div>
    );
  }

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>
              <Button
                variant="ghost"
                className="h-auto p-0 font-semibold"
                onClick={() => handleSort('anbieter_name')}
              >
                Anbieter
                {getSortIcon('anbieter_name')}
              </Button>
            </TableHead>
            <TableHead>
              <Button
                variant="ghost"
                className="h-auto p-0 font-semibold"
                onClick={() => handleSort('matter_type')}
              >
                Rechtsgebiet
                {getSortIcon('matter_type')}
              </Button>
            </TableHead>
            <TableHead>
              <Button
                variant="ghost"
                className="h-auto p-0 font-semibold"
                onClick={() => handleSort('jurisdiction')}
              >
                Jurisdiction
                {getSortIcon('jurisdiction')}
              </Button>
            </TableHead>
            <TableHead>
              <Button
                variant="ghost"
                className="h-auto p-0 font-semibold"
                onClick={() => handleSort('seniority_level')}
              >
                Seniorität
                {getSortIcon('seniority_level')}
              </Button>
            </TableHead>
            <TableHead className="text-right">
              <Button
                variant="ghost"
                className="h-auto p-0 font-semibold"
                onClick={() => handleSort('hourly_rate')}
              >
                Stundensatz (EUR)
                {getSortIcon('hourly_rate')}
              </Button>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {sortedData.map((row, index) => (
            <TableRow key={`${row.anbieter_id}-${row.matter_type}-${row.jurisdiction}-${row.seniority_level}-${index}`}>
              <TableCell className="font-medium">{row.anbieter_name}</TableCell>
              <TableCell>{getMatterTypeDisplayName(row.matter_type)}</TableCell>
              <TableCell>{row.jurisdiction}</TableCell>
              <TableCell>{row.seniority_level}</TableCell>
              <TableCell className="text-right font-mono">
                {new Intl.NumberFormat('de-DE', {
                  style: 'currency',
                  currency: 'EUR',
                  minimumFractionDigits: 0,
                  maximumFractionDigits: 0
                }).format(row.hourly_rate)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
};