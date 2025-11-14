import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface BudgetSelectorProps {
  value: number;
  onChange: (year: number) => void;
}

export function BudgetSelector({ value, onChange }: BudgetSelectorProps) {
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 5 }, (_, i) => currentYear - 2 + i);

  return (
    <Select value={value.toString()} onValueChange={(val) => onChange(parseInt(val))}>
      <SelectTrigger className="w-[180px]">
        <SelectValue placeholder="Geschäftsjahr wählen" />
      </SelectTrigger>
      <SelectContent>
        {years.map((year) => (
          <SelectItem key={year} value={year.toString()}>
            Geschäftsjahr {year}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
