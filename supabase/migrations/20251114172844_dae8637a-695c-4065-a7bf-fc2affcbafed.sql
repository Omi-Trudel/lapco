-- ============================================================================
-- Budget Management System - Phase 1: Database Schema
-- ============================================================================

-- Table: annual_budgets
-- Main budget container for a fiscal year
CREATE TABLE IF NOT EXISTS public.annual_budgets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  fiscal_year INTEGER NOT NULL,
  total_budget NUMERIC NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'approved', 'active', 'closed')),
  approved_by UUID REFERENCES auth.users(id),
  approved_at TIMESTAMPTZ,
  notes TEXT,
  created_by UUID NOT NULL REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  
  -- Ensure unique budget per org per fiscal year
  CONSTRAINT unique_org_fiscal_year UNIQUE (organization_id, fiscal_year),
  
  -- Validation constraints
  CONSTRAINT positive_total_budget CHECK (total_budget >= 0),
  CONSTRAINT valid_fiscal_year CHECK (fiscal_year >= 2000 AND fiscal_year <= 2100)
);

-- Table: budget_allocations
-- Budget split by dimensions (matter type, region, department, etc.)
CREATE TABLE IF NOT EXISTS public.budget_allocations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  annual_budget_id UUID NOT NULL REFERENCES public.annual_budgets(id) ON DELETE CASCADE,
  allocation_type TEXT NOT NULL CHECK (allocation_type IN ('matter_type', 'region', 'department', 'entity', 'practice_area', 'other')),
  allocation_key TEXT NOT NULL,
  allocated_amount NUMERIC NOT NULL DEFAULT 0,
  consumed_amount NUMERIC NOT NULL DEFAULT 0,
  reserved_amount NUMERIC NOT NULL DEFAULT 0,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  
  -- Ensure unique allocation per budget per type+key
  CONSTRAINT unique_budget_allocation UNIQUE (annual_budget_id, allocation_type, allocation_key),
  
  -- Validation constraints
  CONSTRAINT positive_allocated_amount CHECK (allocated_amount >= 0),
  CONSTRAINT positive_consumed_amount CHECK (consumed_amount >= 0),
  CONSTRAINT positive_reserved_amount CHECK (reserved_amount >= 0)
);

-- Table: budget_commitments
-- Links mandates/RFPs to budget allocations (TBV tracking)
CREATE TABLE IF NOT EXISTS public.budget_commitments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  budget_allocation_id UUID NOT NULL REFERENCES public.budget_allocations(id) ON DELETE CASCADE,
  mandate_id UUID NOT NULL REFERENCES public.mandates(id) ON DELETE CASCADE,
  rfp_invitation_id UUID REFERENCES public.rfp_invitations(id) ON DELETE SET NULL,
  commitment_amount NUMERIC NOT NULL DEFAULT 0,
  commitment_date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  consumed_amount NUMERIC NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'cancelled')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  
  -- Validation constraints
  CONSTRAINT positive_commitment_amount CHECK (commitment_amount >= 0),
  CONSTRAINT positive_consumed_amount CHECK (consumed_amount >= 0),
  CONSTRAINT consumed_not_exceed_commitment CHECK (consumed_amount <= commitment_amount)
);

-- Table: budget_adjustments
-- Track budget changes, transfers, and approval workflow
CREATE TABLE IF NOT EXISTS public.budget_adjustments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  budget_allocation_id UUID NOT NULL REFERENCES public.budget_allocations(id) ON DELETE CASCADE,
  adjustment_type TEXT NOT NULL CHECK (adjustment_type IN ('increase', 'decrease', 'transfer_out', 'transfer_in')),
  amount NUMERIC NOT NULL,
  transfer_to_allocation_id UUID REFERENCES public.budget_allocations(id) ON DELETE SET NULL,
  transfer_from_allocation_id UUID REFERENCES public.budget_allocations(id) ON DELETE SET NULL,
  reason TEXT NOT NULL,
  requested_by UUID NOT NULL REFERENCES auth.users(id),
  approved_by UUID REFERENCES auth.users(id),
  approval_status TEXT NOT NULL DEFAULT 'pending' CHECK (approval_status IN ('pending', 'approved', 'rejected')),
  approved_at TIMESTAMPTZ,
  rejection_reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  
  -- Validation constraints
  CONSTRAINT positive_amount CHECK (amount > 0)
);

