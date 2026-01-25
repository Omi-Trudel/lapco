-- =====================================================
-- PHASE 1 PART 3: Fix remaining policies + Audit Log + Soft Delete
-- Using correct table name: organization_users
-- =====================================================

-- Fix remaining old SELECT policies with USING(true)
DROP POLICY IF EXISTS "Allow public read access to anbieter" ON anbieter;
DROP POLICY IF EXISTS "Public read access to anbieter profiles" ON anbieter_profiles;
DROP POLICY IF EXISTS "Public read access to rate cards" ON anbieter_rate_cards;
DROP POLICY IF EXISTS "Allow public read access to benchmark" ON benchmark;
DROP POLICY IF EXISTS "Allow public read access to bewertungen" ON bewertungen;

-- Fix budget_alert_history INSERT policy
DROP POLICY IF EXISTS "System can insert alert history" ON budget_alert_history;
CREATE POLICY "Budget system can insert alerts" ON budget_alert_history
  FOR INSERT TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM budget_allocations ba
      JOIN annual_budgets ab ON ba.annual_budget_id = ab.id
      JOIN organization_users ou ON ab.organization_id = ou.organization_id
      WHERE ba.id = budget_alert_history.allocation_id
      AND ou.user_id = auth.uid()
    )
  );

-- =====================================================
-- CREATE AUDIT LOG SYSTEM
-- =====================================================

CREATE TABLE IF NOT EXISTS public.audit_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_type text NOT NULL,
  entity_id uuid NOT NULL,
  action text NOT NULL CHECK (action IN ('INSERT', 'UPDATE', 'DELETE')),
  old_values jsonb,
  new_values jsonb,
  changed_fields text[],
  user_id uuid,
  user_email text,
  organization_id uuid,
  session_id text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_audit_log_entity ON audit_log(entity_type, entity_id);
CREATE INDEX IF NOT EXISTS idx_audit_log_user ON audit_log(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_log_org ON audit_log(organization_id);
CREATE INDEX IF NOT EXISTS idx_audit_log_time ON audit_log(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_log_action ON audit_log(action);

ALTER TABLE audit_log ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admins can view audit logs" ON audit_log;
CREATE POLICY "Admins can view audit logs" ON audit_log
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM organization_users ou
      WHERE ou.user_id = auth.uid()
      AND ou.role IN ('admin', 'systemadmin')
      AND (audit_log.organization_id IS NULL OR ou.organization_id = audit_log.organization_id)
    )
  );

DROP POLICY IF EXISTS "System can insert audit logs" ON audit_log;
CREATE POLICY "System can insert audit logs" ON audit_log
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() IS NOT NULL);

-- Create the audit trigger function
CREATE OR REPLACE FUNCTION public.audit_trigger_function()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id uuid;
  v_org_id uuid;
  v_old_values jsonb;
  v_new_values jsonb;
  v_changed_fields text[];
BEGIN
  v_user_id := auth.uid();
  
  IF TG_OP IN ('UPDATE', 'DELETE') THEN
    v_old_values := to_jsonb(OLD);
    IF v_old_values ? 'organization_id' THEN
      v_org_id := (v_old_values->>'organization_id')::uuid;
    END IF;
  END IF;
  
  IF TG_OP IN ('INSERT', 'UPDATE') THEN
    v_new_values := to_jsonb(NEW);
    IF v_new_values ? 'organization_id' THEN
      v_org_id := (v_new_values->>'organization_id')::uuid;
    END IF;
  END IF;
  
  IF TG_OP = 'UPDATE' THEN
    SELECT array_agg(key) INTO v_changed_fields
    FROM jsonb_each(v_new_values) AS n(key, value)
    WHERE v_old_values->key IS DISTINCT FROM v_new_values->key
    AND key NOT IN ('updated_at', 'created_at');
  END IF;
  
  IF TG_OP = 'UPDATE' AND (v_changed_fields IS NULL OR array_length(v_changed_fields, 1) = 0) THEN
    RETURN NEW;
  END IF;
  
  INSERT INTO audit_log (
    entity_type, entity_id, action,
    old_values, new_values, changed_fields,
    user_id, organization_id, created_at
  ) VALUES (
    TG_TABLE_NAME,
    COALESCE(
      CASE WHEN TG_OP = 'DELETE' THEN (v_old_values->>'id')::uuid ELSE (v_new_values->>'id')::uuid END,
      gen_random_uuid()
    ),
    TG_OP,
    v_old_values,
    v_new_values,
    v_changed_fields,
    v_user_id,
    v_org_id,
    now()
  );
  
  RETURN COALESCE(NEW, OLD);
