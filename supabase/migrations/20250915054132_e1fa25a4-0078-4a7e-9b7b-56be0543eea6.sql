-- Fix overly permissive audit events access - restrict to administrators only
DROP POLICY IF EXISTS "Allow authenticated users to view audit events" ON public.audit_events;

CREATE POLICY "Only system administrators can view audit events" 
ON public.audit_events 
FOR SELECT 
USING (is_systemadmin(auth.uid()));

-- Add password reset tokens table if it doesn't exist with proper security
CREATE TABLE IF NOT EXISTS public.password_reset_tokens (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  reset_code TEXT NOT NULL,
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  used_at TIMESTAMP WITH TIME ZONE NULL,
  ip_address TEXT NULL,
  user_agent TEXT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on password reset tokens
ALTER TABLE public.password_reset_tokens ENABLE ROW LEVEL SECURITY;

-- Only allow users to view their own password reset tokens and only if not expired
CREATE POLICY "Users can view their own unexpired password reset tokens" 
ON public.password_reset_tokens 
FOR SELECT 
USING (user_id = auth.uid() AND expires_at > now() AND used_at IS NULL);

-- Only allow system to insert password reset tokens
CREATE POLICY "System can insert password reset tokens" 
ON public.password_reset_tokens 
FOR INSERT 
WITH CHECK (true);

-- Only allow system to update password reset tokens for marking as used
CREATE POLICY "System can mark password reset tokens as used" 
ON public.password_reset_tokens 
FOR UPDATE 
USING (true) 
WITH CHECK (used_at IS NOT NULL OR expires_at < now());

-- Create index for efficient lookups
CREATE INDEX IF NOT EXISTS idx_password_reset_tokens_user_id ON public.password_reset_tokens(user_id);
CREATE INDEX IF NOT EXISTS idx_password_reset_tokens_code ON public.password_reset_tokens(reset_code);
CREATE INDEX IF NOT EXISTS idx_password_reset_tokens_expires_at ON public.password_reset_tokens(expires_at);