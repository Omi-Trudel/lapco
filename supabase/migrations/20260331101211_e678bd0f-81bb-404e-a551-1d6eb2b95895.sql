
-- ============================================
-- LPM (Legal Project Management) Schema
-- Phase 1: All tables, enums, indexes, functions, triggers, RLS
-- ============================================

-- 1. Enum Types
CREATE TYPE lpm_task_status AS ENUM ('not_started', 'in_progress', 'in_review', 'completed', 'on_hold');
CREATE TYPE lpm_task_priority AS ENUM ('critical', 'high', 'medium', 'low');
CREATE TYPE lpm_milestone_status AS ENUM ('upcoming', 'due', 'completed', 'overdue');
CREATE TYPE lpm_visibility AS ENUM ('shared', 'internal_only');

-- 2. lpm_project_settings
CREATE TABLE lpm_project_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  mandate_id UUID NOT NULL REFERENCES mandates(id) ON DELETE CASCADE,
  is_active BOOLEAN DEFAULT false,
  activated_at TIMESTAMPTZ,
  activated_by UUID REFERENCES auth.users(id),
  awarded_anbieter_id UUID REFERENCES anbieter(id),
  awarded_rfp_board_id UUID REFERENCES anbieter_rfp_boards(id),
  time_tracking_enabled BOOLEAN DEFAULT true,
  notification_settings JSONB DEFAULT '{}',
  view_mode TEXT DEFAULT 'kanban',
  organization_id UUID NOT NULL REFERENCES organizations(id),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(mandate_id)
);

