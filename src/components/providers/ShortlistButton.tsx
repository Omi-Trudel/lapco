import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Heart } from "lucide-react";
import { cn } from "@/lib/utils";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";

interface ShortlistButtonProps {
  providerId: string;
  className?: string;
}

export const ShortlistButton = ({ providerId, className }: ShortlistButtonProps) => {
  const [isShortlisted, setIsShortlisted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [userId] = useState("demo-user-id"); // For MVP - replace with actual auth

  useEffect(() => {
    checkShortlistStatus();
  }, [providerId, userId]);

  const checkShortlistStatus = async () => {
    try {
      const { data, error } = await supabase
        .from('shortlist')
        .select('id')
        .eq('user_id', userId)
        .eq('anbieter_id', providerId)
        .single();

      setIsShortlisted(!!data);
    } catch (error) {
      // Item not in shortlist - this is expected
      setIsShortlisted(false);
    }
  };

  const toggleShortlist = async () => {
    setLoading(true);
    
    try {
      if (isShortlisted) {
        // Remove from shortlist
        const { error } = await supabase
          .from('shortlist')
          .delete()
          .eq('user_id', userId)
          .eq('anbieter_id', providerId);

        if (error) throw error;

        setIsShortlisted(false);
        toast({
          title: "Von Shortlist entfernt",
          description: "Der Anbieter wurde von Ihrer Shortlist entfernt."
        });
      } else {
        // Add to shortlist
        const { error } = await supabase
          .from('shortlist')
          .insert({
            user_id: userId,
            anbieter_id: providerId
          });

        if (error) throw error;

        setIsShortlisted(true);
        toast({
          title: "Zur Shortlist hinzugefügt",
          description: "Der Anbieter wurde zu Ihrer Shortlist hinzugefügt."
        });
      }
    } catch (error) {
      console.error('Error toggling shortlist:', error);
      toast({
        title: "Fehler",
        description: "Die Shortlist konnte nicht aktualisiert werden.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={toggleShortlist}
      disabled={loading}
      className={cn(
        "h-8 w-8 p-0 hover:bg-red-50 hover:text-red-600 transition-colors",
        {
          "text-red-600": isShortlisted,
          "text-muted-foreground": !isShortlisted
        },
        className
      )}
    >
      <Heart 
        className={cn(
          "h-4 w-4 transition-all duration-200",
          {
            "fill-red-600": isShortlisted,
            "fill-transparent": !isShortlisted
          }
        )}
      />
    </Button>
  );
};