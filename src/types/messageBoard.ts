export interface MessageThread {
  id: string;
  rfp_id: string;
  channel_type: 'private' | 'public';
  subject: string;
  created_by: string;
  participant_anbieter_id?: string | null;
  created_at: string;
  updated_at: string;
  is_archived: boolean;
}

export interface Message {
  id: string;
  thread_id: string;
  sender_user_id: string;
  sender_type: 'buyer' | 'bidder';
  content: string;
  attachments: any[];
  is_draft: boolean;
  created_at: string;
  updated_at: string;
  parent_message_id?: string | null;
}

export interface MessageReadStatus {
  id: string;
  message_id: string;
  user_id: string;
  read_at: string;
}

export interface MessageDraft {
  id: string;
  thread_id?: string;
  user_id: string;
  content: string;
  attachments: any[];
  created_at: string;
  updated_at: string;
}

export interface ThreadWithMessages extends MessageThread {
  messages: Message[];
  unreadCount: number;
}