-- Table: budget_forecasts
-- Future budget consumption predictions
CREATE TABLE IF NOT EXISTS public.budget_forecasts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  budget_allocation_id UUID NOT NULL REFERENCES public.budget_allocations(id) ON DELETE CASCADE,
  forecast_date DATE NOT NULL,
  forecasted_consumption NUMERIC NOT NULL,
  confidence_level NUMERIC CHECK (confidence_level >= 0 AND confidence_level <= 100),
  calculation_method TEXT NOT NULL CHECK (calculation_method IN ('linear', 'historical_average', 'manual', 'ml_prediction')),
  notes TEXT,
  created_by UUID NOT NULL REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  
  -- Validation constraints
  CONSTRAINT positive_forecasted_consumption CHECK (forecasted_consumption >= 0)
);

-- ============================================================================
-- Indexes for Performance
-- ============================================================================

CREATE INDEX IF NOT EXISTS idx_annual_budgets_org_year ON public.annual_budgets(organization_id, fiscal_year);
CREATE INDEX IF NOT EXISTS idx_annual_budgets_status ON public.annual_budgets(status);

CREATE INDEX IF NOT EXISTS idx_budget_allocations_budget ON public.budget_allocations(annual_budget_id);
CREATE INDEX IF NOT EXISTS idx_budget_allocations_type_key ON public.budget_allocations(allocation_type, allocation_key);

CREATE INDEX IF NOT EXISTS idx_budget_commitments_allocation ON public.budget_commitments(budget_allocation_id);
CREATE INDEX IF NOT EXISTS idx_budget_commitments_mandate ON public.budget_commitments(mandate_id);
CREATE INDEX IF NOT EXISTS idx_budget_commitments_rfp ON public.budget_commitments(rfp_invitation_id);
CREATE INDEX IF NOT EXISTS idx_budget_commitments_status ON public.budget_commitments(status);

CREATE INDEX IF NOT EXISTS idx_budget_adjustments_allocation ON public.budget_adjustments(budget_allocation_id);
CREATE INDEX IF NOT EXISTS idx_budget_adjustments_status ON public.budget_adjustments(approval_status);
CREATE INDEX IF NOT EXISTS idx_budget_adjustments_requested_by ON public.budget_adjustments(requested_by);

CREATE INDEX IF NOT EXISTS idx_budget_forecasts_allocation ON public.budget_forecasts(budget_allocation_id);
CREATE INDEX IF NOT EXISTS idx_budget_forecasts_date ON public.budget_forecasts(forecast_date);

-- ============================================================================
-- Helper Functions
-- ============================================================================

-- Function to calculate available budget for an allocation
CREATE OR REPLACE FUNCTION public.calculate_available_budget(allocation_id UUID)
RETURNS NUMERIC
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  result NUMERIC;
BEGIN
  SELECT allocated_amount - consumed_amount - reserved_amount
  INTO result
  FROM budget_allocations
  WHERE id = allocation_id;
  
  RETURN COALESCE(result, 0);
END;
$$;

