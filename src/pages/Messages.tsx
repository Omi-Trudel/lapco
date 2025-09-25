import React, { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Header } from '@/components/layout/Header';
import { Sidebar } from '@/components/layout/Sidebar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { MessageBoard } from '@/components/messages/MessageBoard';
import { supabase } from '@/integrations/supabase/client';
import { MessageCircle } from 'lucide-react';

interface RFP {
  id: string;
  mandate_id: string;
  step_data: any;
  status: string;
  created_at: string;
}

export default function Messages() {
  const { user } = useAuth();
  const [rfps, setRfps] = useState<RFP[]>([]);
  const [selectedRfpId, setSelectedRfpId] = useState<string>('');
  const [loading, setLoading] = useState(true);

  const loadRFPs = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('rfps')
        .select('id, mandate_id, step_data, status, created_at')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setRfps(data || []);
      
      // Auto-select first RFP if available
      if (data && data.length > 0) {
        setSelectedRfpId(data[0].id);
      }
    } catch (error) {
      console.error('Error loading RFPs:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRFPs();
  }, [user]);

  const getRfpDisplayName = (rfp: RFP) => {
    const projectName = rfp.step_data?.projektname || 'Unnamed Project';
    return `${projectName} (${rfp.status})`;
  };

  if (!user) {
    return (
      <div className="min-h-screen flex w-full">
        <Sidebar />
        <div className="flex-1 flex flex-col">
          <Header />
          <main className="flex-1 p-6">
            <Card>
              <CardContent className="p-6">
                <p>Please sign in to access messages.</p>
              </CardContent>
            </Card>
          </main>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen flex w-full">
        <Sidebar />
        <div className="flex-1 flex flex-col">
          <Header />
          <main className="flex-1 p-6">
            <Card>
              <CardContent className="p-6">
                <div className="animate-pulse space-y-4">
                  <div className="h-4 bg-muted rounded w-1/4"></div>
                  <div className="h-32 bg-muted rounded"></div>
                </div>
              </CardContent>
            </Card>
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex w-full">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Header />
        <main className="flex-1 p-6 space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <MessageCircle className="h-8 w-8" />
              <div>
                <h1 className="text-3xl font-bold">Messages</h1>
                <p className="text-muted-foreground">Communicate with bidders in your RFPs</p>
              </div>
            </div>
          </div>

          {rfps.length === 0 ? (
            <Card>
              <CardContent className="p-12 text-center">
                <MessageCircle className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
                <h3 className="text-xl font-semibold mb-2">No RFPs Found</h3>
                <p className="text-muted-foreground mb-6">
                  You need to create an RFP before you can start messaging with bidders.
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Select RFP</CardTitle>
                </CardHeader>
                <CardContent>
                  <Select value={selectedRfpId} onValueChange={setSelectedRfpId}>
                    <SelectTrigger className="w-full max-w-md">
                      <SelectValue placeholder="Choose an RFP to view messages..." />
                    </SelectTrigger>
                    <SelectContent>
                      {rfps.map((rfp) => (
                        <SelectItem key={rfp.id} value={rfp.id}>
                          {getRfpDisplayName(rfp)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </CardContent>
              </Card>

              {selectedRfpId && (
                <div className="h-[600px]">
                  <MessageBoard rfpId={selectedRfpId} />
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}