import { cn } from '@/lib/utils';

interface AllocationUtilizationBarProps {
  allocated: number;
  reserved: number;
  consumed: number;
  className?: string;
}

export function AllocationUtilizationBar({
  allocated,
  reserved,
  consumed,
  className
}: AllocationUtilizationBarProps) {
  const consumedPct = (consumed / allocated) * 100;
  const reservedPct = (reserved / allocated) * 100;
  const availablePct = 100 - consumedPct - reservedPct;

  return (
    <div className={cn("space-y-2", className)}>
      <div className="flex h-3 w-full overflow-hidden rounded-full bg-muted">
        <div
          className="bg-destructive"
          style={{ width: `${consumedPct}%` }}
          title={`Verbraucht: ${consumedPct.toFixed(1)}%`}
        />
        <div
          className="bg-orange-500"
          style={{ width: `${reservedPct}%` }}
          title={`Reserviert: ${reservedPct.toFixed(1)}%`}
        />
        <div
          className="bg-primary"
          style={{ width: `${availablePct}%` }}
          title={`Verfügbar: ${availablePct.toFixed(1)}%`}
        />
      </div>
      <div className="flex justify-between text-xs text-muted-foreground">
        <span>Verbraucht: {consumedPct.toFixed(0)}%</span>
        <span>Reserviert: {reservedPct.toFixed(0)}%</span>
        <span>Verfügbar: {availablePct.toFixed(0)}%</span>
      </div>
    </div>
  );
}
