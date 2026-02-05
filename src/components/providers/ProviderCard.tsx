import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { StarRating } from "@/components/providers/StarRating";
import { RadarChart } from "@/components/providers/RadarChart";
import { ShortlistButton } from "@/components/providers/ShortlistButton";
import { ProviderCrudDialog } from "./ProviderCrudDialog";
import { Heart, Building2, Users, TrendingUp, Award, Edit, Trash2, MoreVertical, ChevronDown, ChevronUp, Eye, Mail, CheckCircle, Trophy } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { supabase } from "@/integrations/supabase/client";
import { Provider, Rating, Benchmark } from "@/types/provider";


interface ProviderCardProps {
  provider: Provider;
  ratings: Rating[];
  benchmarks: Benchmark[];
  score: number;
  rank: number;
  onUpdate?: () => void;
}

interface RatingCriteria {
  id: string;
  name: string;
  weight: number;
  display_order: number;
  is_active: boolean;
}

export const ProviderCard = ({ provider, ratings, benchmarks, score, rank, onUpdate }: ProviderCardProps) => {
  const { t } = useTranslation(['providers', 'common']);
  const navigate = useNavigate();
  const [showRadar, setShowRadar] = useState(false);
  const [isRatingMatrixOpen, setIsRatingMatrixOpen] = useState(false);
  const [criteria, setCriteria] = useState<RatingCriteria[]>([]);

  console.log('🎯 DEBUG: ProviderCard rendering for:', provider.name);
  console.log('📊 DEBUG: Provider stats in card:', {
    invited_count: provider.invited_count,
    participated_count: provider.participated_count,
    won_count: provider.won_count
  });

  useEffect(() => {
    loadCriteria();
  }, []);

  const loadCriteria = async () => {
    try {
      const { data, error } = await supabase
        .from('rating_criteria')
        .select('*')
        .eq('is_active', true)
        .order('display_order');

      if (error) throw error;
      setCriteria(data || []);
    } catch (error) {
      console.error('Error loading criteria:', error);
    }
  };

  const getRatingForCategory = (category: string) => {
    return ratings.find(r => r.category === category);
  };

  const getBenchmarkForCategory = (category: string) => {
    return benchmarks.find(b => b.category === category);
  };

  const getRankBadgeColor = (rank: number) => {
    if (rank === 1) return "bg-yellow-500 text-white";
    if (rank === 2) return "bg-gray-400 text-white";
    if (rank === 3) return "bg-amber-600 text-white";
    return "bg-muted text-muted-foreground";
  };

  const getPerformanceBadge = (score: number) => {
    if (score >= 4.5) return { label: "Top Performer", variant: "default" as const };
    if (score >= 4.0) return { label: t('providers:category') === 'Category' ? "Strong" : "Stark", variant: "secondary" as const };
    if (score >= 3.5) return { label: t('providers:category') === 'Category' ? "Solid" : "Solide", variant: "outline" as const };
    return { label: t('providers:category') === 'Category' ? "Development Potential" : "Entwicklungspotential", variant: "outline" as const };
  };

  const performanceBadge = getPerformanceBadge(score);

  return (
    <Card className="flex flex-col h-full shadow-card border hover:shadow-lg transition-shadow duration-300">
      <CardHeader className="pb-4">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <Avatar className="h-12 w-12">
              <AvatarImage src={provider.logo_url} alt={provider.name} />
              <AvatarFallback>
                <Building2 className="h-6 w-6" />
              </AvatarFallback>
            </Avatar>
            <div>
              <h3 className="text-lg font-semibold">{provider.name}</h3>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge className={`${getRankBadgeColor(rank)} rounded-full h-7 w-7 p-0 justify-center`}>
              {rank}
            </Badge>
            <ShortlistButton providerId={provider.id} />
            {onUpdate && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <ProviderCrudDialog
                    mode="edit"
                    provider={{
                      ...provider,
                      specialties: provider.specialties.map(s => s.name)
                    } as any}
                    onSuccess={onUpdate}
                    trigger={
                      <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                        <Edit className="h-4 w-4 mr-2" />
                        {t('common:edit')}
                      </DropdownMenuItem>
                    }
                  />
                  <ProviderCrudDialog
                    mode="delete"
                    provider={{
                      ...provider,
                      specialties: provider.specialties.map(s => s.name)
                    } as any}
                    onSuccess={onUpdate}
                    trigger={
                      <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                        <Trash2 className="h-4 w-4 mr-2" />
                        {t('common:delete')}
                      </DropdownMenuItem>
                    }
                  />
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>
        </div>

        <div className="mt-2 flex gap-2">
          {provider.size_desc && (
            <Badge variant="outline" className="text-xs">
              {t('providers:size')}: {provider.size_desc}
            </Badge>
          )}
          {provider.category && (
            <Badge variant="outline" className="text-xs">
              {t('providers:category')}: {provider.category === 'panel_1st_tier' ? 'Panel 1st Tier' : 'Panel 2nd Tier'}
            </Badge>
          )}
        </div>

        <p className="text-sm text-muted-foreground mt-2 line-clamp-2 min-h-[2.5rem]">
          {provider.description}
        </p>

        <div className="flex flex-wrap gap-1 mt-3 min-h-[3.5rem] content-start">
          {provider.specialties.map((specialty) => (
            <Badge key={specialty.id} variant="secondary" className="text-xs">
              {specialty.name}
            </Badge>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-4 mt-4 p-3 bg-muted/30 rounded-lg">
          <div className="text-center">
            <div className="text-2xl font-bold text-primary">{score.toFixed(1)}</div>
            <div className="text-xs text-muted-foreground">{t('providers:overallScore')}</div>
            <Badge variant={performanceBadge.variant} className="mt-1 text-xs">
              {performanceBadge.label}
            </Badge>
          </div>
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm">
              <Mail className="h-4 w-4 text-muted-foreground" />
              <span>{provider.invited_count || 0} Eingeladen</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <CheckCircle className="h-4 w-4 text-muted-foreground" />
              <span>{provider.participated_count || 0} Teilgenommen</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <Trophy className="h-4 w-4 text-muted-foreground" />
              <span>{provider.won_count || 0} Gewonnen</span>
            </div>
          </div>
        </div>
      </CardHeader>

      <div className="px-6 py-3 border-t">
        <Button 
          className="w-full"
          variant="outline"
          onClick={() => navigate(`/providers/${provider.id}`)}
        >
          <Eye className="h-4 w-4 mr-2" />
          {t('providers:viewProfile')}
        </Button>
      </div>

      <Collapsible open={isRatingMatrixOpen} onOpenChange={setIsRatingMatrixOpen}>
        <CollapsibleTrigger asChild>
          <Button 
            variant="ghost" 
            className="w-full justify-between p-3 h-auto bg-background border-t hover:bg-muted/50 rounded-none"
          >
            <span className="font-medium text-sm">Bewertungsmatrix</span>
            {isRatingMatrixOpen ? (
              <ChevronUp className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )}
          </Button>
        </CollapsibleTrigger>
        
        <CollapsibleContent className="bg-background border-t">
          <CardContent className="pt-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="font-medium text-sm">Bewertungsdetails</h4>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowRadar(!showRadar)}
                  className="text-xs"
                >
                  {showRadar ? "Tabelle" : "Radar"}
                </Button>
              </div>

              {showRadar ? (
                <div className="h-48">
                  <RadarChart ratings={ratings} benchmarks={benchmarks} />
                </div>
              ) : (
                <div className="space-y-2">
                  {criteria.map((criteriaItem) => {
                    const rating = getRatingForCategory(criteriaItem.name);
                    const benchmark = getBenchmarkForCategory(criteriaItem.name);
                    
                    return (
                      <div key={criteriaItem.id} className="space-y-1">
                        <div className="flex justify-between items-center">
                          <span className="text-xs text-muted-foreground truncate flex-1">
                            {criteriaItem.name}
                          </span>
                          <div className="flex items-center gap-2">
                            {rating && (
                              <Tooltip>
                                <TooltipTrigger>
                                  <StarRating 
                                    rating={rating.stars} 
                                    size="sm" 
                                    readonly 
                                  />
                                </TooltipTrigger>
                                <TooltipContent>
                                  <div className="text-xs">
                                    <div>{rating.stars.toFixed(1)}/5.0</div>
                                    {rating.comment && (
                                      <div className="mt-1 text-muted-foreground">
                                        {rating.comment}
                                      </div>
                                    )}
                                    {benchmark && (
                                      <div className="mt-1">
                                        Ø {benchmark.average_stars.toFixed(1)}
                                      </div>
                                    )}
                                  </div>
                                </TooltipContent>
                              </Tooltip>
                            )}
                          </div>
                        </div>
                        {benchmark && (
                          <div className="h-1 bg-muted rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-muted-foreground/30"
                              style={{ width: `${(benchmark.average_stars / 5) * 100}%` }}
                            />
                            {rating && (
                              <div 
                                className="h-full bg-primary -mt-1"
                                style={{ width: `${(rating.stars / 5) * 100}%` }}
                              />
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </CardContent>
        </CollapsibleContent>
      </Collapsible>
    </Card>
  );
};