-- Add foreign key relationships that are missing from the schema

-- Add foreign key from anbieter_rfp_boards to rfps
ALTER TABLE public.anbieter_rfp_boards
ADD CONSTRAINT fk_anbieter_rfp_boards_rfp_id
FOREIGN KEY (rfp_id) REFERENCES public.rfps(id)
ON DELETE CASCADE;

-- Add foreign key from anbieter_rfp_boards to anbieter
ALTER TABLE public.anbieter_rfp_boards
ADD CONSTRAINT fk_anbieter_rfp_boards_anbieter_id
FOREIGN KEY (anbieter_id) REFERENCES public.anbieter(id)
ON DELETE CASCADE;

-- Add foreign key from rfps to mandates
ALTER TABLE public.rfps
ADD CONSTRAINT fk_rfps_mandate_id
FOREIGN KEY (mandate_id) REFERENCES public.mandates(id)
ON DELETE CASCADE;

-- Add foreign key from mandates to organizations
ALTER TABLE public.mandates
ADD CONSTRAINT fk_mandates_organization_id
FOREIGN KEY (organization_id) REFERENCES public.organizations(id)
ON DELETE SET NULL;

-- Add foreign key from rfp_invitations to rfps
ALTER TABLE public.rfp_invitations
ADD CONSTRAINT fk_rfp_invitations_rfp_id
FOREIGN KEY (rfp_id) REFERENCES public.rfps(id)
ON DELETE CASCADE;

-- Add foreign key from rfp_invitations to anbieter
ALTER TABLE public.rfp_invitations
ADD CONSTRAINT fk_rfp_invitations_anbieter_id
FOREIGN KEY (anbieter_id) REFERENCES public.anbieter(id)
ON DELETE CASCADE;