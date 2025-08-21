-- Tighten read access for mandates and related entities; introduce team membership table

-- 0) Enum for membership role (idempotent)
DO $$ BEGIN
  CREATE TYPE public.mandate_member_role AS ENUM ('viewer', 'editor');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

-- 1) Create mandate_members table (idempotent)
CREATE TABLE IF NOT EXISTS public.mandate_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  mandate_id uuid NOT NULL REFERENCES public.mandates(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  role public.mandate_member_role NOT NULL DEFAULT 'viewer',
  UNIQUE (mandate_id, user_id)
);

ALTER TABLE public.mandate_members ENABLE ROW LEVEL SECURITY;

-- Policies for mandate_members
DO $$ BEGIN
  -- View: owners of the mandate or the member themselves
  CREATE POLICY "Owners or member can view mandate_members"
  ON public.mandate_members
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.mandates m
      WHERE m.id = mandate_members.mandate_id
        AND m.owner_id = auth.uid()
    ) OR mandate_members.user_id = auth.uid()
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  -- Insert: only owners can add members
  CREATE POLICY "Owners can add mandate_members"
  ON public.mandate_members
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.mandates m
      WHERE m.id = mandate_members.mandate_id
        AND m.owner_id = auth.uid()
    )
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  -- Update: only owners
  CREATE POLICY "Owners can update mandate_members"
  ON public.mandate_members
  FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.mandates m
      WHERE m.id = mandate_members.mandate_id
        AND m.owner_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.mandates m
      WHERE m.id = mandate_members.mandate_id
        AND m.owner_id = auth.uid()
    )
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  -- Delete: only owners
  CREATE POLICY "Owners can delete mandate_members"
  ON public.mandate_members
  FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.mandates m
      WHERE m.id = mandate_members.mandate_id
        AND m.owner_id = auth.uid()
    )
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- 2) Fix mandates read policy: restrict to owners or members
DROP POLICY IF EXISTS "Users can view mandates they own or are team members of" ON public.mandates;

DO $$ BEGIN
  CREATE POLICY "Owners can view their mandates"
  ON public.mandates
  FOR SELECT
  USING (auth.uid() = owner_id);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "Members can view shared mandates"
  ON public.mandates
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.mandate_members mm
      WHERE mm.mandate_id = mandates.id
        AND mm.user_id = auth.uid()
    )
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- 3) Tighten SELECT policies for phases, work_packages, activities to align with mandate access
-- phases
DROP POLICY IF EXISTS "Users can view phases of accessible mandates" ON public.phases;
DO $$ BEGIN
  CREATE POLICY "Owners can view phases"
  ON public.phases
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.mandates m
      WHERE m.id = phases.mandate_id
        AND m.owner_id = auth.uid()
    )
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "Members can view phases"
  ON public.phases
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.mandate_members mm
      WHERE mm.mandate_id = phases.mandate_id
        AND mm.user_id = auth.uid()
    )
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- work_packages
DROP POLICY IF EXISTS "Users can view work packages of accessible mandates" ON public.work_packages;
DO $$ BEGIN
  CREATE POLICY "Owners can view work_packages"
  ON public.work_packages
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1
      FROM public.phases p
      JOIN public.mandates m ON m.id = p.mandate_id
      WHERE p.id = work_packages.phase_id
        AND m.owner_id = auth.uid()
    )
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "Members can view work_packages"
  ON public.work_packages
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1
      FROM public.phases p
      JOIN public.mandate_members mm ON mm.mandate_id = p.mandate_id
      WHERE p.id = work_packages.phase_id
        AND mm.user_id = auth.uid()
    )
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- activities
DROP POLICY IF EXISTS "Users can view activities of accessible work packages" ON public.activities;
DO $$ BEGIN
  CREATE POLICY "Owners can view activities"
  ON public.activities
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1
      FROM public.work_packages wp
      JOIN public.phases p ON p.id = wp.phase_id
      JOIN public.mandates m ON m.id = p.mandate_id
      WHERE wp.id = activities.work_package_id
        AND m.owner_id = auth.uid()
    )
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "Members can view activities"
  ON public.activities
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1
      FROM public.work_packages wp
      JOIN public.phases p ON p.id = wp.phase_id
      JOIN public.mandate_members mm ON mm.mandate_id = p.mandate_id
      WHERE wp.id = activities.work_package_id
        AND mm.user_id = auth.uid()
    )
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;