-- ============================================
-- PHASE 1 COMPLETION: Final Security Fixes (Fixed)
-- ============================================

-- 1. Fix create_password_reset_token with search_path
CREATE OR REPLACE FUNCTION public.create_password_reset_token(
  user_email text,
  ip_addr text DEFAULT NULL,
  user_agent_str text DEFAULT NULL
)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id uuid;
  v_reset_code text;
  v_recent_count int;
BEGIN
  SELECT id INTO v_user_id
  FROM auth.users
  WHERE email = lower(user_email);

  IF v_user_id IS NULL THEN
    RETURN NULL;
  END IF;

  SELECT COUNT(*) INTO v_recent_count
  FROM password_reset_tokens
  WHERE user_id = v_user_id
    AND created_at > now() - interval '1 hour';

  IF v_recent_count >= 5 THEN
    RETURN NULL;
  END IF;

  v_reset_code := lpad(floor(random() * 1000000)::text, 6, '0');

  INSERT INTO password_reset_tokens (
    user_id, reset_code, expires_at, ip_address, user_agent
  ) VALUES (
    v_user_id, v_reset_code, now() + interval '15 minutes', ip_addr, user_agent_str
  );

  RETURN v_reset_code;
END;
$$;

-- 2. Secure password_reset_tokens - Service-role only
DROP POLICY IF EXISTS "Users can view their own unexpired password reset tokens" ON password_reset_tokens;
DROP POLICY IF EXISTS "Users can view own tokens" ON password_reset_tokens;
DROP POLICY IF EXISTS "System insert tokens" ON password_reset_tokens;
DROP POLICY IF EXISTS "System update tokens" ON password_reset_tokens;

CREATE POLICY "password_reset_tokens_no_user_select"
ON password_reset_tokens FOR SELECT USING (false);

CREATE POLICY "password_reset_tokens_no_user_insert"
ON password_reset_tokens FOR INSERT WITH CHECK (false);

CREATE POLICY "password_reset_tokens_no_user_update"
ON password_reset_tokens FOR UPDATE USING (false);

CREATE POLICY "password_reset_tokens_no_user_delete"
ON password_reset_tokens FOR DELETE USING (false);

-- 3. Secure login_attempts - Allow insert for any request (needed for failed logins before auth)
DROP POLICY IF EXISTS "System insert login attempts" ON login_attempts;
DROP POLICY IF EXISTS "Allow insert for login tracking" ON login_attempts;

-- Allow anyone to insert (login tracking happens before/during auth)
CREATE POLICY "login_attempts_allow_insert"
ON login_attempts FOR INSERT WITH CHECK (true);

-- Only allow users to see their own login attempts
DROP POLICY IF EXISTS "Users can view login attempts" ON login_attempts;

CREATE POLICY "login_attempts_own_select"
ON login_attempts FOR SELECT
USING (email = (SELECT email FROM auth.users WHERE id = auth.uid()));

-- 4. Ensure audit_trigger_function has search_path
CREATE OR REPLACE FUNCTION public.audit_trigger_function()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO audit_log (
    entity_type, entity_id, action,
    old_values, new_values, changed_fields,
    user_id, created_at
  ) VALUES (
    TG_TABLE_NAME,
    COALESCE(NEW.id, OLD.id),
    TG_OP,
    CASE WHEN TG_OP IN ('UPDATE', 'DELETE') THEN to_jsonb(OLD) END,
    CASE WHEN TG_OP IN ('INSERT', 'UPDATE') THEN to_jsonb(NEW) END,
    CASE WHEN TG_OP = 'UPDATE' THEN 
      ARRAY(SELECT key FROM jsonb_each(to_jsonb(NEW)) 
            WHERE to_jsonb(NEW)->key IS DISTINCT FROM to_jsonb(OLD)->key)
    END,
    auth.uid(),
    now()
  );
  RETURN COALESCE(NEW, OLD);
END;
$$;