import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { MessageThread } from '@/types/messageBoard';
import { useToast } from '@/hooks/use-toast';

interface ThreadCreationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onThreadCreated: (thread: MessageThread) => void;
  rfpId: string;
}

interface Anbieter {
  id: string;
  name: string;
}

export function ThreadCreationModal({ isOpen, onClose, onThreadCreated, rfpId }: ThreadCreationModalProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [subject, setSubject] = useState('');
  const [channelType, setChannelType] = useState<'public' | 'private'>('public');
  const [selectedAnbieter, setSelectedAnbieter] = useState<string>('');
  const [initialMessage, setInitialMessage] = useState('');
  const [availableAnbieter, setAvailableAnbieter] = useState<Anbieter[]>([]);
  const [isCreating, setIsCreating] = useState(false);

  useEffect(() => {
    if (isOpen && channelType === 'private') {
      loadAvailableAnbieter();
    }
  }, [isOpen, channelType, rfpId]);

  const loadAvailableAnbieter = async () => {
    try {
      const { data, error } = await supabase
        .from('rfp_invitations')
        .select(`
          anbieter_id,
          anbieter (
            id,
            name
          )
        `)
        .eq('rfp_id', rfpId);

      if (error) throw error;

      const anbieter = data
        ?.map(invitation => invitation.anbieter)
        .filter(Boolean) as Anbieter[];

      setAvailableAnbieter(anbieter || []);
    } catch (error) {
      console.error('Error loading anbieter:', error);
    }
  };

  const createThread = async () => {
    if (!user || !subject.trim()) return;

    setIsCreating(true);
    try {
      const threadData = {
        rfp_id: rfpId,
        channel_type: channelType,
        subject: subject.trim(),
        created_by: user.id,
        participant_anbieter_id: channelType === 'private' ? selectedAnbieter : null,
      };

      const { data: thread, error: threadError } = await supabase
        .from('message_threads')
        .insert(threadData)
        .select()
        .single();

      if (threadError) throw threadError;

      // If there's an initial message, send it
      if (initialMessage.trim()) {
        const { error: messageError } = await supabase
          .from('messages')
          .insert({
            thread_id: thread.id,
            sender_user_id: user.id,
            sender_type: 'buyer', // Assuming thread creator is always buyer for now
            content: initialMessage.trim(),
            attachments: [],
            is_draft: false,
          });

        if (messageError) throw messageError;
      }

      onThreadCreated(thread as MessageThread);
      resetForm();
      
      toast({
        title: "Thread created",
        description: `${channelType === 'public' ? 'Public' : 'Private'} thread created successfully`,
      });
    } catch (error) {
      console.error('Error creating thread:', error);
      toast({
        title: "Error",
        description: "Failed to create thread",
        variant: "destructive",
      });
    } finally {
      setIsCreating(false);
    }
  };

  const resetForm = () => {
    setSubject('');
    setChannelType('public');
    setSelectedAnbieter('');
    setInitialMessage('');
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Start New Conversation</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          <div>
            <Label htmlFor="subject">Subject</Label>
            <Input
              id="subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Enter conversation subject..."
              className="mt-1"
            />
          </div>

          <div>
            <Label htmlFor="channel-type">Channel Type</Label>
            <Select value={channelType} onValueChange={(value: 'public' | 'private') => setChannelType(value)}>
              <SelectTrigger className="mt-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="public">Public - All bidders can see</SelectItem>
                <SelectItem value="private">Private - One-on-one conversation</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {channelType === 'private' && (
            <div>
              <Label htmlFor="anbieter">Select Bidder</Label>
              <Select value={selectedAnbieter} onValueChange={setSelectedAnbieter}>
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Choose a bidder..." />
                </SelectTrigger>
                <SelectContent>
                  {availableAnbieter.map((anbieter) => (
                    <SelectItem key={anbieter.id} value={anbieter.id}>
                      {anbieter.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <div>
            <Label htmlFor="initial-message">Initial Message (Optional)</Label>
            <Textarea
              id="initial-message"
              value={initialMessage}
              onChange={(e) => setInitialMessage(e.target.value)}
              placeholder="Start the conversation with a message..."
              rows={4}
              className="mt-1"
            />
          </div>

          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={handleClose}>
              Cancel
            </Button>
            <Button 
              onClick={createThread}
              disabled={!subject.trim() || (channelType === 'private' && !selectedAnbieter) || isCreating}
            >
              {isCreating ? 'Creating...' : 'Create Thread'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}