-- 3. lpm_phases
CREATE TABLE lpm_phases (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  mandate_id UUID NOT NULL REFERENCES mandates(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  start_date DATE,
  end_date DATE,
  color TEXT DEFAULT '#6366f1',
  organization_id UUID NOT NULL REFERENCES organizations(id),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 4. lpm_tasks
CREATE TABLE lpm_tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  mandate_id UUID NOT NULL REFERENCES mandates(id) ON DELETE CASCADE,
  phase_id UUID NOT NULL REFERENCES lpm_phases(id) ON DELETE CASCADE,
  work_package_id UUID REFERENCES mandate_work_packages(id),
  parent_task_id UUID REFERENCES lpm_tasks(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  status lpm_task_status DEFAULT 'not_started',
  priority lpm_task_priority DEFAULT 'medium',
  sort_order INTEGER NOT NULL DEFAULT 0,
  progress_percentage INTEGER DEFAULT 0 CHECK (progress_percentage >= 0 AND progress_percentage <= 100),
  progress_calculation_mode TEXT DEFAULT 'manual' CHECK (progress_calculation_mode IN ('manual', 'subtask_based', 'checklist_based')),
  assignee_id UUID REFERENCES auth.users(id),
  assignee_organization_id UUID REFERENCES organizations(id),
  start_date DATE,
  due_date DATE,
  completed_at TIMESTAMPTZ,
  estimated_hours NUMERIC,
  actual_hours NUMERIC DEFAULT 0,
  timesheet_code TEXT,
  visibility lpm_visibility DEFAULT 'shared',
  tags JSONB DEFAULT '[]',
  organization_id UUID NOT NULL REFERENCES organizations(id),
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_lpm_tasks_mandate ON lpm_tasks(mandate_id);
CREATE INDEX idx_lpm_tasks_phase ON lpm_tasks(phase_id);
CREATE INDEX idx_lpm_tasks_assignee ON lpm_tasks(assignee_id);
CREATE INDEX idx_lpm_tasks_parent ON lpm_tasks(parent_task_id);
CREATE INDEX idx_lpm_tasks_status ON lpm_tasks(status);
CREATE INDEX idx_lpm_tasks_due_date ON lpm_tasks(due_date);

-- 5. lpm_checklist_items
CREATE TABLE lpm_checklist_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id UUID NOT NULL REFERENCES lpm_tasks(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  is_completed BOOLEAN DEFAULT false,
  completed_at TIMESTAMPTZ,
  completed_by UUID REFERENCES auth.users(id),
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_lpm_checklist_task ON lpm_checklist_items(task_id);

-- 6. lpm_task_comments
CREATE TABLE lpm_task_comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id UUID NOT NULL REFERENCES lpm_tasks(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id),
  content TEXT NOT NULL,
  mentions JSONB DEFAULT '[]',
  parent_comment_id UUID REFERENCES lpm_task_comments(id) ON DELETE CASCADE,
  organization_id UUID NOT NULL REFERENCES organizations(id),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_lpm_comments_task ON lpm_task_comments(task_id);

-- 7. lpm_task_attachments
CREATE TABLE lpm_task_attachments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id UUID NOT NULL REFERENCES lpm_tasks(id) ON DELETE CASCADE,
  file_name TEXT NOT NULL,
  file_url TEXT,
  file_size INTEGER,
  file_type TEXT,
  link_url TEXT,
  link_title TEXT,
  attachment_type TEXT NOT NULL CHECK (attachment_type IN ('file', 'link')),
  uploaded_by UUID REFERENCES auth.users(id),
  organization_id UUID NOT NULL REFERENCES organizations(id),
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_lpm_attachments_task ON lpm_task_attachments(task_id);

-- 8. lpm_task_dependencies
CREATE TABLE lpm_task_dependencies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id UUID NOT NULL REFERENCES lpm_tasks(id) ON DELETE CASCADE,
  depends_on_task_id UUID NOT NULL REFERENCES lpm_tasks(id) ON DELETE CASCADE,
  dependency_type TEXT DEFAULT 'finish_to_start' CHECK (dependency_type IN ('finish_to_start', 'start_to_start', 'finish_to_finish')),
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(task_id, depends_on_task_id),
  CHECK (task_id != depends_on_task_id)
);

-- 9. lpm_activity_log
CREATE TABLE lpm_activity_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  mandate_id UUID NOT NULL REFERENCES mandates(id) ON DELETE CASCADE,
  task_id UUID REFERENCES lpm_tasks(id) ON DELETE SET NULL,
  user_id UUID REFERENCES auth.users(id),
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id UUID,
  old_value JSONB,
  new_value JSONB,
  description TEXT,
  organization_id UUID NOT NULL REFERENCES organizations(id),
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_lpm_activity_mandate ON lpm_activity_log(mandate_id);
CREATE INDEX idx_lpm_activity_task ON lpm_activity_log(task_id);
CREATE INDEX idx_lpm_activity_created ON lpm_activity_log(created_at DESC);

-- 10. lpm_milestones
CREATE TABLE lpm_milestones (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  mandate_id UUID NOT NULL REFERENCES mandates(id) ON DELETE CASCADE,
  phase_id UUID REFERENCES lpm_phases(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  description TEXT,
  due_date DATE,
  actual_date DATE,
  status lpm_milestone_status DEFAULT 'upcoming',
  is_contractual BOOLEAN DEFAULT false,
  organization_id UUID NOT NULL REFERENCES organizations(id),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 11. lpm_time_entries
CREATE TABLE lpm_time_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id UUID NOT NULL REFERENCES lpm_tasks(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id),
  mandate_id UUID NOT NULL REFERENCES mandates(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  hours NUMERIC NOT NULL CHECK (hours > 0),
  narrative TEXT,
  timesheet_code TEXT,
  billable BOOLEAN DEFAULT true,
  organization_id UUID NOT NULL REFERENCES organizations(id),
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================
-- RLS Policies
-- ============================================

ALTER TABLE lpm_project_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE lpm_phases ENABLE ROW LEVEL SECURITY;
ALTER TABLE lpm_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE lpm_checklist_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE lpm_task_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE lpm_task_attachments ENABLE ROW LEVEL SECURITY;
ALTER TABLE lpm_task_dependencies ENABLE ROW LEVEL SECURITY;
ALTER TABLE lpm_activity_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE lpm_milestones ENABLE ROW LEVEL SECURITY;
ALTER TABLE lpm_time_entries ENABLE ROW LEVEL SECURITY;

-- Buy-side: org members can access their org's LPM data
CREATE POLICY "org_members_lpm_project_settings" ON lpm_project_settings
  FOR ALL TO authenticated
  USING (organization_id IN (SELECT organization_id FROM organization_users WHERE user_id = auth.uid()));

CREATE POLICY "org_members_lpm_phases" ON lpm_phases
  FOR ALL TO authenticated
  USING (organization_id IN (SELECT organization_id FROM organization_users WHERE user_id = auth.uid()));

CREATE POLICY "org_members_lpm_tasks" ON lpm_tasks
  FOR ALL TO authenticated
  USING (organization_id IN (SELECT organization_id FROM organization_users WHERE user_id = auth.uid()));

CREATE POLICY "org_members_lpm_checklist_items" ON lpm_checklist_items
  FOR ALL TO authenticated
  USING (task_id IN (SELECT id FROM lpm_tasks WHERE organization_id IN (SELECT organization_id FROM organization_users WHERE user_id = auth.uid())));

CREATE POLICY "org_members_lpm_task_comments" ON lpm_task_comments
  FOR ALL TO authenticated
  USING (organization_id IN (SELECT organization_id FROM organization_users WHERE user_id = auth.uid()));

CREATE POLICY "org_members_lpm_task_attachments" ON lpm_task_attachments
  FOR ALL TO authenticated
  USING (organization_id IN (SELECT organization_id FROM organization_users WHERE user_id = auth.uid()));

CREATE POLICY "org_members_lpm_task_dependencies" ON lpm_task_dependencies
  FOR ALL TO authenticated
  USING (task_id IN (SELECT id FROM lpm_tasks WHERE organization_id IN (SELECT organization_id FROM organization_users WHERE user_id = auth.uid())));

CREATE POLICY "org_members_lpm_activity_log" ON lpm_activity_log
  FOR ALL TO authenticated
  USING (organization_id IN (SELECT organization_id FROM organization_users WHERE user_id = auth.uid()));

CREATE POLICY "org_members_lpm_milestones" ON lpm_milestones
  FOR ALL TO authenticated
  USING (organization_id IN (SELECT organization_id FROM organization_users WHERE user_id = auth.uid()));

CREATE POLICY "org_members_lpm_time_entries" ON lpm_time_entries
  FOR ALL TO authenticated
  USING (organization_id IN (SELECT organization_id FROM organization_users WHERE user_id = auth.uid()));

-- Sell-side: external users can read shared tasks for awarded mandates
CREATE POLICY "external_lpm_tasks_select" ON lpm_tasks
  FOR SELECT TO authenticated
  USING (
    visibility = 'shared'
    AND mandate_id IN (
      SELECT m.id FROM mandates m
      JOIN rfps r ON r.mandate_id = m.id
      JOIN rfp_invitations ri ON ri.rfp_id = r.id
      JOIN anbieter a ON a.id = ri.anbieter_id
      JOIN external_user_anbieter eua ON eua.anbieter_id = a.id
      JOIN external_users eu ON eu.id = eua.external_user_id
      WHERE eu.user_id = auth.uid()
      AND ri.status = 'accepted'
    )
  );

CREATE POLICY "external_lpm_phases_select" ON lpm_phases
  FOR SELECT TO authenticated
  USING (
    mandate_id IN (
      SELECT m.id FROM mandates m
      JOIN rfps r ON r.mandate_id = m.id
      JOIN rfp_invitations ri ON ri.rfp_id = r.id
      JOIN anbieter a ON a.id = ri.anbieter_id
      JOIN external_user_anbieter eua ON eua.anbieter_id = a.id
      JOIN external_users eu ON eu.id = eua.external_user_id
      WHERE eu.user_id = auth.uid()
      AND ri.status = 'accepted'
    )
  );

CREATE POLICY "external_lpm_comments_select" ON lpm_task_comments
  FOR SELECT TO authenticated
  USING (
    task_id IN (
      SELECT id FROM lpm_tasks WHERE visibility = 'shared'
      AND mandate_id IN (
        SELECT m.id FROM mandates m
        JOIN rfps r ON r.mandate_id = m.id
        JOIN rfp_invitations ri ON ri.rfp_id = r.id
        JOIN anbieter a ON a.id = ri.anbieter_id
        JOIN external_user_anbieter eua ON eua.anbieter_id = a.id
        JOIN external_users eu ON eu.id = eua.external_user_id
        WHERE eu.user_id = auth.uid()
        AND ri.status = 'accepted'
      )
    )
  );

CREATE POLICY "external_lpm_checklist_select" ON lpm_checklist_items
  FOR SELECT TO authenticated
  USING (
    task_id IN (
      SELECT id FROM lpm_tasks WHERE visibility = 'shared'
      AND mandate_id IN (
        SELECT m.id FROM mandates m
        JOIN rfps r ON r.mandate_id = m.id
        JOIN rfp_invitations ri ON ri.rfp_id = r.id
        JOIN anbieter a ON a.id = ri.anbieter_id
        JOIN external_user_anbieter eua ON eua.anbieter_id = a.id
        JOIN external_users eu ON eu.id = eua.external_user_id
        WHERE eu.user_id = auth.uid()
        AND ri.status = 'accepted'
      )
    )
  );

CREATE POLICY "external_lpm_attachments_select" ON lpm_task_attachments
  FOR SELECT TO authenticated
  USING (
    task_id IN (
      SELECT id FROM lpm_tasks WHERE visibility = 'shared'
      AND mandate_id IN (
        SELECT m.id FROM mandates m
        JOIN rfps r ON r.mandate_id = m.id
        JOIN rfp_invitations ri ON ri.rfp_id = r.id
        JOIN anbieter a ON a.id = ri.anbieter_id
        JOIN external_user_anbieter eua ON eua.anbieter_id = a.id
        JOIN external_users eu ON eu.id = eua.external_user_id
        WHERE eu.user_id = auth.uid()
        AND ri.status = 'accepted'
      )
    )
  );

CREATE POLICY "external_lpm_activity_select" ON lpm_activity_log
  FOR SELECT TO authenticated
  USING (
    mandate_id IN (
      SELECT m.id FROM mandates m
      JOIN rfps r ON r.mandate_id = m.id
      JOIN rfp_invitations ri ON ri.rfp_id = r.id
      JOIN anbieter a ON a.id = ri.anbieter_id
      JOIN external_user_anbieter eua ON eua.anbieter_id = a.id
      JOIN external_users eu ON eu.id = eua.external_user_id
      WHERE eu.user_id = auth.uid()
      AND ri.status = 'accepted'
    )
  );

-- ============================================
-- Functions & Triggers
-- ============================================

-- Auto-calculate work package progress from child tasks
CREATE OR REPLACE FUNCTION calculate_work_package_progress(wp_task_id UUID)
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
DECLARE
  child_count INTEGER;
  completed_weight NUMERIC;
BEGIN
  SELECT COUNT(*), COALESCE(SUM(progress_percentage), 0)
  INTO child_count, completed_weight
  FROM lpm_tasks 
  WHERE parent_task_id = wp_task_id;
  
  IF child_count = 0 THEN
    RETURN (SELECT progress_percentage FROM lpm_tasks WHERE id = wp_task_id);
  END IF;
  
  RETURN ROUND(completed_weight / child_count);
END;
$$;

-- Auto-calculate phase progress from its tasks
CREATE OR REPLACE FUNCTION calculate_phase_progress(p_phase_id UUID)
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
BEGIN
  RETURN (
    SELECT COALESCE(ROUND(AVG(
      CASE 
        WHEN progress_calculation_mode = 'subtask_based' 
        THEN calculate_work_package_progress(id)
        ELSE progress_percentage 
      END
    )), 0)
    FROM lpm_tasks 
    WHERE phase_id = p_phase_id 
    AND parent_task_id IS NULL
  );
END;
$$;

-- Auto-calculate overall mandate progress
CREATE OR REPLACE FUNCTION calculate_mandate_progress(p_mandate_id UUID)
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
BEGIN
  RETURN (
    SELECT COALESCE(ROUND(AVG(calculate_phase_progress(id))), 0)
    FROM lpm_phases 
    WHERE mandate_id = p_mandate_id
  );
END;
$$;

-- Trigger: auto-update parent task progress when child task changes
CREATE OR REPLACE FUNCTION trigger_update_parent_progress()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
BEGIN
  IF NEW.parent_task_id IS NOT NULL THEN
    UPDATE lpm_tasks 
    SET progress_percentage = calculate_work_package_progress(NEW.parent_task_id),
        updated_at = now()
    WHERE id = NEW.parent_task_id
    AND progress_calculation_mode = 'subtask_based';
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER lpm_task_progress_update
  AFTER INSERT OR UPDATE OF progress_percentage, status ON lpm_tasks
  FOR EACH ROW
  EXECUTE FUNCTION trigger_update_parent_progress();

-- Trigger: auto-update progress from checklist
CREATE OR REPLACE FUNCTION trigger_update_checklist_progress()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
DECLARE
  total_items INTEGER;
  completed_items INTEGER;
  v_task_id UUID;
BEGIN
  v_task_id := COALESCE(NEW.task_id, OLD.task_id);
  
  SELECT COUNT(*), COUNT(*) FILTER (WHERE is_completed = true)
  INTO total_items, completed_items
  FROM lpm_checklist_items
  WHERE task_id = v_task_id;
  
  IF total_items > 0 THEN
    UPDATE lpm_tasks 
    SET progress_percentage = ROUND((completed_items::NUMERIC / total_items) * 100),
        updated_at = now()
    WHERE id = v_task_id
    AND progress_calculation_mode = 'checklist_based';
  END IF;
  
  RETURN COALESCE(NEW, OLD);
END;
$$;

CREATE TRIGGER lpm_checklist_progress_update
  AFTER INSERT OR UPDATE OR DELETE ON lpm_checklist_items
  FOR EACH ROW
  EXECUTE FUNCTION trigger_update_checklist_progress();

-- Activity log trigger for task changes
CREATE OR REPLACE FUNCTION trigger_lpm_activity_log()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
BEGIN
  IF TG_OP = 'UPDATE' THEN
    IF OLD.status IS DISTINCT FROM NEW.status THEN
      INSERT INTO lpm_activity_log (mandate_id, task_id, user_id, action, entity_type, entity_id, old_value, new_value, description, organization_id)
      VALUES (NEW.mandate_id, NEW.id, auth.uid(), 'status_changed', 'task', NEW.id, 
              to_jsonb(OLD.status), to_jsonb(NEW.status),
              'Status: ' || OLD.status || ' → ' || NEW.status,
              NEW.organization_id);
    END IF;
    IF OLD.assignee_id IS DISTINCT FROM NEW.assignee_id THEN
      INSERT INTO lpm_activity_log (mandate_id, task_id, user_id, action, entity_type, entity_id, old_value, new_value, description, organization_id)
      VALUES (NEW.mandate_id, NEW.id, auth.uid(), 'assignee_changed', 'task', NEW.id,
              to_jsonb(OLD.assignee_id), to_jsonb(NEW.assignee_id),
              'Verantwortlicher geändert',
              NEW.organization_id);
    END IF;
    IF OLD.priority IS DISTINCT FROM NEW.priority THEN
      INSERT INTO lpm_activity_log (mandate_id, task_id, user_id, action, entity_type, entity_id, old_value, new_value, description, organization_id)
      VALUES (NEW.mandate_id, NEW.id, auth.uid(), 'priority_changed', 'task', NEW.id,
              to_jsonb(OLD.priority), to_jsonb(NEW.priority),
              'Priorität: ' || OLD.priority || ' → ' || NEW.priority,
              NEW.organization_id);
    END IF;
    IF OLD.progress_percentage IS DISTINCT FROM NEW.progress_percentage THEN
      INSERT INTO lpm_activity_log (mandate_id, task_id, user_id, action, entity_type, entity_id, old_value, new_value, description, organization_id)
      VALUES (NEW.mandate_id, NEW.id, auth.uid(), 'progress_updated', 'task', NEW.id,
              to_jsonb(OLD.progress_percentage), to_jsonb(NEW.progress_percentage),
              'Fortschritt: ' || OLD.progress_percentage || '% → ' || NEW.progress_percentage || '%',
              NEW.organization_id);
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER lpm_task_activity_log
  AFTER UPDATE ON lpm_tasks
  FOR EACH ROW
  EXECUTE FUNCTION trigger_lpm_activity_log();

-- Auto-set completed_at when status changes to completed
CREATE OR REPLACE FUNCTION trigger_lpm_task_completed()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
BEGIN
  IF NEW.status = 'completed' AND OLD.status != 'completed' THEN
    NEW.completed_at = now();
    NEW.progress_percentage = 100;
  END IF;
  IF NEW.status != 'completed' AND OLD.status = 'completed' THEN
    NEW.completed_at = NULL;
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER lpm_task_completed_trigger
  BEFORE UPDATE OF status ON lpm_tasks
  FOR EACH ROW
  EXECUTE FUNCTION trigger_lpm_task_completed();

-- updated_at trigger
CREATE TRIGGER lpm_project_settings_updated_at BEFORE UPDATE ON lpm_project_settings FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER lpm_phases_updated_at BEFORE UPDATE ON lpm_phases FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER lpm_tasks_updated_at BEFORE UPDATE ON lpm_tasks FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER lpm_task_comments_updated_at BEFORE UPDATE ON lpm_task_comments FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER lpm_milestones_updated_at BEFORE UPDATE ON lpm_milestones FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
