-- Create enum types if they don't exist
DO $$ BEGIN
    CREATE TYPE mandate_status AS ENUM ('active', 'archived');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE phase_name AS ENUM ('preparation', 'due_diligence', 'negotiation', 'signing', 'closing', 'post_closing');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE work_package_status AS ENUM ('open', 'in_progress', 'done');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE activity_status AS ENUM ('open', 'done');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Create mandates table
CREATE TABLE IF NOT EXISTS public.mandates (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  status mandate_status NOT NULL DEFAULT 'active',
  owner_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create phases table
CREATE TABLE IF NOT EXISTS public.phases (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  mandate_id UUID REFERENCES public.mandates(id) ON DELETE CASCADE NOT NULL,
  name phase_name NOT NULL,
  position INTEGER NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create work_packages table
CREATE TABLE IF NOT EXISTS public.work_packages (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  phase_id UUID REFERENCES public.phases(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  owner_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  status work_package_status NOT NULL DEFAULT 'open',
  deadline DATE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create activities table
CREATE TABLE IF NOT EXISTS public.activities (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  work_package_id UUID REFERENCES public.work_packages(id) ON DELETE CASCADE NOT NULL,
  description TEXT NOT NULL,
  status activity_status NOT NULL DEFAULT 'open',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE public.mandates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.phases ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.work_packages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activities ENABLE ROW LEVEL SECURITY;

-- RLS Policies for mandates
DROP POLICY IF EXISTS "Users can view mandates they own or are team members of" ON public.mandates;
CREATE POLICY "Users can view mandates they own or are team members of" 
  ON public.mandates FOR SELECT 
  USING (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "Users can create mandates" ON public.mandates;
CREATE POLICY "Users can create mandates" 
  ON public.mandates FOR INSERT 
  WITH CHECK (auth.uid() = owner_id);

DROP POLICY IF EXISTS "Owners can update their mandates" ON public.mandates;
CREATE POLICY "Owners can update their mandates" 
  ON public.mandates FOR UPDATE 
  USING (auth.uid() = owner_id);

DROP POLICY IF EXISTS "Owners can delete their mandates" ON public.mandates;
CREATE POLICY "Owners can delete their mandates" 
  ON public.mandates FOR DELETE 
  USING (auth.uid() = owner_id);

-- RLS Policies for phases
DROP POLICY IF EXISTS "Users can view phases of accessible mandates" ON public.phases;
CREATE POLICY "Users can view phases of accessible mandates" 
  ON public.phases FOR SELECT 
  USING (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "Users can create phases for their mandates" ON public.phases;
CREATE POLICY "Users can create phases for their mandates" 
  ON public.phases FOR INSERT 
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.mandates 
    WHERE id = mandate_id AND owner_id = auth.uid()
  ));

DROP POLICY IF EXISTS "Users can update phases of their mandates" ON public.phases;
CREATE POLICY "Users can update phases of their mandates" 
  ON public.phases FOR UPDATE 
  USING (EXISTS (
    SELECT 1 FROM public.mandates 
    WHERE id = mandate_id AND owner_id = auth.uid()
  ));

DROP POLICY IF EXISTS "Users can delete phases of their mandates" ON public.phases;
CREATE POLICY "Users can delete phases of their mandates" 
  ON public.phases FOR DELETE 
  USING (EXISTS (
    SELECT 1 FROM public.mandates 
    WHERE id = mandate_id AND owner_id = auth.uid()
  ));

-- RLS Policies for work_packages
DROP POLICY IF EXISTS "Users can view work packages of accessible mandates" ON public.work_packages;
CREATE POLICY "Users can view work packages of accessible mandates" 
  ON public.work_packages FOR SELECT 
  USING (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "Users can create work packages for accessible phases" ON public.work_packages;
CREATE POLICY "Users can create work packages for accessible phases" 
  ON public.work_packages FOR INSERT 
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.phases p
    JOIN public.mandates m ON p.mandate_id = m.id
    WHERE p.id = phase_id AND m.owner_id = auth.uid()
  ));

DROP POLICY IF EXISTS "Users can update work packages of their mandates" ON public.work_packages;
CREATE POLICY "Users can update work packages of their mandates" 
  ON public.work_packages FOR UPDATE 
  USING (EXISTS (
    SELECT 1 FROM public.phases p
    JOIN public.mandates m ON p.mandate_id = m.id
    WHERE p.id = phase_id AND m.owner_id = auth.uid()
  ));

DROP POLICY IF EXISTS "Users can delete work packages of their mandates" ON public.work_packages;
CREATE POLICY "Users can delete work packages of their mandates" 
  ON public.work_packages FOR DELETE 
  USING (EXISTS (
    SELECT 1 FROM public.phases p
    JOIN public.mandates m ON p.mandate_id = m.id
    WHERE p.id = phase_id AND m.owner_id = auth.uid()
  ));

-- RLS Policies for activities
DROP POLICY IF EXISTS "Users can view activities of accessible work packages" ON public.activities;
CREATE POLICY "Users can view activities of accessible work packages" 
  ON public.activities FOR SELECT 
  USING (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "Users can create activities for accessible work packages" ON public.activities;
CREATE POLICY "Users can create activities for accessible work packages" 
  ON public.activities FOR INSERT 
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.work_packages wp
    JOIN public.phases p ON wp.phase_id = p.id
    JOIN public.mandates m ON p.mandate_id = m.id
    WHERE wp.id = work_package_id AND m.owner_id = auth.uid()
  ));

DROP POLICY IF EXISTS "Users can update activities of their mandates" ON public.activities;
CREATE POLICY "Users can update activities of their mandates" 
  ON public.activities FOR UPDATE 
  USING (EXISTS (
    SELECT 1 FROM public.work_packages wp
    JOIN public.phases p ON wp.phase_id = p.id
    JOIN public.mandates m ON p.mandate_id = m.id
    WHERE wp.id = work_package_id AND m.owner_id = auth.uid()
  ));

DROP POLICY IF EXISTS "Users can delete activities of their mandates" ON public.activities;
CREATE POLICY "Users can delete activities of their mandates" 
  ON public.activities FOR DELETE 
  USING (EXISTS (
    SELECT 1 FROM public.work_packages wp
    JOIN public.phases p ON wp.phase_id = p.id
    JOIN public.mandates m ON p.mandate_id = m.id
    WHERE wp.id = work_package_id AND m.owner_id = auth.uid()
  ));

-- Add triggers for updated_at timestamps
DROP TRIGGER IF EXISTS update_mandates_updated_at ON public.mandates;
CREATE TRIGGER update_mandates_updated_at 
  BEFORE UPDATE ON public.mandates 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_phases_updated_at ON public.phases;
CREATE TRIGGER update_phases_updated_at 
  BEFORE UPDATE ON public.phases 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_work_packages_updated_at ON public.work_packages;
CREATE TRIGGER update_work_packages_updated_at 
  BEFORE UPDATE ON public.work_packages 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_activities_updated_at ON public.activities;
CREATE TRIGGER update_activities_updated_at 
  BEFORE UPDATE ON public.activities 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Force PostgREST to reload schema
NOTIFY pgrst, 'reload schema';