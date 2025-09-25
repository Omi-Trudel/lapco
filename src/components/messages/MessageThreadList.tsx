import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { MessageCircle, Users, User } from 'lucide-react';
import { MessageThread } from '@/types/messageBoard';
import { cn } from '@/lib/utils';

interface MessageThreadListProps {
  threads: MessageThread[];
  selectedThread: MessageThread | null;
  onThreadSelect: (thread: MessageThread) => void;
}

export function MessageThreadList({ threads, selectedThread, onThreadSelect }: MessageThreadListProps) {
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    
    if (days === 0) {
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } else if (days === 1) {
      return 'Yesterday';
    } else if (days < 7) {
      return `${days} days ago`;
    } else {
      return date.toLocaleDateString();
    }
  };

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="text-lg">Conversations</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <div className="space-y-2">
          {threads.length === 0 ? (
            <div className="p-6 text-center text-muted-foreground">
              <MessageCircle className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <p>No conversations yet</p>
              <p className="text-sm">Start a new conversation to begin messaging</p>
            </div>
          ) : (
            threads.map((thread) => (
              <div
                key={thread.id}
                onClick={() => onThreadSelect(thread)}
                className={cn(
                  "p-4 cursor-pointer border-b border-border hover:bg-muted/50 transition-colors",
                  selectedThread?.id === thread.id && "bg-muted"
                )}
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2">
                    {thread.channel_type === 'public' ? (
                      <Users className="h-4 w-4 text-muted-foreground" />
                    ) : (
                      <User className="h-4 w-4 text-muted-foreground" />
                    )}
                    <Badge variant={thread.channel_type === 'public' ? 'default' : 'secondary'}>
                      {thread.channel_type === 'public' ? 'Public' : 'Private'}
                    </Badge>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {formatDate(thread.updated_at)}
                  </span>
                </div>
                <h4 className="font-medium text-sm mb-1 line-clamp-2">
                  {thread.subject}
                </h4>
                <p className="text-xs text-muted-foreground">
                  {thread.channel_type === 'public' 
                    ? 'All bidders can see this conversation'
                    : 'Private conversation'
                  }
                </p>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
}