-- Function to update allocation consumed/reserved amounts
CREATE OR REPLACE FUNCTION public.refresh_allocation_amounts(allocation_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE budget_allocations ba
  SET 
    reserved_amount = COALESCE((
      SELECT SUM(commitment_amount - consumed_amount)
      FROM budget_commitments
      WHERE budget_allocation_id = allocation_id
        AND status = 'active'
    ), 0),
    consumed_amount = COALESCE((
      SELECT SUM(consumed_amount)
      FROM budget_commitments
      WHERE budget_allocation_id = allocation_id
    ), 0),
    updated_at = NOW()
  WHERE ba.id = allocation_id;
END;
$$;

-- Trigger to auto-update allocation amounts when commitments change
CREATE OR REPLACE FUNCTION public.trigger_refresh_allocation_on_commitment()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    PERFORM refresh_allocation_amounts(OLD.budget_allocation_id);
    RETURN OLD;
  ELSE
    PERFORM refresh_allocation_amounts(NEW.budget_allocation_id);
    RETURN NEW;
  END IF;
END;
$$;

CREATE TRIGGER trigger_refresh_allocation_amounts
AFTER INSERT OR UPDATE OR DELETE ON public.budget_commitments
FOR EACH ROW
EXECUTE FUNCTION public.trigger_refresh_allocation_on_commitment();

-- Trigger to update timestamps
CREATE OR REPLACE FUNCTION public.update_budget_timestamp()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

CREATE TRIGGER update_annual_budgets_timestamp
BEFORE UPDATE ON public.annual_budgets
FOR EACH ROW
EXECUTE FUNCTION public.update_budget_timestamp();

CREATE TRIGGER update_budget_allocations_timestamp
BEFORE UPDATE ON public.budget_allocations
FOR EACH ROW
EXECUTE FUNCTION public.update_budget_timestamp();

CREATE TRIGGER update_budget_commitments_timestamp
BEFORE UPDATE ON public.budget_commitments
FOR EACH ROW
EXECUTE FUNCTION public.update_budget_timestamp();

-- ============================================================================
-- Row-Level Security (RLS) Policies
-- ============================================================================

-- Enable RLS on all tables
ALTER TABLE public.annual_budgets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.budget_allocations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.budget_commitments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.budget_adjustments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.budget_forecasts ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- RLS Policies: annual_budgets
-- ============================================================================

-- Organization members can view budgets
CREATE POLICY "Organization members can view budgets"
ON public.annual_budgets
FOR SELECT
USING (
  is_systemadmin(auth.uid()) OR
  EXISTS (
    SELECT 1 FROM public.organization_users ou
    WHERE ou.organization_id = annual_budgets.organization_id
    AND ou.user_id = auth.uid()
  )
);

-- Organization admins can create budgets
CREATE POLICY "Organization admins can create budgets"
ON public.annual_budgets
FOR INSERT
WITH CHECK (
  is_systemadmin(auth.uid()) OR
  has_org_role(auth.uid(), organization_id, 'admin'::organization_role)
);

-- Organization admins can update budgets
CREATE POLICY "Organization admins can update budgets"
ON public.annual_budgets
FOR UPDATE
USING (
  is_systemadmin(auth.uid()) OR
  has_org_role(auth.uid(), organization_id, 'admin'::organization_role)
);

-- Organization admins can delete budgets
CREATE POLICY "Organization admins can delete budgets"
ON public.annual_budgets
FOR DELETE
USING (
  is_systemadmin(auth.uid()) OR
  has_org_role(auth.uid(), organization_id, 'admin'::organization_role)
);

-- ============================================================================
-- RLS Policies: budget_allocations
-- ============================================================================

-- Organization members can view allocations
CREATE POLICY "Organization members can view allocations"
ON public.budget_allocations
FOR SELECT
USING (
  is_systemadmin(auth.uid()) OR
  EXISTS (
    SELECT 1 FROM public.annual_budgets ab
    JOIN public.organization_users ou ON ou.organization_id = ab.organization_id
    WHERE ab.id = budget_allocations.annual_budget_id
    AND ou.user_id = auth.uid()
  )
);

-- Organization admins can manage allocations
CREATE POLICY "Organization admins can manage allocations"
ON public.budget_allocations
FOR ALL
USING (
  is_systemadmin(auth.uid()) OR
  EXISTS (
    SELECT 1 FROM public.annual_budgets ab
    WHERE ab.id = budget_allocations.annual_budget_id
    AND has_org_role(auth.uid(), ab.organization_id, 'admin'::organization_role)
  )
)
WITH CHECK (
  is_systemadmin(auth.uid()) OR
  EXISTS (
    SELECT 1 FROM public.annual_budgets ab
    WHERE ab.id = budget_allocations.annual_budget_id
    AND has_org_role(auth.uid(), ab.organization_id, 'admin'::organization_role)
  )
);

-- ============================================================================
-- RLS Policies: budget_commitments
-- ============================================================================

-- Users can view commitments for their mandates or org budgets
CREATE POLICY "Users can view budget commitments"
ON public.budget_commitments
FOR SELECT
USING (
  is_systemadmin(auth.uid()) OR
  -- Mandate owner or member
  EXISTS (
    SELECT 1 FROM public.mandates m
    WHERE m.id = budget_commitments.mandate_id
    AND (m.owner_id = auth.uid() OR is_member_of_mandate(m.id, auth.uid()))
  ) OR
  -- Organization member (can see all commitments in their org)
  EXISTS (
    SELECT 1 FROM public.budget_allocations ba
    JOIN public.annual_budgets ab ON ab.id = ba.annual_budget_id
    JOIN public.organization_users ou ON ou.organization_id = ab.organization_id
    WHERE ba.id = budget_commitments.budget_allocation_id
    AND ou.user_id = auth.uid()
  )
);

-- Organization admins and mandate owners can create commitments
CREATE POLICY "Authorized users can create commitments"
ON public.budget_commitments
FOR INSERT
WITH CHECK (
  is_systemadmin(auth.uid()) OR
  -- Mandate owner
  EXISTS (
    SELECT 1 FROM public.mandates m
    WHERE m.id = budget_commitments.mandate_id
    AND m.owner_id = auth.uid()
  ) OR
  -- Organization admin
  EXISTS (
    SELECT 1 FROM public.budget_allocations ba
    JOIN public.annual_budgets ab ON ab.id = ba.annual_budget_id
    WHERE ba.id = budget_commitments.budget_allocation_id
    AND has_org_role(auth.uid(), ab.organization_id, 'admin'::organization_role)
  )
);

-- Organization admins and mandate owners can update commitments
CREATE POLICY "Authorized users can update commitments"
ON public.budget_commitments
FOR UPDATE
USING (
  is_systemadmin(auth.uid()) OR
  EXISTS (
    SELECT 1 FROM public.mandates m
    WHERE m.id = budget_commitments.mandate_id
    AND m.owner_id = auth.uid()
  ) OR
  EXISTS (
    SELECT 1 FROM public.budget_allocations ba
    JOIN public.annual_budgets ab ON ab.id = ba.annual_budget_id
    WHERE ba.id = budget_commitments.budget_allocation_id
    AND has_org_role(auth.uid(), ab.organization_id, 'admin'::organization_role)
  )
);

-- Only organization admins can delete commitments
CREATE POLICY "Organization admins can delete commitments"
ON public.budget_commitments
FOR DELETE
USING (
  is_systemadmin(auth.uid()) OR
  EXISTS (
    SELECT 1 FROM public.budget_allocations ba
    JOIN public.annual_budgets ab ON ab.id = ba.annual_budget_id
    WHERE ba.id = budget_commitments.budget_allocation_id
    AND has_org_role(auth.uid(), ab.organization_id, 'admin'::organization_role)
  )
);

-- ============================================================================
-- RLS Policies: budget_adjustments
-- ============================================================================

-- Organization members can view adjustments
CREATE POLICY "Organization members can view adjustments"
ON public.budget_adjustments
FOR SELECT
USING (
  is_systemadmin(auth.uid()) OR
  EXISTS (
    SELECT 1 FROM public.budget_allocations ba
    JOIN public.annual_budgets ab ON ab.id = ba.annual_budget_id
    JOIN public.organization_users ou ON ou.organization_id = ab.organization_id
    WHERE ba.id = budget_adjustments.budget_allocation_id
    AND ou.user_id = auth.uid()
  )
);

-- Organization members can request adjustments
CREATE POLICY "Organization members can request adjustments"
ON public.budget_adjustments
FOR INSERT
WITH CHECK (
  auth.uid() IS NOT NULL AND
  EXISTS (
    SELECT 1 FROM public.budget_allocations ba
    JOIN public.annual_budgets ab ON ab.id = ba.annual_budget_id
    JOIN public.organization_users ou ON ou.organization_id = ab.organization_id
    WHERE ba.id = budget_adjustments.budget_allocation_id
    AND ou.user_id = auth.uid()
  )
);

-- Organization admins can approve/update adjustments
CREATE POLICY "Organization admins can manage adjustments"
ON public.budget_adjustments
FOR UPDATE
USING (
  is_systemadmin(auth.uid()) OR
  EXISTS (
    SELECT 1 FROM public.budget_allocations ba
    JOIN public.annual_budgets ab ON ab.id = ba.annual_budget_id
    WHERE ba.id = budget_adjustments.budget_allocation_id
    AND has_org_role(auth.uid(), ab.organization_id, 'admin'::organization_role)
  )
);

-- Organization admins can delete adjustments
CREATE POLICY "Organization admins can delete adjustments"
ON public.budget_adjustments
FOR DELETE
USING (
  is_systemadmin(auth.uid()) OR
  EXISTS (
    SELECT 1 FROM public.budget_allocations ba
    JOIN public.annual_budgets ab ON ab.id = ba.annual_budget_id
    WHERE ba.id = budget_adjustments.budget_allocation_id
    AND has_org_role(auth.uid(), ab.organization_id, 'admin'::organization_role)
  )
);

-- ============================================================================
-- RLS Policies: budget_forecasts
-- ============================================================================

-- Organization members can view forecasts
CREATE POLICY "Organization members can view forecasts"
ON public.budget_forecasts
FOR SELECT
USING (
  is_systemadmin(auth.uid()) OR
  EXISTS (
    SELECT 1 FROM public.budget_allocations ba
    JOIN public.annual_budgets ab ON ab.id = ba.annual_budget_id
    JOIN public.organization_users ou ON ou.organization_id = ab.organization_id
    WHERE ba.id = budget_forecasts.budget_allocation_id
    AND ou.user_id = auth.uid()
  )
);

-- Organization members can create forecasts
CREATE POLICY "Organization members can create forecasts"
ON public.budget_forecasts
FOR INSERT
WITH CHECK (
  auth.uid() IS NOT NULL AND
  EXISTS (
    SELECT 1 FROM public.budget_allocations ba
    JOIN public.annual_budgets ab ON ab.id = ba.annual_budget_id
    JOIN public.organization_users ou ON ou.organization_id = ab.organization_id
    WHERE ba.id = budget_forecasts.budget_allocation_id
    AND ou.user_id = auth.uid()
  )
);

-- Organization admins can manage forecasts
CREATE POLICY "Organization admins can manage forecasts"
ON public.budget_forecasts
FOR ALL
USING (
  is_systemadmin(auth.uid()) OR
  EXISTS (
    SELECT 1 FROM public.budget_allocations ba
    JOIN public.annual_budgets ab ON ab.id = ba.annual_budget_id
    WHERE ba.id = budget_forecasts.budget_allocation_id
    AND has_org_role(auth.uid(), ab.organization_id, 'admin'::organization_role)
  )
)
WITH CHECK (
  is_systemadmin(auth.uid()) OR
  EXISTS (
    SELECT 1 FROM public.budget_allocations ba
    JOIN public.annual_budgets ab ON ab.id = ba.annual_budget_id
    WHERE ba.id = budget_forecasts.budget_allocation_id
    AND has_org_role(auth.uid(), ab.organization_id, 'admin'::organization_role)
  )
);

-- ============================================================================
-- Comments for Documentation
-- ============================================================================

COMMENT ON TABLE public.annual_budgets IS 'Annual budget container for legal department external spend';
COMMENT ON TABLE public.budget_allocations IS 'Budget split by dimensions (matter type, region, department, etc.)';
COMMENT ON TABLE public.budget_commitments IS 'Links mandates/RFPs to budget allocations for TBV tracking';
COMMENT ON TABLE public.budget_adjustments IS 'Budget changes, transfers, and approval workflow';
COMMENT ON TABLE public.budget_forecasts IS 'Future budget consumption predictions';

COMMENT ON FUNCTION public.calculate_available_budget IS 'Calculate remaining available budget for an allocation';
COMMENT ON FUNCTION public.refresh_allocation_amounts IS 'Recalculate consumed and reserved amounts from commitments';