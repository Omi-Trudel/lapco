import { useParams, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Header } from '@/components/layout/Header';
import { Sidebar } from '@/components/layout/Sidebar';
import { OrganizationGuard } from '@/components/shared/OrganizationGuard';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Building2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { AnbieterProfile } from '@/components/anbieter/AnbieterProfile';
import { AnbieterRateCard } from '@/components/anbieter/AnbieterRateCard';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { useToast } from '@/hooks/use-toast';

export default function AnbieterDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();

  const { data: anbieter, isLoading, error } = useQuery({
    queryKey: ['anbieter', id],
    queryFn: async () => {
      if (!id) throw new Error('No anbieter ID provided');
      
      const { data, error } = await supabase
        .from('anbieter')
        .select('*')
        .eq('id', id)
        .single();
      
      if (error) throw error;
      return data;
    },
    enabled: !!id,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="flex">
          <Sidebar />
          <main className="flex-1 p-6">
            <LoadingSpinner />
          </main>
        </div>
      </div>
    );
  }

  if (error || !anbieter) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="flex">
          <Sidebar />
          <main className="flex-1 p-6">
            <Card>
              <CardContent className="pt-6">
                <p className="text-center text-muted-foreground">
                  Anbieter nicht gefunden oder Fehler beim Laden.
                </p>
                <div className="flex justify-center mt-4">
                  <Button onClick={() => navigate('/providers')} variant="outline">
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Zurück zur Übersicht
                  </Button>
                </div>
              </CardContent>
            </Card>
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="flex">
        <Sidebar />
        <OrganizationGuard>
          <main className="flex-1 p-6">
            <div className="space-y-6">
              {/* Header with breadcrumb */}
              <div className="flex items-center gap-4">
                <Button 
                  onClick={() => navigate('/providers')} 
                  variant="ghost" 
                  size="sm"
                >
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Anbieter
                </Button>
                <div className="flex items-center gap-2">
                  <Building2 className="h-6 w-6 text-muted-foreground" />
                  <h1 className="text-3xl font-bold text-legal-gray">
                    {anbieter.name}
                  </h1>
                </div>
              </div>

              {/* Tabs */}
              <Tabs defaultValue="profile" className="space-y-6">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="profile">Profil</TabsTrigger>
                  <TabsTrigger value="rates">Rate Card</TabsTrigger>
                </TabsList>

                <TabsContent value="profile">
                  <AnbieterProfile anbieter={anbieter} />
                </TabsContent>

                <TabsContent value="rates">
                  <AnbieterRateCard anbieter={anbieter} />
                </TabsContent>
              </Tabs>
            </div>
          </main>
        </OrganizationGuard>
      </div>
    </div>
  );
}