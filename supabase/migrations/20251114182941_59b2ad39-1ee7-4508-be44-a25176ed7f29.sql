-- Enable RLS on all budget tables
ALTER TABLE public.annual_budgets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.budget_allocations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.budget_commitments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.budget_adjustments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.budget_forecasts ENABLE ROW LEVEL SECURITY;

-- Annual Budgets Policies
CREATE POLICY "Users can view budgets in their organization"
ON public.annual_budgets FOR SELECT
USING (
  organization_id IN (
    SELECT org_id FROM get_user_organizations()
  )
);

CREATE POLICY "Users can create budgets in their organization"
ON public.annual_budgets FOR INSERT
WITH CHECK (
  organization_id IN (
    SELECT org_id FROM get_user_organizations()
  )
);

CREATE POLICY "Users can update budgets in their organization"
ON public.annual_budgets FOR UPDATE
USING (
  organization_id IN (
    SELECT org_id FROM get_user_organizations()
  )
);

-- Budget Allocations Policies
CREATE POLICY "Users can view allocations in their organization"
ON public.budget_allocations FOR SELECT
USING (
  annual_budget_id IN (
    SELECT id FROM public.annual_budgets
    WHERE organization_id IN (
      SELECT org_id FROM get_user_organizations()
    )
  )
);

CREATE POLICY "Users can create allocations in their organization"
ON public.budget_allocations FOR INSERT
WITH CHECK (
  annual_budget_id IN (
    SELECT id FROM public.annual_budgets
    WHERE organization_id IN (
      SELECT org_id FROM get_user_organizations()
    )
  )
);

CREATE POLICY "Users can update allocations in their organization"
ON public.budget_allocations FOR UPDATE
USING (
  annual_budget_id IN (
    SELECT id FROM public.annual_budgets
    WHERE organization_id IN (
      SELECT org_id FROM get_user_organizations()
    )
  )
);

CREATE POLICY "Users can delete allocations in their organization"
ON public.budget_allocations FOR DELETE
USING (
  annual_budget_id IN (
    SELECT id FROM public.annual_budgets
    WHERE organization_id IN (
      SELECT org_id FROM get_user_organizations()
    )
  )
);

-- Budget Commitments Policies
CREATE POLICY "Users can view commitments in their organization"
ON public.budget_commitments FOR SELECT
USING (
  budget_allocation_id IN (
    SELECT id FROM public.budget_allocations ba
    WHERE ba.annual_budget_id IN (
      SELECT id FROM public.annual_budgets
      WHERE organization_id IN (
        SELECT org_id FROM get_user_organizations()
      )
    )
  )
);

CREATE POLICY "Users can create commitments in their organization"
ON public.budget_commitments FOR INSERT
WITH CHECK (
  budget_allocation_id IN (
    SELECT id FROM public.budget_allocations ba
    WHERE ba.annual_budget_id IN (
      SELECT id FROM public.annual_budgets
      WHERE organization_id IN (
        SELECT org_id FROM get_user_organizations()
      )
    )
  )
);

CREATE POLICY "Users can update commitments in their organization"
ON public.budget_commitments FOR UPDATE
USING (
  budget_allocation_id IN (
    SELECT id FROM public.budget_allocations ba
    WHERE ba.annual_budget_id IN (
      SELECT id FROM public.annual_budgets
      WHERE organization_id IN (
        SELECT org_id FROM get_user_organizations()
      )
    )
  )
);

-- Budget Adjustments Policies
CREATE POLICY "Users can view adjustments in their organization"
ON public.budget_adjustments FOR SELECT
USING (
  budget_allocation_id IN (
    SELECT id FROM public.budget_allocations ba
    WHERE ba.annual_budget_id IN (
      SELECT id FROM public.annual_budgets
      WHERE organization_id IN (
        SELECT org_id FROM get_user_organizations()
      )
    )
  )
);

CREATE POLICY "Users can create adjustments in their organization"
ON public.budget_adjustments FOR INSERT
WITH CHECK (
  budget_allocation_id IN (
    SELECT id FROM public.budget_allocations ba
    WHERE ba.annual_budget_id IN (
      SELECT id FROM public.annual_budgets
      WHERE organization_id IN (
        SELECT org_id FROM get_user_organizations()
      )
    )
  )
);

CREATE POLICY "Users can update adjustments in their organization"
ON public.budget_adjustments FOR UPDATE
USING (
  budget_allocation_id IN (
    SELECT id FROM public.budget_allocations ba
    WHERE ba.annual_budget_id IN (
      SELECT id FROM public.annual_budgets
      WHERE organization_id IN (
        SELECT org_id FROM get_user_organizations()
      )
    )
  )
);

-- Budget Forecasts Policies
CREATE POLICY "Users can view forecasts in their organization"
ON public.budget_forecasts FOR SELECT
USING (
  budget_allocation_id IN (
    SELECT id FROM public.budget_allocations ba
    WHERE ba.annual_budget_id IN (
      SELECT id FROM public.annual_budgets
      WHERE organization_id IN (
        SELECT org_id FROM get_user_organizations()
      )
    )
  )
);

CREATE POLICY "Users can create forecasts in their organization"
ON public.budget_forecasts FOR INSERT
WITH CHECK (
  budget_allocation_id IN (
    SELECT id FROM public.budget_allocations ba
    WHERE ba.annual_budget_id IN (
      SELECT id FROM public.annual_budgets
      WHERE organization_id IN (
        SELECT org_id FROM get_user_organizations()
      )
    )
  )
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_budget_allocations_annual_budget_id ON public.budget_allocations(annual_budget_id);
CREATE INDEX IF NOT EXISTS idx_budget_commitments_allocation_id ON public.budget_commitments(budget_allocation_id);
CREATE INDEX IF NOT EXISTS idx_budget_adjustments_allocation_id ON public.budget_adjustments(budget_allocation_id);
CREATE INDEX IF NOT EXISTS idx_budget_forecasts_allocation_id ON public.budget_forecasts(budget_allocation_id);
CREATE INDEX IF NOT EXISTS idx_annual_budgets_org_year ON public.annual_budgets(organization_id, fiscal_year);