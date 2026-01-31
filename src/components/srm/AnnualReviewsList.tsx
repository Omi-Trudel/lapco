import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Plus, Eye, Calendar, Users, CheckCircle2, Circle } from 'lucide-react';
import { SRMService } from '@/services/srmService';
import { formatDistanceToNow } from 'date-fns';
import { de, enGB } from 'date-fns/locale';

interface AnnualReviewsListProps {
  anbieter_id: string;
  onCreateReview?: () => void;
  onViewReview?: (reviewId: string) => void;
}

export function AnnualReviewsList({ anbieter_id, onCreateReview, onViewReview }: AnnualReviewsListProps) {
  const { t, i18n } = useTranslation(['srm', 'common']);
  const dateLocale = i18n.language === 'de' ? de : enGB;

  const { data: reviews = [], isLoading } = useQuery({
    queryKey: ['annual-reviews', anbieter_id],
    queryFn: () => SRMService.getAnnualReviewsByAnbieter(anbieter_id)
  });

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[1, 2].map((i) => (
          <Card key={i}>
            <CardContent className="p-6">
              <div className="space-y-2">
                <div className="h-4 w-32 bg-muted animate-pulse rounded" />
                <div className="h-3 w-full bg-muted animate-pulse rounded" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  const getActionItemsStatus = (actionItems: any[]) => {
    if (!actionItems || actionItems.length === 0) return { completed: 0, total: 0 };
    const completed = actionItems.filter(item => item.status === 'completed').length;
    return { completed, total: actionItems.length };
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-lg font-semibold">{t('srm:annualReviews')}</h3>
          <p className="text-sm text-muted-foreground">
            {reviews.length} {reviews.length === 1 ? t('srm:meeting') : t('srm:meetings')}
          </p>
        </div>
        <Button onClick={onCreateReview}>
          <Plus className="h-4 w-4 mr-2" />
          {t('srm:newAnnualReview')}
        </Button>
      </div>

      {reviews.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Calendar className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-center text-muted-foreground mb-4">
              {t('srm:noReviewsYet')}<br />
              {t('srm:planStrategicReview')}
            </p>
            <Button onClick={onCreateReview}>
              <Plus className="h-4 w-4 mr-2" />
              {t('srm:planFirstMeeting')}
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {reviews.map((review) => {
            const actionStatus = getActionItemsStatus(review.action_items as any[]);
            const isPast = new Date(review.meeting_date) < new Date();
            
            return (
              <Card key={review.id} className="hover:bg-accent/50 transition-colors cursor-pointer">
                <CardContent className="p-4" onClick={() => onViewReview?.(review.id)}>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 space-y-2">
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                        <span className="font-medium">
                          {new Date(review.meeting_date).toLocaleDateString(
                            i18n.language === 'de' ? 'de-DE' : 'en-GB',
                            { year: 'numeric', month: 'long', day: 'numeric' }
                          )}
                        </span>
                        <Badge variant={isPast ? "default" : "secondary"}>
                          {isPast ? t('srm:completed') : t('srm:planned')}
                        </Badge>
                      </div>

                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Users className="h-3 w-3" />
                          <span>
                            {(review.attendees_buyer as any[])?.length || 0} {t('srm:buyers')}, {' '}
                            {(review.attendees_supplier as any[])?.length || 0} {t('srm:suppliers')}
                          </span>
                        </div>
                        
                        {actionStatus.total > 0 && (
                          <div className="flex items-center gap-1">
                            {actionStatus.completed === actionStatus.total ? (
                              <CheckCircle2 className="h-3 w-3 text-success" />
                            ) : (
                              <Circle className="h-3 w-3" />
                            )}
                            <span>
                              {actionStatus.completed}/{actionStatus.total} {t('srm:actionItems')}
                            </span>
                          </div>
                        )}
                      </div>

                      {review.performance_summary && (
                        <p className="text-sm text-muted-foreground line-clamp-2">
                          {review.performance_summary}
                        </p>
                      )}

                      {review.next_review_date && (
                        <p className="text-xs text-muted-foreground">
                          {t('srm:nextMeeting')}: {new Date(review.next_review_date).toLocaleDateString(
                            i18n.language === 'de' ? 'de-DE' : 'en-GB'
                          )}
                        </p>
                      )}
                    </div>

                    <Button variant="ghost" size="sm" onClick={(e) => {
                      e.stopPropagation();
                      onViewReview?.(review.id);
                    }}>
                      <Eye className="h-4 w-4 mr-2" />
                      {t('common:details')}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
