import { cn } from '@/lib/utils';

interface LPMProgressBarProps {
  value: number;
  className?: string;
  showLabel?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export function LPMProgressBar({ value, className, showLabel = true, size = 'md' }: LPMProgressBarProps) {
  const clampedValue = Math.min(100, Math.max(0, value));

  const getColor = () => {
    if (clampedValue >= 75) return 'bg-green-500';
    if (clampedValue >= 25) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  const heightClass = size === 'sm' ? 'h-1.5' : size === 'lg' ? 'h-3' : 'h-2';

  return (
    <div className={cn('flex items-center gap-2', className)}>
      <div className={cn('flex-1 rounded-full bg-muted overflow-hidden', heightClass)}>
        <div
          className={cn('h-full rounded-full transition-all duration-300', getColor())}
          style={{ width: `${clampedValue}%` }}
        />
      </div>
      {showLabel && (
        <span className="text-xs font-medium text-muted-foreground min-w-[2.5rem] text-right">
          {clampedValue}%
        </span>
      )}
    </div>
  );
}
