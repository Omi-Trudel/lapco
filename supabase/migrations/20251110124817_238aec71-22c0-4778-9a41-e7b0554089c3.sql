-- Invoice Management System Tables

-- Invoice status enum
CREATE TYPE invoice_status AS ENUM (
  'pending_review',
  'approved',
  'rejected',
  'corrections_required'
);

-- Invoice line item status enum
CREATE TYPE line_item_status AS ENUM (
  'pending',
  'approved',
  'rejected'
);

-- Invoices table
CREATE TABLE public.invoices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_number TEXT NOT NULL,
  mandate_id UUID NOT NULL REFERENCES public.mandates(id) ON DELETE CASCADE,
  anbieter_id UUID NOT NULL REFERENCES public.anbieter(id) ON DELETE CASCADE,
  invoice_date DATE NOT NULL,
  currency TEXT NOT NULL DEFAULT 'EUR',
  total_amount NUMERIC(15, 2) NOT NULL DEFAULT 0,
  status invoice_status NOT NULL DEFAULT 'pending_review',
  submitted_by UUID REFERENCES auth.users(id),
  submitted_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  reviewed_by UUID REFERENCES auth.users(id),
  reviewed_at TIMESTAMP WITH TIME ZONE,
  rejection_reason TEXT,
  reviewer_comments TEXT,
  parent_invoice_id UUID REFERENCES public.invoices(id),
  version_number INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(invoice_number, mandate_id, anbieter_id, version_number)
);

-- Invoice line items table
CREATE TABLE public.invoice_line_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_id UUID NOT NULL REFERENCES public.invoices(id) ON DELETE CASCADE,
  timesheet_code TEXT NOT NULL,
  line_type TEXT NOT NULL, -- 'aufwand', 'cap', or 'fixed_fee'
  line_amount NUMERIC(15, 2) NOT NULL,
  narrative TEXT,
  hours_worked NUMERIC(10, 2),
  hourly_rate NUMERIC(10, 2),
  lawyer_name TEXT,
  seniority_level TEXT,
  billing_period TEXT,
  status line_item_status NOT NULL DEFAULT 'pending',
  rejection_reason TEXT,
  reviewer_comments TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Invoice rejection reasons lookup table
CREATE TABLE public.invoice_rejection_reasons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reason_code TEXT NOT NULL UNIQUE,
  reason_label TEXT NOT NULL,
  requires_detailed_comment BOOLEAN NOT NULL DEFAULT false,
  display_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Insert default rejection reasons
INSERT INTO public.invoice_rejection_reasons (reason_code, reason_label, requires_detailed_comment, display_order) VALUES
  ('excessive_amount', 'Excessive hours/amount', false, 1),
  ('not_authorized', 'Work not authorized', false, 2),
  ('missing_docs', 'Missing documentation', false, 3),
  ('duplicate', 'Duplicate entry', false, 4),
  ('incorrect_allocation', 'Incorrect work package allocation', false, 5),
  ('outside_period', 'Outside billing period', false, 6),
  ('exceeds_cap', 'Rate exceeds agreed cap', false, 7),
  ('unclear_narrative', 'Narrative unclear/insufficient', false, 8),
  ('other', 'Other (requires detailed comment)', true, 9);

-- Indexes for performance
CREATE INDEX idx_invoices_mandate_id ON public.invoices(mandate_id);
CREATE INDEX idx_invoices_anbieter_id ON public.invoices(anbieter_id);
CREATE INDEX idx_invoices_status ON public.invoices(status);
CREATE INDEX idx_invoice_line_items_invoice_id ON public.invoice_line_items(invoice_id);
CREATE INDEX idx_invoice_line_items_timesheet_code ON public.invoice_line_items(timesheet_code);
CREATE INDEX idx_invoice_line_items_status ON public.invoice_line_items(status);

-- Updated at trigger for invoices
CREATE TRIGGER update_invoices_updated_at
  BEFORE UPDATE ON public.invoices
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Updated at trigger for invoice line items
CREATE TRIGGER update_invoice_line_items_updated_at
  BEFORE UPDATE ON public.invoice_line_items
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- RLS Policies for invoices
ALTER TABLE public.invoices ENABLE ROW LEVEL SECURITY;

-- Mandate owners and org members can view invoices
CREATE POLICY "Users can view invoices for their mandates"
  ON public.invoices FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.mandates m
      WHERE m.id = invoices.mandate_id
      AND (m.owner_id = auth.uid() OR is_member_of_mandate(m.id, auth.uid()))
    )
  );

-- External users can view their anbieter's invoices
CREATE POLICY "External users can view their anbieter invoices"
  ON public.invoices FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.external_user_anbieter eua
      JOIN public.external_users eu ON eu.id = eua.external_user_id
      WHERE eua.anbieter_id = invoices.anbieter_id
      AND eu.user_id = auth.uid()
    )
  );

-- External users can create invoices for their anbieter
CREATE POLICY "External users can create invoices"
  ON public.invoices FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.external_user_anbieter eua
      JOIN public.external_users eu ON eu.id = eua.external_user_id
      WHERE eua.anbieter_id = invoices.anbieter_id
      AND eu.user_id = auth.uid()
    )
  );

-- Mandate owners can update invoice status
CREATE POLICY "Mandate owners can update invoices"
  ON public.invoices FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.mandates m
      WHERE m.id = invoices.mandate_id
      AND m.owner_id = auth.uid()
    )
  );

-- RLS Policies for invoice line items
ALTER TABLE public.invoice_line_items ENABLE ROW LEVEL SECURITY;

-- Users who can view invoices can view line items
CREATE POLICY "Users can view invoice line items"
  ON public.invoice_line_items FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.invoices inv
      JOIN public.mandates m ON m.id = inv.mandate_id
      WHERE inv.id = invoice_line_items.invoice_id
      AND (m.owner_id = auth.uid() OR is_member_of_mandate(m.id, auth.uid()))
    )
    OR
    EXISTS (
      SELECT 1 FROM public.invoices inv
      JOIN public.external_user_anbieter eua ON eua.anbieter_id = inv.anbieter_id
      JOIN public.external_users eu ON eu.id = eua.external_user_id
      WHERE inv.id = invoice_line_items.invoice_id
      AND eu.user_id = auth.uid()
    )
  );

-- External users can create line items for their invoices
CREATE POLICY "External users can create invoice line items"
  ON public.invoice_line_items FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.invoices inv
      JOIN public.external_user_anbieter eua ON eua.anbieter_id = inv.anbieter_id
      JOIN public.external_users eu ON eu.id = eua.external_user_id
      WHERE inv.id = invoice_line_items.invoice_id
      AND eu.user_id = auth.uid()
    )
  );

-- Mandate owners can update line items
CREATE POLICY "Mandate owners can update invoice line items"
  ON public.invoice_line_items FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.invoices inv
      JOIN public.mandates m ON m.id = inv.mandate_id
      WHERE inv.id = invoice_line_items.invoice_id
      AND m.owner_id = auth.uid()
    )
  );

-- Public read access to rejection reasons
ALTER TABLE public.invoice_rejection_reasons ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view active rejection reasons"
  ON public.invoice_rejection_reasons FOR SELECT
  USING (is_active = true);