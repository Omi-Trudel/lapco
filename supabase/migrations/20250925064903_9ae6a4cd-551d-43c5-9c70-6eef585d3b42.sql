-- Create message board system tables for eRfP platform

-- Message threads for organizing conversations
CREATE TABLE message_threads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  rfp_id uuid NOT NULL REFERENCES rfps(id) ON DELETE CASCADE,
  channel_type TEXT NOT NULL CHECK (channel_type IN ('private', 'public')),
  subject TEXT NOT NULL,
  created_by uuid NOT NULL,
  participant_anbieter_id uuid REFERENCES anbieter(id), -- NULL for public channels
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  is_archived BOOLEAN DEFAULT FALSE
);

-- Individual messages within threads
CREATE TABLE messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  thread_id uuid NOT NULL REFERENCES message_threads(id) ON DELETE CASCADE,
  sender_user_id uuid NOT NULL,
  sender_type TEXT NOT NULL CHECK (sender_type IN ('buyer', 'bidder')),
  content TEXT NOT NULL, -- Rich text content
  attachments JSONB DEFAULT '[]'::jsonb,
  is_draft BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  parent_message_id uuid REFERENCES messages(id) -- For threading replies
);

-- Message read status tracking
CREATE TABLE message_read_status (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  message_id uuid NOT NULL REFERENCES messages(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  read_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(message_id, user_id)
);

-- Draft messages storage
CREATE TABLE message_drafts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  thread_id uuid REFERENCES message_threads(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  content TEXT NOT NULL,
  attachments JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(thread_id, user_id) -- One draft per user per thread
);

-- Enable RLS on all tables
ALTER TABLE message_threads ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE message_read_status ENABLE ROW LEVEL SECURITY;
ALTER TABLE message_drafts ENABLE ROW LEVEL SECURITY;

-- RLS Policies for message_threads
CREATE POLICY "Buyers can view all threads for their RFPs" ON message_threads
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM rfps r 
      WHERE r.id = rfp_id AND r.user_id = auth.uid()
    )
  );

CREATE POLICY "Bidders can view public threads and their private threads" ON message_threads
  FOR SELECT USING (
    channel_type = 'public' AND EXISTS (
      SELECT 1 FROM rfp_invitations ri 
      WHERE ri.rfp_id = message_threads.rfp_id 
      AND EXISTS (
        SELECT 1 FROM external_user_anbieter eua
        JOIN external_users eu ON eu.id = eua.external_user_id
        WHERE eua.anbieter_id = ri.anbieter_id AND eu.user_id = auth.uid()
      )
    )
    OR 
    (channel_type = 'private' AND participant_anbieter_id IS NOT NULL AND EXISTS (
      SELECT 1 FROM external_user_anbieter eua
      JOIN external_users eu ON eu.id = eua.external_user_id
      WHERE eua.anbieter_id = participant_anbieter_id AND eu.user_id = auth.uid()
    ))
  );

CREATE POLICY "Buyers can create threads for their RFPs" ON message_threads
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM rfps r 
      WHERE r.id = rfp_id AND r.user_id = auth.uid()
    ) AND created_by = auth.uid()
  );

CREATE POLICY "Bidders can create threads for RFPs they're invited to" ON message_threads
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM rfp_invitations ri 
      WHERE ri.rfp_id = message_threads.rfp_id 
      AND EXISTS (
        SELECT 1 FROM external_user_anbieter eua
        JOIN external_users eu ON eu.id = eua.external_user_id
        WHERE eua.anbieter_id = ri.anbieter_id AND eu.user_id = auth.uid()
      )
    ) AND created_by = auth.uid()
  );

-- RLS Policies for messages
CREATE POLICY "Users can view messages in accessible threads" ON messages
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM message_threads mt 
      WHERE mt.id = thread_id 
      AND (
        -- Buyer access
        EXISTS (
          SELECT 1 FROM rfps r 
          WHERE r.id = mt.rfp_id AND r.user_id = auth.uid()
        )
        OR
        -- Bidder access to public threads
        (mt.channel_type = 'public' AND EXISTS (
          SELECT 1 FROM rfp_invitations ri 
          WHERE ri.rfp_id = mt.rfp_id 
          AND EXISTS (
            SELECT 1 FROM external_user_anbieter eua
            JOIN external_users eu ON eu.id = eua.external_user_id
            WHERE eua.anbieter_id = ri.anbieter_id AND eu.user_id = auth.uid()
          )
        ))
        OR
        -- Bidder access to their private threads
        (mt.channel_type = 'private' AND mt.participant_anbieter_id IS NOT NULL AND EXISTS (
          SELECT 1 FROM external_user_anbieter eua
          JOIN external_users eu ON eu.id = eua.external_user_id
          WHERE eua.anbieter_id = mt.participant_anbieter_id AND eu.user_id = auth.uid()
        ))
      )
    )
  );

CREATE POLICY "Users can create messages in accessible threads" ON messages
  FOR INSERT WITH CHECK (
    sender_user_id = auth.uid() AND
    EXISTS (
      SELECT 1 FROM message_threads mt 
      WHERE mt.id = thread_id 
      AND (
        -- Buyer access
        EXISTS (
          SELECT 1 FROM rfps r 
          WHERE r.id = mt.rfp_id AND r.user_id = auth.uid()
        )
        OR
        -- Bidder access
        EXISTS (
          SELECT 1 FROM rfp_invitations ri 
          WHERE ri.rfp_id = mt.rfp_id 
          AND EXISTS (
            SELECT 1 FROM external_user_anbieter eua
            JOIN external_users eu ON eu.id = eua.external_user_id
            WHERE eua.anbieter_id = ri.anbieter_id AND eu.user_id = auth.uid()
          )
        )
      )
    )
  );

-- RLS Policies for message_read_status
CREATE POLICY "Users can manage their own read status" ON message_read_status
  FOR ALL USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- RLS Policies for message_drafts
CREATE POLICY "Users can manage their own drafts" ON message_drafts
  FOR ALL USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- Create indexes for performance
CREATE INDEX idx_message_threads_rfp_id ON message_threads(rfp_id);
CREATE INDEX idx_message_threads_participant ON message_threads(participant_anbieter_id);
CREATE INDEX idx_messages_thread_id ON messages(thread_id);
CREATE INDEX idx_messages_sender ON messages(sender_user_id);
CREATE INDEX idx_message_read_status_message_user ON message_read_status(message_id, user_id);
CREATE INDEX idx_message_drafts_thread_user ON message_drafts(thread_id, user_id);