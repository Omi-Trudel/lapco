import { FileText, FileDown, Video, Mic, Calendar as CalendarIcon, ExternalLink } from "lucide-react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ThoughtLeadership } from "@/types/lawFirm";
import { format } from "date-fns";
import { de } from "date-fns/locale";

interface ThoughtLeadershipCardProps {
  content: ThoughtLeadership;
}

const typeIcons = {
  article: FileText,
  whitepaper: FileDown,
  webinar: Video,
  podcast: Mic,
  event: CalendarIcon,
};

const typeLabels = {
  article: "Artikel",
  whitepaper: "Whitepaper",
  webinar: "Webinar",
  podcast: "Podcast",
  event: "Event",
};

export function ThoughtLeadershipCard({ content }: ThoughtLeadershipCardProps) {
  const Icon = typeIcons[content.type];
  const typeLabel = typeLabels[content.type];

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start gap-3">
          <div className="p-2 rounded-lg bg-primary/10">
            <Icon className="h-5 w-5 text-primary" />
          </div>
          <div className="flex-1">
            <Badge variant="secondary" className="mb-2">{typeLabel}</Badge>
            <CardTitle className="text-lg leading-tight">{content.title}</CardTitle>
            <CardDescription className="mt-2">
              {format(new Date(content.published_date), 'PPP', { locale: de })}
            </CardDescription>
          </div>
        </div>
      </CardHeader>

      {(content.thumbnail_url || content.description) && (
        <CardContent className="space-y-3">
          {content.thumbnail_url && (
            <img 
              src={content.thumbnail_url} 
              alt={content.title}
              className="w-full h-32 object-cover rounded-md"
            />
          )}
          {content.description && (
            <p className="text-sm text-muted-foreground">{content.description}</p>
          )}
          {content.tags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {content.tags.map((tag, idx) => (
                <Badge key={idx} variant="outline" className="text-xs">
                  {tag}
                </Badge>
              ))}
            </div>
          )}
        </CardContent>
      )}

      {(content.url || content.file_url) && (
        <CardFooter>
          <Button 
            variant="outline" 
            className="w-full gap-2"
            onClick={() => window.open(content.url || content.file_url, '_blank')}
          >
            <ExternalLink className="h-4 w-4" />
            {content.type === 'webinar' || content.type === 'podcast' ? 'Ansehen' : 'Download'}
          </Button>
        </CardFooter>
      )}
    </Card>
  );
}
