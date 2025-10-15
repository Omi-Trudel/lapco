import { Award as AwardIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Award } from "@/types/lawFirm";

interface AwardBadgeProps {
  award: Award;
}

export function AwardBadge({ award }: AwardBadgeProps) {
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Badge 
            variant="secondary" 
            className="cursor-help flex items-center gap-2 py-2 px-3"
          >
            <AwardIcon className="h-4 w-4" />
            <div className="flex flex-col items-start">
              <span className="font-semibold">{award.award_name}</span>
              <span className="text-xs opacity-80">
                {award.awarding_body} • {award.year}
              </span>
            </div>
            {award.rank && (
              <Badge variant="outline" className="ml-2">
                {award.rank}
              </Badge>
            )}
          </Badge>
        </TooltipTrigger>
        <TooltipContent className="max-w-xs">
          <div className="space-y-2">
            <p className="font-semibold">{award.award_name}</p>
            <p className="text-sm">{award.awarding_body}</p>
            {award.category && <p className="text-sm">Kategorie: {award.category}</p>}
            {award.rank && <p className="text-sm">Ranking: {award.rank}</p>}
            {award.description && <p className="text-sm text-muted-foreground">{award.description}</p>}
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
