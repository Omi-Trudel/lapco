import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useTranslation } from 'react-i18next';

interface BudgetSelectorProps {
  value: number;
  onChange: (year: number) => void;
}

export function BudgetSelector({ value, onChange }: BudgetSelectorProps) {
  const { t } = useTranslation(['common']);
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 5 }, (_, i) => currentYear - 2 + i);

  return (
    <Select value={value.toString()} onValueChange={(val) => onChange(parseInt(val))}>
      <SelectTrigger className="w-[180px]">
        <SelectValue placeholder={t('selectFiscalYear')} />
      </SelectTrigger>
      <SelectContent>
        {years.map((year) => (
          <SelectItem key={year} value={year.toString()}>
            {t('fiscalYear')} {year}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
