import { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { LPMFilters, LPMTaskPriority, LPMTaskStatus, LPMVisibility } from '@/types/lpm';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuCheckboxItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from '@/components/ui/dropdown-menu';
import { Filter, Search, X } from 'lucide-react';

interface LPMFilterBarProps {
  filters: LPMFilters;
  onFiltersChange: (filters: LPMFilters) => void;
}

const PRIORITIES: LPMTaskPriority[] = ['critical', 'high', 'medium', 'low'];
const STATUSES: LPMTaskStatus[] = ['not_started', 'in_progress', 'in_review', 'completed', 'on_hold'];
const DUE_OPTIONS = ['overdue', 'this_week', 'this_month', 'no_date'] as const;

export function LPMFilterBar({ filters, onFiltersChange }: LPMFilterBarProps) {
  const { t } = useTranslation('lpm');

  const activeCount = useMemo(() => {
    let count = 0;
    if (filters.priorities?.length) count++;
    if (filters.statuses?.length) count++;
    if (filters.due_date_filter) count++;
    if (filters.visibility) count++;
    if (filters.search) count++;
    return count;
  }, [filters]);

  const togglePriority = (p: LPMTaskPriority) => {
    const current = filters.priorities || [];
    const next = current.includes(p) ? current.filter(x => x !== p) : [...current, p];
    onFiltersChange({ ...filters, priorities: next.length ? next : undefined });
  };

  const toggleStatus = (s: LPMTaskStatus) => {
    const current = filters.statuses || [];
    const next = current.includes(s) ? current.filter(x => x !== s) : [...current, s];
    onFiltersChange({ ...filters, statuses: next.length ? next : undefined });
  };

  const clearAll = () => onFiltersChange({});

  return (
    <div className="flex items-center gap-2 flex-wrap">
      {/* Search */}
      <div className="relative">
        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          value={filters.search || ''}
          onChange={e => onFiltersChange({ ...filters, search: e.target.value || undefined })}
          placeholder={t('filter.search')}
          className="pl-9 h-8 w-48"
        />
      </div>

      {/* Priority Filter */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="sm" className="h-8">
            {t('filter.priority')}
            {filters.priorities?.length ? ` (${filters.priorities.length})` : ''}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          {PRIORITIES.map(p => (
            <DropdownMenuCheckboxItem
              key={p}
              checked={filters.priorities?.includes(p)}
              onCheckedChange={() => togglePriority(p)}
            >
              {t(`priority.${p}`)}
            </DropdownMenuCheckboxItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Status Filter */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="sm" className="h-8">
            {t('filter.status')}
            {filters.statuses?.length ? ` (${filters.statuses.length})` : ''}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          {STATUSES.map(s => (
            <DropdownMenuCheckboxItem
              key={s}
              checked={filters.statuses?.includes(s)}
              onCheckedChange={() => toggleStatus(s)}
            >
              {t(`status.${s}`)}
            </DropdownMenuCheckboxItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Due Date Filter */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="sm" className="h-8">
            {t('filter.dueDate')}
            {filters.due_date_filter ? ' ✓' : ''}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          {DUE_OPTIONS.map(opt => (
            <DropdownMenuCheckboxItem
              key={opt}
              checked={filters.due_date_filter === opt}
              onCheckedChange={() =>
                onFiltersChange({
                  ...filters,
                  due_date_filter: filters.due_date_filter === opt ? null : opt,
                })
              }
            >
              {t(`filter.${opt === 'this_week' ? 'thisWeek' : opt === 'this_month' ? 'thisMonth' : opt === 'no_date' ? 'noDate' : 'overdue'}`)}
            </DropdownMenuCheckboxItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Visibility Filter */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="sm" className="h-8">
            {t('filter.visibility')}
            {filters.visibility ? ' ✓' : ''}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuCheckboxItem
            checked={filters.visibility === 'shared'}
            onCheckedChange={() =>
              onFiltersChange({ ...filters, visibility: filters.visibility === 'shared' ? null : 'shared' })
            }
          >
            {t('task.shared')}
          </DropdownMenuCheckboxItem>
          <DropdownMenuCheckboxItem
            checked={filters.visibility === 'internal_only'}
            onCheckedChange={() =>
              onFiltersChange({ ...filters, visibility: filters.visibility === 'internal_only' ? null : 'internal_only' })
            }
          >
            {t('task.internalOnly')}
          </DropdownMenuCheckboxItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Clear all */}
      {activeCount > 0 && (
        <Button variant="ghost" size="sm" className="h-8 text-muted-foreground" onClick={clearAll}>
          <X className="h-3 w-3 mr-1" />
          {t('filter.clearAll')}
        </Button>
      )}
    </div>
  );
}
