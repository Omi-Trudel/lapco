import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Save, Edit, FileText } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';

interface AnbieterProfileProps {
  anbieter: {
    id: string;
    name: string;
    description?: string;
  };
}

export function AnbieterProfile({ anbieter }: AnbieterProfileProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [profileContent, setProfileContent] = useState('');
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch profile data
  const { data: profile, isLoading } = useQuery({
    queryKey: ['anbieter-profile', anbieter.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('anbieter_profiles')
        .select('*')
        .eq('anbieter_id', anbieter.id)
        .maybeSingle();
      
      if (error && error.code !== 'PGRST116') { // PGRST116 is "no rows returned"
        throw error;
      }
      return data;
    },
  });

  // Set initial content when profile loads
  useEffect(() => {
    if (profile?.profile_content) {
      setProfileContent(profile.profile_content);
    } else if (anbieter.description) {
      setProfileContent(anbieter.description);
    }
  }, [profile, anbieter.description]);

  // Save profile mutation
  const saveProfileMutation = useMutation({
    mutationFn: async (content: string) => {
      if (profile) {
        // Update existing profile
        const { data, error } = await supabase
          .from('anbieter_profiles')
          .update({ profile_content: content })
          .eq('id', profile.id)
          .select()
          .single();
        
        if (error) throw error;
        return data;
      } else {
        // Create new profile
        const { data, error } = await supabase
          .from('anbieter_profiles')
          .insert({
            anbieter_id: anbieter.id,
            profile_content: content,
          })
          .select()
          .single();
        
        if (error) throw error;
        return data;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['anbieter-profile', anbieter.id] });
      setIsEditing(false);
      toast({
        title: "Profil gespeichert",
        description: "Das Profil wurde erfolgreich aktualisiert.",
      });
    },
    onError: (error) => {
      console.error('Error saving profile:', error);
      toast({
        title: "Fehler",
        description: "Das Profil konnte nicht gespeichert werden.",
        variant: "destructive",
      });
    },
  });

  const handleSave = () => {
    saveProfileMutation.mutate(profileContent);
  };

  const handleCancel = () => {
    // Reset to original content
    if (profile?.profile_content) {
      setProfileContent(profile.profile_content);
    } else if (anbieter.description) {
      setProfileContent(anbieter.description);
    } else {
      setProfileContent('');
    }
    setIsEditing(false);
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="pt-6">
          <LoadingSpinner />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Kanzleiprofil
          </CardTitle>
          {!isEditing ? (
            <Button onClick={() => setIsEditing(true)} variant="outline" size="sm">
              <Edit className="mr-2 h-4 w-4" />
              Bearbeiten
            </Button>
          ) : (
            <div className="flex gap-2">
              <Button 
                onClick={handleSave} 
                size="sm"
                disabled={saveProfileMutation.isPending}
              >
                <Save className="mr-2 h-4 w-4" />
                {saveProfileMutation.isPending ? 'Speichern...' : 'Speichern'}
              </Button>
              <Button 
                onClick={handleCancel} 
                variant="outline" 
                size="sm"
                disabled={saveProfileMutation.isPending}
              >
                Abbrechen
              </Button>
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {isEditing ? (
          <div className="space-y-2">
            <Label htmlFor="profile-content">Profilbeschreibung</Label>
            <Textarea
              id="profile-content"
              value={profileContent}
              onChange={(e) => setProfileContent(e.target.value)}
              placeholder="Geben Sie hier eine detaillierte Beschreibung der Kanzlei ein..."
              className="min-h-[200px] resize-y"
            />
            <p className="text-sm text-muted-foreground">
              Beschreiben Sie die Kanzlei, ihre Schwerpunkte, Geschichte und besondere Kompetenzen.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {profileContent ? (
              <div className="prose prose-sm max-w-none">
                <p className="whitespace-pre-wrap text-foreground leading-relaxed">
                  {profileContent}
                </p>
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <FileText className="mx-auto h-12 w-12 mb-4 opacity-50" />
                <p className="text-lg font-medium mb-2">Kein Profil verfügbar</p>
                <p className="text-sm">
                  Klicken Sie auf "Bearbeiten", um ein Profil für diese Kanzlei zu erstellen.
                </p>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}