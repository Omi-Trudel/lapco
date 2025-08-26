import { useState, useEffect } from "react";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Star } from "lucide-react";
import { cn } from "@/lib/utils";
import { supabase } from "@/integrations/supabase/client";

interface RatingCriteria {
  id: string;
  name: string;
  description?: string;
  weight: number;
  display_order: number;
  is_active: boolean;
}

interface Rating {
  category: string;
  stars: number;
  comment?: string;
}

interface RatingMatrixProps {
  ratings: Rating[];
  onChange: (ratings: Rating[]) => void;
}

export const RatingMatrix = ({ ratings, onChange }: RatingMatrixProps) => {
  const [criteria, setCriteria] = useState<RatingCriteria[]>([]);
  const [loading, setLoading] = useState(true);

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
    } finally {
      setLoading(false);
    }
  };

  const getRating = (category: string) => {
    return ratings.find(r => r.category === category) || { category, stars: 0, comment: "" };
  };

  const updateRating = (category: string, field: 'stars' | 'comment', value: number | string) => {
    const existingRating = getRating(category);
    const updatedRating = { ...existingRating, [field]: value };
    
    const newRatings = ratings.filter(r => r.category !== category);
    if (updatedRating.stars > 0 || updatedRating.comment) {
      newRatings.push(updatedRating);
    }
    
    onChange(newRatings);
  };

  const StarRating = ({ category, value, onChange }: { category: string; value: number; onChange: (stars: number) => void }) => {
    const [hoveredStar, setHoveredStar] = useState(0);

    return (
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            className={cn(
              "p-1 rounded transition-colors",
              "hover:bg-muted"
            )}
            onMouseEnter={() => setHoveredStar(star)}
            onMouseLeave={() => setHoveredStar(0)}
            onClick={() => onChange(star)}
          >
            <Star
              className={cn(
                "h-4 w-4 transition-colors",
                (hoveredStar >= star || value >= star)
                  ? "fill-yellow-400 text-yellow-400"
                  : "text-muted-foreground"
              )}
            />
          </button>
        ))}
        <span className="ml-2 text-sm text-muted-foreground min-w-[3ch]">
          {value > 0 ? value : ""}
        </span>
      </div>
    );
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Bewertungsmatrix</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-4">Lade Bewertungskriterien...</div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Bewertungsmatrix</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {criteria.map((criteriaItem) => {
          const rating = getRating(criteriaItem.name);
          
          return (
            <div key={criteriaItem.id} className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="text-sm font-medium">{criteriaItem.name}</Label>
                <StarRating
                  category={criteriaItem.name}
                  value={rating.stars}
                  onChange={(stars) => updateRating(criteriaItem.name, 'stars', stars)}
                />
              </div>
              
              {rating.stars > 0 && (
                <Textarea
                  placeholder="Kommentar (optional)"
                  value={rating.comment || ""}
                  onChange={(e) => updateRating(criteriaItem.name, 'comment', e.target.value)}
                  className="text-sm"
                  rows={2}
                />
              )}
            </div>
          );
        })}
        
        <div className="text-sm text-muted-foreground mt-4 pt-4 border-t">
          <p>Klicken Sie auf die Sterne, um eine Bewertung von 1-5 zu vergeben.</p>
          <p>Kommentare können optional zu jeder Kategorie hinzugefügt werden.</p>
        </div>
      </CardContent>
    </Card>
  );
};