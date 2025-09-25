import React, { useState, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { RichTextEditor } from '@/components/ui/rich-text-editor';
import { Send, Save } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useUserProfile } from '@/hooks/useUserProfile';
import { supabase } from '@/integrations/supabase/client';
import { Message } from '@/types/messageBoard';
import { useToast } from '@/hooks/use-toast';

interface MessageComposerProps {
  threadId: string;
  onMessageSent: (message: Message) => void;
}

export function MessageComposer({ threadId, onMessageSent }: MessageComposerProps) {
  const { user } = useAuth();
  const { userType } = useUserProfile();
  const { toast } = useToast();
  const [content, setContent] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [isSavingDraft, setIsSavingDraft] = useState(false);

  const getSenderType = () => {
    return userType === 'external' ? 'bidder' : 'buyer';
  };

  const sendMessage = async () => {
    if (!user || !content.trim()) return;

    setIsSending(true);
    try {
      const { data, error } = await supabase
        .from('messages')
        .insert({
          thread_id: threadId,
          sender_user_id: user.id,
          sender_type: getSenderType(),
          content: content.trim(),
          attachments: [],
          is_draft: false,
        })
        .select()
        .single();

      if (error) throw error;

      onMessageSent(data as Message);
      setContent('');
      
      // Clear any existing draft
      await supabase
        .from('message_drafts')
        .delete()
        .eq('thread_id', threadId)
        .eq('user_id', user.id);

      toast({
        title: "Message sent",
        description: "Your message has been sent successfully",
      });
    } catch (error) {
      console.error('Error sending message:', error);
      toast({
        title: "Error",
        description: "Failed to send message",
        variant: "destructive",
      });
    } finally {
      setIsSending(false);
    }
  };

  const saveDraft = async () => {
    if (!user || !content.trim()) return;

    setIsSavingDraft(true);
    try {
      await supabase
        .from('message_drafts')
        .upsert({
          thread_id: threadId,
          user_id: user.id,
          content: content.trim(),
          attachments: [],
        });

      toast({
        title: "Draft saved",
        description: "Your draft has been saved",
      });
    } catch (error) {
      console.error('Error saving draft:', error);
      toast({
        title: "Error",
        description: "Failed to save draft",
        variant: "destructive",
      });
    } finally {
      setIsSavingDraft(false);
    }
  };

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey) && !isSending) {
      e.preventDefault();
      sendMessage();
    }
  }, [content, isSending]);

  // Load existing draft when component mounts
  React.useEffect(() => {
    if (!user) return;

    const loadDraft = async () => {
      const { data } = await supabase
        .from('message_drafts')
        .select('content')
        .eq('thread_id', threadId)
        .eq('user_id', user.id)
        .single();

      if (data?.content) {
        setContent(data.content);
      }
    };

    loadDraft();
  }, [threadId, user]);

  return (
    <div className="space-y-3">
      <RichTextEditor
        value={content}
        onChange={setContent}
        placeholder="Type your message..."
        rows={4}
      />
      
      <div className="flex justify-between items-center">
        <div className="text-xs text-muted-foreground">
          Press Cmd/Ctrl + Enter to send
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={saveDraft}
            disabled={!content.trim() || isSavingDraft}
          >
            <Save className="h-4 w-4 mr-2" />
            {isSavingDraft ? 'Saving...' : 'Save Draft'}
          </Button>
          <Button
            onClick={sendMessage}
            disabled={!content.trim() || isSending}
            size="sm"
          >
            <Send className="h-4 w-4 mr-2" />
            {isSending ? 'Sending...' : 'Send'}
          </Button>
        </div>
      </div>
    </div>
  );
}