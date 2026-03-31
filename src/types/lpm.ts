/**
 * LPM (Legal Project Management) type definitions
 */

export type LPMTaskStatus = 'not_started' | 'in_progress' | 'in_review' | 'completed' | 'on_hold';
export type LPMTaskPriority = 'critical' | 'high' | 'medium' | 'low';
export type LPMMilestoneStatus = 'upcoming' | 'due' | 'completed' | 'overdue';
export type LPMVisibility = 'shared' | 'internal_only';

export interface LPMProjectSettings {
  id: string;
  mandate_id: string;
  is_active: boolean;
  activated_at: string | null;
  activated_by: string | null;
  awarded_anbieter_id: string | null;
  awarded_rfp_board_id: string | null;
  time_tracking_enabled: boolean;
  notification_settings: Record<string, any>;
  view_mode: string;
  organization_id: string;
  created_at: string;
  updated_at: string;
}

export interface LPMPhase {
  id: string;
  mandate_id: string;
  title: string;
  description: string | null;
  sort_order: number;
  start_date: string | null;
  end_date: string | null;
  color: string;
  organization_id: string;
  created_at: string;
  updated_at: string;
}

export interface LPMTask {
  id: string;
  mandate_id: string;
  phase_id: string;
  work_package_id: string | null;
  parent_task_id: string | null;
  title: string;
  description: string | null;
  status: LPMTaskStatus;
  priority: LPMTaskPriority;
  sort_order: number;
  progress_percentage: number;
  progress_calculation_mode: 'manual' | 'subtask_based' | 'checklist_based';
  assignee_id: string | null;
  assignee_organization_id: string | null;
  start_date: string | null;
  due_date: string | null;
  completed_at: string | null;
  estimated_hours: number | null;
  actual_hours: number;
  timesheet_code: string | null;
  visibility: LPMVisibility;
  tags: string[];
  organization_id: string;
  created_by: string | null;
  created_at: string;
  updated_at: string;
  // Joined data
  assignee?: { display_name: string | null } | null;
  sub_tasks_count?: number;
  sub_tasks_completed?: number;
  comments_count?: number;
  attachments_count?: number;
  has_dependencies?: boolean;
  is_blocked?: boolean;
}

export interface LPMChecklistItem {
  id: string;
  task_id: string;
  title: string;
  is_completed: boolean;
  completed_at: string | null;
  completed_by: string | null;
  sort_order: number;
  created_at: string;
}

export interface LPMTaskComment {
  id: string;
  task_id: string;
  user_id: string;
  content: string;
  mentions: string[];
  parent_comment_id: string | null;
  organization_id: string;
  created_at: string;
  updated_at: string;
  user?: { display_name: string | null } | null;
}

export interface LPMTaskAttachment {
  id: string;
  task_id: string;
  file_name: string;
  file_url: string | null;
  file_size: number | null;
  file_type: string | null;
  link_url: string | null;
  link_title: string | null;
  attachment_type: 'file' | 'link';
  uploaded_by: string | null;
  organization_id: string;
  created_at: string;
}

export interface LPMTaskDependency {
  id: string;
  task_id: string;
  depends_on_task_id: string;
  dependency_type: 'finish_to_start' | 'start_to_start' | 'finish_to_finish';
  created_at: string;
}

export interface LPMActivityLogEntry {
  id: string;
  mandate_id: string;
  task_id: string | null;
  user_id: string | null;
  action: string;
  entity_type: string;
  entity_id: string | null;
  old_value: any;
  new_value: any;
  description: string | null;
  organization_id: string;
  created_at: string;
  user?: { display_name: string | null } | null;
}

export interface LPMMilestone {
  id: string;
  mandate_id: string;
  phase_id: string | null;
  name: string;
  description: string | null;
  due_date: string | null;
  actual_date: string | null;
  status: LPMMilestoneStatus;
  is_contractual: boolean;
  organization_id: string;
  created_at: string;
  updated_at: string;
}

export interface LPMTimeEntry {
  id: string;
  task_id: string;
  user_id: string;
  mandate_id: string;
  date: string;
  hours: number;
  narrative: string | null;
  timesheet_code: string | null;
  billable: boolean;
  organization_id: string;
  created_at: string;
}

// Filter types
export interface LPMFilters {
  assignee_id?: string | null;
  priorities?: LPMTaskPriority[];
  statuses?: LPMTaskStatus[];
  due_date_filter?: 'overdue' | 'this_week' | 'this_month' | 'no_date' | null;
  tags?: string[];
  visibility?: LPMVisibility | null;
  search?: string;
}

// Summary stats
export interface LPMSummaryStats {
  overallProgress: number;
  openTasks: number;
  overdueTasks: number;
  nextDeadline: { date: string; title: string } | null;
  tasksByStatus: Record<LPMTaskStatus, number>;
}
