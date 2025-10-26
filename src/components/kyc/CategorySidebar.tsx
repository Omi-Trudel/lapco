import { Building2, Scale, FileText, TrendingUp, FileStack, Cpu, History } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import type { KYCDocumentCategory, KYCDocumentStats } from '@/types/kyc';
import { CATEGORY_LABELS } from '@/types/kyc';

const CATEGORY_ICONS: Record<KYCDocumentCategory, typeof Building2> = {
  company_information: Building2,
  legal_compliance: Scale,
  procurement_instructions: FileText,
  industry_context: TrendingUp,
  templates_forms: FileStack,
  technology_tools: Cpu,
  historical_precedents: History
};

interface CategorySidebarProps {
  selectedCategory: KYCDocumentCategory | null;
  onSelectCategory: (category: KYCDocumentCategory | null) => void;
  stats?: KYCDocumentStats | null;
}

export function CategorySidebar({
  selectedCategory,
  onSelectCategory,
  stats
}: CategorySidebarProps) {
  return (
    <div className="w-64 border-r bg-card">
      <ScrollArea className="h-full">
        <div className="p-4">
          <h3 className="font-semibold mb-4 text-foreground">Kategorien</h3>
          
          {/* All Documents */}
          <button
            onClick={() => onSelectCategory(null)}
            className={cn(
              "w-full text-left px-3 py-2 rounded-lg mb-2 transition-colors",
              !selectedCategory
                ? "bg-primary text-primary-foreground"
                : "hover:bg-accent"
            )}
          >
            <div className="flex items-center justify-between">
              <span>Alle Dokumente</span>
              <Badge variant="secondary">{stats?.total_documents || 0}</Badge>
            </div>
          </button>

          <div className="space-y-1 mt-4">
            {Object.entries(CATEGORY_LABELS).map(([key, { title, description }]) => {
              const category = key as KYCDocumentCategory;
              const Icon = CATEGORY_ICONS[category];
              const count = stats?.by_category[category] || 0;

              return (
                <button
                  key={category}
                  onClick={() => onSelectCategory(category)}
                  className={cn(
                    "w-full text-left px-3 py-2 rounded-lg transition-colors",
                    selectedCategory === category
                      ? "bg-primary text-primary-foreground"
                      : "hover:bg-accent"
                  )}
                >
                  <div className="flex items-start gap-3">
                    <Icon className="w-4 h-4 mt-0.5 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-medium truncate">{title}</span>
                        <Badge variant="secondary" className="flex-shrink-0">
                          {count}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">
                        {description}
                      </p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </ScrollArea>
    </div>
  );
}