EXCEPTION WHEN OTHERS THEN
  RAISE WARNING 'Audit logging failed: %', SQLERRM;
  RETURN COALESCE(NEW, OLD);
END;
$$;

-- Create triggers for important tables
DROP TRIGGER IF EXISTS audit_mandates ON mandates;
CREATE TRIGGER audit_mandates
  AFTER INSERT OR UPDATE OR DELETE ON mandates
  FOR EACH ROW EXECUTE FUNCTION audit_trigger_function();

DROP TRIGGER IF EXISTS audit_rfps ON rfps;
CREATE TRIGGER audit_rfps
  AFTER INSERT OR UPDATE OR DELETE ON rfps
  FOR EACH ROW EXECUTE FUNCTION audit_trigger_function();

DROP TRIGGER IF EXISTS audit_invoices ON invoices;
CREATE TRIGGER audit_invoices
  AFTER INSERT OR UPDATE OR DELETE ON invoices
  FOR EACH ROW EXECUTE FUNCTION audit_trigger_function();

DROP TRIGGER IF EXISTS audit_anbieter ON anbieter;
CREATE TRIGGER audit_anbieter
  AFTER INSERT OR UPDATE OR DELETE ON anbieter
  FOR EACH ROW EXECUTE FUNCTION audit_trigger_function();

DROP TRIGGER IF EXISTS audit_organizations ON organizations;
CREATE TRIGGER audit_organizations
  AFTER INSERT OR UPDATE OR DELETE ON organizations
  FOR EACH ROW EXECUTE FUNCTION audit_trigger_function();

DROP TRIGGER IF EXISTS audit_organization_users ON organization_users;
CREATE TRIGGER audit_organization_users
  AFTER INSERT OR UPDATE OR DELETE ON organization_users
  FOR EACH ROW EXECUTE FUNCTION audit_trigger_function();

DROP TRIGGER IF EXISTS audit_profiles ON profiles;
CREATE TRIGGER audit_profiles
  AFTER INSERT OR UPDATE OR DELETE ON profiles
  FOR EACH ROW EXECUTE FUNCTION audit_trigger_function();

DROP TRIGGER IF EXISTS audit_annual_budgets ON annual_budgets;
CREATE TRIGGER audit_annual_budgets
  AFTER INSERT OR UPDATE OR DELETE ON annual_budgets
  FOR EACH ROW EXECUTE FUNCTION audit_trigger_function();

DROP TRIGGER IF EXISTS audit_budget_allocations ON budget_allocations;
CREATE TRIGGER audit_budget_allocations
  AFTER INSERT OR UPDATE OR DELETE ON budget_allocations
  FOR EACH ROW EXECUTE FUNCTION audit_trigger_function();

-- =====================================================
-- ADD SOFT DELETE COLUMNS
-- =====================================================

ALTER TABLE mandates 
  ADD COLUMN IF NOT EXISTS deleted_at timestamptz,
  ADD COLUMN IF NOT EXISTS deleted_by uuid;

ALTER TABLE rfps 
  ADD COLUMN IF NOT EXISTS deleted_at timestamptz,
  ADD COLUMN IF NOT EXISTS deleted_by uuid;

ALTER TABLE invoices 
  ADD COLUMN IF NOT EXISTS deleted_at timestamptz,
  ADD COLUMN IF NOT EXISTS deleted_by uuid;

ALTER TABLE anbieter 
  ADD COLUMN IF NOT EXISTS deleted_at timestamptz,
  ADD COLUMN IF NOT EXISTS deleted_by uuid;

ALTER TABLE work_packages 
  ADD COLUMN IF NOT EXISTS deleted_at timestamptz,
  ADD COLUMN IF NOT EXISTS deleted_by uuid;

ALTER TABLE annual_budgets 
  ADD COLUMN IF NOT EXISTS deleted_at timestamptz,
  ADD COLUMN IF NOT EXISTS deleted_by uuid;

ALTER TABLE budget_allocations 
  ADD COLUMN IF NOT EXISTS deleted_at timestamptz,
  ADD COLUMN IF NOT EXISTS deleted_by uuid;

CREATE INDEX IF NOT EXISTS idx_mandates_deleted ON mandates(deleted_at) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_rfps_deleted ON rfps(deleted_at) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_invoices_deleted ON invoices(deleted_at) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_anbieter_deleted ON anbieter(deleted_at) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_work_packages_deleted ON work_packages(deleted_at) WHERE deleted_at IS NULL;

COMMENT ON TABLE audit_log IS 'Comprehensive audit trail for all important data changes. Created as part of Phase 1 Security & Compliance.';
COMMENT ON FUNCTION audit_trigger_function() IS 'Trigger function that logs all INSERT/UPDATE/DELETE operations to audit_log table.';