-- Fix infinite recursion in RLS by using SECURITY DEFINER helper functions

-- 1) Helper functions
CREATE OR REPLACE FUNCTION public.is_owner_of_mandate(_mandate_id uuid, _user_id uuid)
RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.mandates m WHERE m.id = _mandate_id AND m.owner_id = _user_id
  );
$$;

CREATE OR REPLACE FUNCTION public.is_member_of_mandate(_mandate_id uuid, _user_id uuid)
RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.mandate_members mm WHERE mm.mandate_id = _mandate_id AND mm.user_id = _user_id
  );
$$;

CREATE OR REPLACE FUNCTION public.get_mandate_id_for_phase(_phase_id uuid)
RETURNS uuid
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT p.mandate_id FROM public.phases p WHERE p.id = _phase_id;
$$;

CREATE OR REPLACE FUNCTION public.get_mandate_id_for_work_package(_wp_id uuid)
RETURNS uuid
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT p.mandate_id
  FROM public.work_packages wp
  JOIN public.phases p ON p.id = wp.phase_id
  WHERE wp.id = _wp_id;
$$;

-- 2) Update policies to use helper functions
-- mandates
DROP POLICY IF EXISTS "Members can view shared mandates" ON public.mandates;
CREATE POLICY "Members can view shared mandates"
ON public.mandates
FOR SELECT
USING (public.is_member_of_mandate(mandates.id, auth.uid()));

-- mandate_members
DROP POLICY IF EXISTS "Owners or member can view mandate_members" ON public.mandate_members;
CREATE POLICY "Owners or member can view mandate_members"
ON public.mandate_members
FOR SELECT
USING (public.is_owner_of_mandate(mandate_members.mandate_id, auth.uid()) OR mandate_members.user_id = auth.uid());

-- phases
DROP POLICY IF EXISTS "Owners can view phases" ON public.phases;
DROP POLICY IF EXISTS "Members can view phases" ON public.phases;
CREATE POLICY "Owners can view phases"
ON public.phases
FOR SELECT
USING (public.is_owner_of_mandate(phases.mandate_id, auth.uid()));

CREATE POLICY "Members can view phases"
ON public.phases
FOR SELECT
USING (public.is_member_of_mandate(phases.mandate_id, auth.uid()));

-- work_packages
DROP POLICY IF EXISTS "Owners can view work_packages" ON public.work_packages;
DROP POLICY IF EXISTS "Members can view work_packages" ON public.work_packages;
CREATE POLICY "Owners can view work_packages"
ON public.work_packages
FOR SELECT
USING (public.is_owner_of_mandate(public.get_mandate_id_for_phase(work_packages.phase_id), auth.uid()));

CREATE POLICY "Members can view work_packages"
ON public.work_packages
FOR SELECT
USING (public.is_member_of_mandate(public.get_mandate_id_for_phase(work_packages.phase_id), auth.uid()));

-- activities
DROP POLICY IF EXISTS "Owners can view activities" ON public.activities;
DROP POLICY IF EXISTS "Members can view activities" ON public.activities;
CREATE POLICY "Owners can view activities"
ON public.activities
FOR SELECT
USING (public.is_owner_of_mandate(public.get_mandate_id_for_work_package(activities.work_package_id), auth.uid()));

CREATE POLICY "Members can view activities"
ON public.activities
FOR SELECT
USING (public.is_member_of_mandate(public.get_mandate_id_for_work_package(activities.work_package_id), auth.uid()));