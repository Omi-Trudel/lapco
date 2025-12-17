/**
 * Unified StatusBadge Component
 * Uses domain layer for status display configuration
 */
import { Badge } from "@/components/ui/badge";
import { getStatusDisplayConfig, StatusCategory } from "@/domain/shared/status.rules";
import { 
  CheckCircle, 
  Clock, 
  XCircle, 
  AlertCircle, 
  FileText, 
  Pause,
  Play,
  Send
} from "lucide-react";

interface StatusBadgeProps {
  status: string | undefined;
  language?: 'de' | 'en';
  showIcon?: boolean;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

// Map status categories to icons
const categoryIcons: Record<StatusCategory, typeof Clock> = {
  success: CheckCircle,
  warning: Clock,
  error: XCircle,
  neutral: FileText,
  info: AlertCircle
};

// Specific status icon overrides
const statusIcons: Record<string, typeof Clock> = {
  draft: FileText,
  final: CheckCircle,
  submitted: Send,
  in_progress: Play,
  paused: Pause,
  pending: Clock,
  approved: CheckCircle,
  rejected: XCircle,
  cancelled: XCircle,
  active: Play,
  ended: CheckCircle
};

export function StatusBadge({ 
  status, 
  language = 'de', 
  showIcon = true,
  className = '',
  size = 'md'
}: StatusBadgeProps) {
  const config = getStatusDisplayConfig(status, language);
  
  // Get appropriate icon
  const Icon = status && statusIcons[status.toLowerCase()] 
    ? statusIcons[status.toLowerCase()] 
    : categoryIcons[config.category];

  const sizeClasses = {
    sm: 'text-xs py-0.5 px-1.5',
    md: 'text-sm py-1 px-2',
    lg: 'text-base py-1.5 px-3'
  };

  const iconSizes = {
    sm: 'h-3 w-3',
    md: 'h-3.5 w-3.5',
    lg: 'h-4 w-4'
  };

  return (
    <Badge 
      variant={config.variant} 
      className={`${config.colorClass} ${sizeClasses[size]} ${className}`}
    >
      {showIcon && Icon && (
        <Icon className={`${iconSizes[size]} mr-1`} />
      )}
      {config.label}
    </Badge>
  );
}

// Re-export for convenience
export { getStatusDisplayConfig } from "@/domain/shared/status.rules";