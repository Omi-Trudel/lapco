/**
 * Timesheet Detail Modal
 * Displays detailed billing data for a work package from law firm timesheets
 */

import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { WIPTrackingService } from '@/services/wipTrackingService';
import type { TimesheetItem, TimesheetFilters } from '@/types/timesheet';
import { Download, Calendar as CalendarIcon, ChevronDown, ChevronRight } from 'lucide-react';
import { format } from 'date-fns';
import { de, enGB } from 'date-fns/locale';

interface TimesheetDetailModalProps {
  open: boolean;
  onClose: () => void;
  mandateId: string;
  workPackageId: string;
  workPackageTitle: string;
  timesheetCode: string;
}

export function TimesheetDetailModal({
  open,
  onClose,
  mandateId,
  workPackageId,
  workPackageTitle,
  timesheetCode,
}: TimesheetDetailModalProps) {
  const { t, i18n } = useTranslation(['mandates', 'common']);
  const [items, setItems] = useState<TimesheetItem[]>([]);
  const [filteredItems, setFilteredItems] = useState<TimesheetItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());
  const [lawyerNames, setLawyerNames] = useState<string[]>([]);
  const [seniorityLevels, setSeniorityLevels] = useState<string[]>([]);
  const [filters, setFilters] = useState<TimesheetFilters>({});

  const dateLocale = i18n.language === 'de' ? de : enGB;
  const numberLocale = i18n.language === 'de' ? 'de-DE' : 'en-GB';

  useEffect(() => {
    if (open) {
      loadData();
    }
  }, [open, mandateId, workPackageId]);

  useEffect(() => {
    applyFilters();
  }, [items, filters]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [itemsData, lawyers, seniorities] = await Promise.all([
        WIPTrackingService.getTimesheetItems(mandateId, workPackageId),
        WIPTrackingService.getLawyerNames(mandateId, workPackageId),
        WIPTrackingService.getSeniorityLevels(mandateId, workPackageId),
      ]);
      setItems(itemsData);
      setFilteredItems(itemsData);
      setLawyerNames(lawyers);
      setSeniorityLevels(seniorities);
    } catch (error) {
      console.error('Error loading timesheet data:', error);
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...items];

    if (filters.startDate) {
      filtered = filtered.filter(item => item.entry_date >= filters.startDate!);
    }
    if (filters.endDate) {
      filtered = filtered.filter(item => item.entry_date <= filters.endDate!);
    }
    if (filters.lawyerNames && filters.lawyerNames.length > 0) {
      filtered = filtered.filter(item => filters.lawyerNames!.includes(item.lawyer_name));
    }
    if (filters.seniorityLevels && filters.seniorityLevels.length > 0) {
      filtered = filtered.filter(item => filters.seniorityLevels!.includes(item.seniority_level));
    }

    setFilteredItems(filtered);
  };

  const toggleRowExpansion = (itemId: string) => {
    const newExpanded = new Set(expandedRows);
    if (newExpanded.has(itemId)) {
      newExpanded.delete(itemId);
    } else {
      newExpanded.add(itemId);
    }
    setExpandedRows(newExpanded);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat(numberLocale, {
      style: 'currency',
      currency: 'EUR',
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return format(new Date(dateString), 'dd.MM.yyyy', { locale: dateLocale });
  };

  const totalHours = filteredItems.reduce((sum, item) => sum + item.hours_worked, 0);
  const totalAmount = filteredItems.reduce((sum, item) => sum + item.billing_amount, 0);

  const handleExport = () => {
    // Create CSV data
    const headers = [
      t('mandates:timesheetModal.date'),
      t('mandates:timesheetModal.lawyer'),
      t('mandates:timesheetModal.seniority'),
      t('mandates:timesheetModal.hours'),
      t('mandates:timesheetModal.hourlyRate'),
      t('mandates:timesheetModal.amount'),
      t('mandates:timesheetModal.description')
    ];
    const csvData = [
      headers.join(';'),
      ...filteredItems.map(item =>
        [
          formatDate(item.entry_date),
          item.lawyer_name,
          item.seniority_level,
          item.hours_worked.toFixed(2),
          formatCurrency(item.hourly_rate),
          formatCurrency(item.billing_amount),
          `"${item.narrative.replace(/"/g, '""')}"`,
        ].join(';')
      ),
    ].join('\n');

    // Download
    const blob = new Blob([csvData], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `timesheet_${timesheetCode}_${format(new Date(), 'yyyy-MM-dd')}.csv`;
    link.click();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3">
            <span>{workPackageTitle}</span>
            <Badge variant="outline" className="font-mono">
              {t('mandates:workPackageCard.code')}: {timesheetCode}
            </Badge>
          </DialogTitle>
        </DialogHeader>

        {loading ? (
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        ) : (
          <>
            {/* Summary Cards */}
            <div className="grid grid-cols-4 gap-4 mb-6">
              <Card>
                <CardContent className="pt-6">
                  <div className="text-2xl font-bold">{totalHours.toFixed(2)}h</div>
                  <div className="text-sm text-muted-foreground">{t('mandates:timesheetModal.totalHours')}</div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6">
                  <div className="text-2xl font-bold">{formatCurrency(totalAmount)}</div>
                  <div className="text-sm text-muted-foreground">{t('mandates:timesheetModal.totalAmount')}</div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6">
                  <div className="text-2xl font-bold">{filteredItems.length}</div>
                  <div className="text-sm text-muted-foreground">{t('mandates:timesheetModal.entries')}</div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6">
                  <div className="text-2xl font-bold">
                    {filteredItems.length > 0
                      ? formatCurrency(totalAmount / totalHours)
                      : '€0,00'}
                  </div>
                  <div className="text-sm text-muted-foreground">{t('mandates:timesheetModal.avgHourlyRate')}</div>
                </CardContent>
              </Card>
            </div>

            {/* Filters */}
            <div className="flex gap-3 mb-4 flex-wrap">
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" size="sm">
                    <CalendarIcon className="h-4 w-4 mr-2" />
                    {t('mandates:timesheetModal.period')}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="range"
                    selected={{
                      from: filters.startDate ? new Date(filters.startDate) : undefined,
                      to: filters.endDate ? new Date(filters.endDate) : undefined,
                    }}
                    onSelect={(range) => {
                      setFilters({
                        ...filters,
                        startDate: range?.from?.toISOString().split('T')[0],
                        endDate: range?.to?.toISOString().split('T')[0],
                      });
                    }}
                  />
                </PopoverContent>
              </Popover>

              <Select
                value={filters.lawyerNames?.[0] || 'all'}
                onValueChange={(value) =>
                  setFilters({
                    ...filters,
                    lawyerNames: value === 'all' ? undefined : [value],
                  })
                }
              >
                <SelectTrigger className="w-[200px]">
                  <SelectValue placeholder={t('mandates:timesheetModal.lawyer')} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t('mandates:timesheetModal.allLawyers')}</SelectItem>
                  {lawyerNames.map((name) => (
                    <SelectItem key={name} value={name}>
                      {name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select
                value={filters.seniorityLevels?.[0] || 'all'}
                onValueChange={(value) =>
                  setFilters({
                    ...filters,
                    seniorityLevels: value === 'all' ? undefined : [value],
                  })
                }
              >
                <SelectTrigger className="w-[200px]">
                  <SelectValue placeholder={t('mandates:timesheetModal.seniority')} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t('mandates:timesheetModal.allLevels')}</SelectItem>
                  {seniorityLevels.map((level) => (
                    <SelectItem key={level} value={level}>
                      {level}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Button variant="outline" size="sm" onClick={handleExport}>
                <Download className="h-4 w-4 mr-2" />
                {t('mandates:timesheetModal.exportCsv')}
              </Button>

              {(filters.startDate || filters.endDate || filters.lawyerNames || filters.seniorityLevels) && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setFilters({})}
                >
                  {t('mandates:timesheetModal.resetFilters')}
                </Button>
              )}
            </div>

            {/* Data Table */}
            <div className="border rounded-lg">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[50px]"></TableHead>
                    <TableHead>{t('mandates:timesheetModal.date')}</TableHead>
                    <TableHead>{t('mandates:timesheetModal.lawyer')}</TableHead>
                    <TableHead>{t('mandates:timesheetModal.seniority')}</TableHead>
                    <TableHead className="text-right">{t('mandates:timesheetModal.hours')}</TableHead>
                    <TableHead className="text-right">{t('mandates:timesheetModal.hourlyRate')}</TableHead>
                    <TableHead className="text-right">{t('mandates:timesheetModal.amount')}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredItems.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                        {t('mandates:timesheetModal.noEntries')}
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredItems.map((item) => (
                      <>
                        <TableRow
                          key={item.id}
                          className="cursor-pointer hover:bg-muted/50"
                          onClick={() => toggleRowExpansion(item.id)}
                        >
                          <TableCell>
                            {expandedRows.has(item.id) ? (
                              <ChevronDown className="h-4 w-4" />
                            ) : (
                              <ChevronRight className="h-4 w-4" />
                            )}
                          </TableCell>
                          <TableCell>{formatDate(item.entry_date)}</TableCell>
                          <TableCell>{item.lawyer_name}</TableCell>
                          <TableCell>
                            <Badge variant="secondary">{item.seniority_level}</Badge>
                          </TableCell>
                          <TableCell className="text-right">{item.hours_worked.toFixed(2)}</TableCell>
                          <TableCell className="text-right">{formatCurrency(item.hourly_rate)}</TableCell>
                          <TableCell className="text-right font-medium">
                            {formatCurrency(item.billing_amount)}
                          </TableCell>
                        </TableRow>
                        {expandedRows.has(item.id) && (
                          <TableRow>
                            <TableCell colSpan={7} className="bg-muted/30">
                              <div className="py-3 px-4">
                                <div className="text-sm font-medium mb-1">{t('mandates:timesheetModal.description')}:</div>
                                <div className="text-sm text-muted-foreground whitespace-pre-wrap">
                                  {item.narrative}
                                </div>
                              </div>
                            </TableCell>
                          </TableRow>
                        )}
                      </>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}