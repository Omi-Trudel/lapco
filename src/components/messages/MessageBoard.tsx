import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { MessageCircle, Plus } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { MessageThreadList } from './MessageThreadList';
import { MessageThread } from './MessageThread';
import { ThreadCreationModal } from './ThreadCreationModal';
import { MessageThread as MessageThreadType } from '@/types/messageBoard';
import { useToast } from '@/hooks/use-toast';

interface MessageBoardProps {
  rfpId: string;
}

export function MessageBoard({ rfpId }: MessageBoardProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [threads, setThreads] = useState<MessageThreadType[]>([]);
  const [selectedThread, setSelectedThread] = useState<MessageThreadType | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadThreads = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('message_threads')
        .select('*')
        .eq('rfp_id', rfpId)
        .eq('is_archived', false)
        .order('updated_at', { ascending: false });

      if (error) throw error;
      setThreads((data || []) as MessageThreadType[]);
    } catch (error) {
      console.error('Error loading threads:', error);
      toast({
        title: "Error",
        description: "Failed to load message threads",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadThreads();

    // Set up realtime subscription for threads
    const threadsSubscription = supabase
      .channel('message_threads_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'message_threads',
          filter: `rfp_id=eq.${rfpId}`,
        },
        () => {
          loadThreads();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(threadsSubscription);
    };
  }, [rfpId, user]);

  const handleThreadCreated = (newThread: MessageThreadType) => {
    setThreads(prev => [newThread, ...prev]);
    setSelectedThread(newThread);
    setIsCreateModalOpen(false);
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="animate-pulse space-y-4">
            <div className="h-4 bg-muted rounded w-1/4"></div>
            <div className="h-32 bg-muted rounded"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="h-full flex flex-col space-y-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <MessageCircle className="h-5 w-5" />
            Messages
          </CardTitle>
          <Button onClick={() => setIsCreateModalOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />
            New Message
          </Button>
        </CardHeader>
      </Card>

      <div className="flex-1 flex gap-4">
        <div className="w-1/3">
          <MessageThreadList
            threads={threads}
            selectedThread={selectedThread}
            onThreadSelect={setSelectedThread}
          />
        </div>
        <div className="flex-1">
          {selectedThread ? (
            <MessageThread thread={selectedThread} />
          ) : (
            <Card className="h-full">
              <CardContent className="flex items-center justify-center h-full">
                <div className="text-center text-muted-foreground">
                  <MessageCircle className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>Select a conversation to start messaging</p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      <ThreadCreationModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onThreadCreated={handleThreadCreated}
        rfpId={rfpId}
      />
    </div>
  );
}