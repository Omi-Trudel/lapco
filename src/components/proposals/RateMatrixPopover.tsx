import React from 'react';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Eye } from 'lucide-react';

interface RateMatrixPopoverProps {
  rateMatrix: Record<string, number>;
}

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('de-DE', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount);
};

export function RateMatrixPopover({ rateMatrix }: RateMatrixPopoverProps) {
  const roles = Object.keys(rateMatrix).sort((a, b) => {
    // Sort by seniority level (Equity Partner first, then by Associate level)
    if (a.includes('Equity')) return -1;
    if (b.includes('Equity')) return 1;
    if (a.includes('Partner') && !b.includes('Partner')) return -1;
    if (b.includes('Partner') && !a.includes('Partner')) return 1;
    
    // Extract associate numbers for sorting
    const aMatch = a.match(/Associate (\d+)/);
    const bMatch = b.match(/Associate (\d+)/);
    if (aMatch && bMatch) {
      return parseInt(bMatch[1]) - parseInt(aMatch[1]); // Reverse order (9 before 1)
    }
    
    return a.localeCompare(b);
  });

  if (roles.length === 0) {
    return (
      <Button variant="ghost" size="sm" disabled>
        <Eye className="h-3 w-3" />
      </Button>
    );
  }

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="sm">
          <Eye className="h-3 w-3" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80">
        <div className="space-y-2">
          <h4 className="font-semibold">Stundensätze</h4>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Position</TableHead>
                <TableHead className="text-right">Rate/h</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {roles.map(role => (
                <TableRow key={role}>
                  <TableCell className="font-medium">{role}</TableCell>
                  <TableCell className="text-right">{formatCurrency(rateMatrix[role])}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </PopoverContent>
    </Popover>
  );
}