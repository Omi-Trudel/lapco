-- Create budget alert history table
CREATE TABLE public.budget_alert_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  allocation_id UUID NOT NULL REFERENCES public.budget_allocations(id) ON DELETE CASCADE,
  alert_level TEXT NOT NULL CHECK (alert_level IN ('warning', 'critical')),
  utilization_at_alert NUMERIC NOT NULL,
  sent_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.budget_alert_history ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Organization members can view alert history"
ON public.budget_alert_history FOR SELECT
USING (
  allocation_id IN (
    SELECT ba.id FROM public.budget_allocations ba
    JOIN public.annual_budgets ab ON ab.id = ba.annual_budget_id
    WHERE ab.organization_id IN (
      SELECT org_id FROM get_user_organizations()
    )
  )
);

CREATE POLICY "System can insert alert history"
ON public.budget_alert_history FOR INSERT
WITH CHECK (true);

-- Create index
CREATE INDEX idx_alert_history_allocation_sent ON public.budget_alert_history(allocation_id, sent_at DESC);