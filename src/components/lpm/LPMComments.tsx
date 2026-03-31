import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useLPMComments } from '@/hooks/useLPMComments';
import { useAuth } from '@/hooks/useAuth';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { AutoExpandingTextarea } from '@/components/ui/auto-expanding-textarea';
import { Send, Reply } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { de, enUS } from 'date-fns/locale';

interface LPMCommentsProps {
  taskId: string;
  orgId: string;
  readOnly?: boolean;
}

export function LPMComments({ taskId, orgId, readOnly = false }: LPMCommentsProps) {
  const { t, i18n } = useTranslation('lpm');
  const { user } = useAuth();
  const { comments, addComment } = useLPMComments(taskId);
  const [content, setContent] = useState('');
  const [replyTo, setReplyTo] = useState<string | null>(null);

  const locale = i18n.language === 'de' ? de : enUS;

  const handleSend = async () => {
    if (!content.trim() || !user) return;

    // Extract @mentions
    const mentionRegex = /@(\w+(?:\s\w+)?)/g;
    const mentions: string[] = [];
    let match;
    while ((match = mentionRegex.exec(content)) !== null) {
      mentions.push(match[1]);
    }

    await addComment.mutateAsync({
      task_id: taskId,
      user_id: user.id,
      content: content.trim(),
      mentions: mentions as any,
      parent_comment_id: replyTo,
      organization_id: orgId,
    } as any);
    setContent('');
    setReplyTo(null);
  };

  const topLevelComments = comments.filter(c => !c.parent_comment_id);
  const getReplies = (commentId: string) => comments.filter(c => c.parent_comment_id === commentId);

  const renderComment = (comment: typeof comments[0], isReply = false) => {
    const initials = comment.user?.display_name
      ? comment.user.display_name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
      : '??';
    const replies = getReplies(comment.id);

    return (
      <div key={comment.id} className={`${isReply ? 'ml-8 mt-2' : 'mt-3'}`}>
        <div className="flex gap-2">
          <Avatar className="h-7 w-7 shrink-0">
            <AvatarFallback className="text-[10px] bg-primary/10 text-primary">
              {initials}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium">
                {comment.user?.display_name || 'Unknown'}
              </span>
              <span className="text-[10px] text-muted-foreground">
                {formatDistanceToNow(new Date(comment.created_at), { addSuffix: false, locale })} {t('comments.ago')}
              </span>
            </div>
            <p className="text-sm mt-0.5 whitespace-pre-wrap break-words">{comment.content}</p>
            {!readOnly && !isReply && (
              <Button
                variant="ghost"
                size="sm"
                className="h-5 px-1 text-[10px] text-muted-foreground mt-0.5"
                onClick={() => setReplyTo(comment.id)}
              >
                <Reply className="h-3 w-3 mr-0.5" />
                {t('comments.reply')}
              </Button>
            )}
          </div>
        </div>
        {replies.map(r => renderComment(r, true))}
      </div>
    );
  };

  return (
    <div className="space-y-2">
      <h4 className="text-sm font-medium">{t('comments.title')}</h4>

      <div className="max-h-[300px] overflow-y-auto">
        {topLevelComments.length === 0 && (
          <p className="text-xs text-muted-foreground py-2">{t('comments.placeholder')}</p>
        )}
        {topLevelComments.map(c => renderComment(c))}
      </div>

      {!readOnly && (
        <div className="flex gap-2 pt-2 border-t">
          <AutoExpandingTextarea
            placeholder={t('comments.placeholder')}
            value={content}
            onChange={e => setContent(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); }
            }}
            minRows={1}
            maxRows={4}
            className="text-sm"
          />
          <Button
            size="icon"
            variant="ghost"
            onClick={handleSend}
            disabled={!content.trim()}
            className="shrink-0 self-end"
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>
      )}
    </div>
  );
}
