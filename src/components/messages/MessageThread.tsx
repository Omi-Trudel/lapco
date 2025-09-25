import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Users, User } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { MessageComposer } from './MessageComposer';
import { MessageItem } from './MessageItem';
import { MessageThread as MessageThreadType, Message } from '@/types/messageBoard';
import { useToast } from '@/hooks/use-toast';

interface MessageThreadProps {
  thread: MessageThreadType;
}

export function MessageThread({ thread }: MessageThreadProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const loadMessages = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('messages')
        .select('*')
        .eq('thread_id', thread.id)
        .eq('is_draft', false)
        .order('created_at', { ascending: true });

      if (error) throw error;
      setMessages((data || []) as Message[]);
    } catch (error) {
      console.error('Error loading messages:', error);
      toast({
        title: "Error",
        description: "Failed to load messages",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMessages();

    // Set up realtime subscription for messages
    const messagesSubscription = supabase
      .channel('messages_changes')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `thread_id=eq.${thread.id}`,
        },
        (payload) => {
          const newMessage = payload.new as Message;
          if (!newMessage.is_draft) {
            setMessages(prev => [...prev, newMessage]);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(messagesSubscription);
    };
  }, [thread.id, user]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleMessageSent = (newMessage: Message) => {
    setMessages(prev => [...prev, newMessage]);
  };

  if (loading) {
    return (
      <Card className="h-full">
        <CardContent className="p-6">
          <div className="animate-pulse space-y-4">
            <div className="h-4 bg-muted rounded w-1/4"></div>
            <div className="space-y-3">
              <div className="h-16 bg-muted rounded"></div>
              <div className="h-16 bg-muted rounded"></div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="flex-shrink-0">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            {thread.channel_type === 'public' ? (
              <Users className="h-5 w-5" />
            ) : (
              <User className="h-5 w-5" />
            )}
            {thread.subject}
          </CardTitle>
          <Badge variant={thread.channel_type === 'public' ? 'default' : 'secondary'}>
            {thread.channel_type === 'public' ? 'Public' : 'Private'}
          </Badge>
        </div>
        {thread.channel_type === 'public' && (
          <p className="text-sm text-muted-foreground">
            All bidders can see this conversation
          </p>
        )}
      </CardHeader>
      
      <CardContent className="flex-1 flex flex-col p-0">
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.length === 0 ? (
            <div className="text-center text-muted-foreground py-8">
              <p>No messages in this conversation yet.</p>
              <p className="text-sm">Be the first to start the discussion!</p>
            </div>
          ) : (
            messages.map((message) => (
              <MessageItem
                key={message.id}
                message={message}
                isOwnMessage={message.sender_user_id === user?.id}
              />
            ))
          )}
          <div ref={messagesEndRef} />
        </div>
        
        <div className="flex-shrink-0 border-t border-border p-4">
          <MessageComposer
            threadId={thread.id}
            onMessageSent={handleMessageSent}
          />
        </div>
      </CardContent>
    </Card>
  );
}