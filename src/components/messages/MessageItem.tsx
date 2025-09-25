import React from 'react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Message } from '@/types/messageBoard';
import { cn } from '@/lib/utils';

interface MessageItemProps {
  message: Message;
  isOwnMessage: boolean;
}

export function MessageItem({ message, isOwnMessage }: MessageItemProps) {
  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString();
  };

  const getSenderInitials = () => {
    return message.sender_type === 'buyer' ? 'IC' : 'EC';
  };

  const getSenderLabel = () => {
    return message.sender_type === 'buyer' ? 'Inhouse Counsel' : 'External Counsel';
  };

  return (
    <div className={cn(
      "flex gap-3",
      isOwnMessage && "flex-row-reverse"
    )}>
      <Avatar className="h-8 w-8 flex-shrink-0">
        <AvatarFallback className={cn(
          "text-xs",
          message.sender_type === 'buyer' ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground"
        )}>
          {getSenderInitials()}
        </AvatarFallback>
      </Avatar>
      
      <div className={cn(
        "flex-1 max-w-[80%] space-y-1",
        isOwnMessage && "items-end"
      )}>
        <div className={cn(
          "flex items-center gap-2 text-xs text-muted-foreground",
          isOwnMessage && "flex-row-reverse"
        )}>
          <Badge variant="outline" className="text-xs">
            {getSenderLabel()}
          </Badge>
          <span>{formatTime(message.created_at)}</span>
        </div>
        
        <div className={cn(
          "rounded-lg p-3 shadow-sm",
          isOwnMessage 
            ? "bg-primary text-primary-foreground ml-auto" 
            : "bg-muted"
        )}>
          <div 
            className="prose prose-sm max-w-none"
            dangerouslySetInnerHTML={{ __html: message.content }}
          />
          
          {message.attachments && message.attachments.length > 0 && (
            <div className="mt-2 pt-2 border-t border-border/20">
              <p className="text-xs opacity-75">
                {message.attachments.length} attachment(s)
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}