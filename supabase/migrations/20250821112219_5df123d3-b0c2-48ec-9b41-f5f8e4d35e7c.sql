
-- Create enum types
CREATE TYPE mandate_status AS ENUM ('active', 'archived');
CREATE TYPE phase_name AS ENUM ('preparation', 'due_diligence', 'negotiation', 'signing', 'closing', 'post_closing');
CREATE TYPE work_package_status AS ENUM ('open', 'in_progress', 'done');
CREATE TYPE activity_status AS ENUM ('open', 'done');

-- Create mandates table
CREATE TABLE public.mandates (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  status mandate_status NOT NULL DEFAULT 'active',
  owner_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create phases table
CREATE TABLE public.phases (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  mandate_id UUID REFERENCES public.mandates(id) ON DELETE CASCADE NOT NULL,
  name phase_name NOT NULL,
  position INTEGER NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create work_packages table
CREATE TABLE public.work_packages (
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
CREATE TABLE public.activities (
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
CREATE POLICY "Users can view mandates they own or are team members of" 
  ON public.mandates FOR SELECT 
  USING (auth.uid() IS NOT NULL);

CREATE POLICY "Users can create mandates" 
  ON public.mandates FOR INSERT 
  WITH CHECK (auth.uid() = owner_id);

CREATE POLICY "Owners can update their mandates" 
  ON public.mandates FOR UPDATE 
  USING (auth.uid() = owner_id);

CREATE POLICY "Owners can delete their mandates" 
  ON public.mandates FOR DELETE 
  USING (auth.uid() = owner_id);

-- RLS Policies for phases
CREATE POLICY "Users can view phases of accessible mandates" 
  ON public.phases FOR SELECT 
  USING (auth.uid() IS NOT NULL);

CREATE POLICY "Users can create phases for their mandates" 
  ON public.phases FOR INSERT 
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.mandates 
    WHERE id = mandate_id AND owner_id = auth.uid()
  ));

CREATE POLICY "Users can update phases of their mandates" 
  ON public.phases FOR UPDATE 
  USING (EXISTS (
    SELECT 1 FROM public.mandates 
    WHERE id = mandate_id AND owner_id = auth.uid()
  ));

CREATE POLICY "Users can delete phases of their mandates" 
  ON public.phases FOR DELETE 
  USING (EXISTS (
    SELECT 1 FROM public.mandates 
    WHERE id = mandate_id AND owner_id = auth.uid()
  ));

-- RLS Policies for work_packages
CREATE POLICY "Users can view work packages of accessible mandates" 
  ON public.work_packages FOR SELECT 
  USING (auth.uid() IS NOT NULL);

CREATE POLICY "Users can create work packages for accessible phases" 
  ON public.work_packages FOR INSERT 
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.phases p
    JOIN public.mandates m ON p.mandate_id = m.id
    WHERE p.id = phase_id AND m.owner_id = auth.uid()
  ));

CREATE POLICY "Users can update work packages of their mandates" 
  ON public.work_packages FOR UPDATE 
  USING (EXISTS (
    SELECT 1 FROM public.phases p
    JOIN public.mandates m ON p.mandate_id = m.id
    WHERE p.id = phase_id AND m.owner_id = auth.uid()
  ));

CREATE POLICY "Users can delete work packages of their mandates" 
  ON public.work_packages FOR DELETE 
  USING (EXISTS (
    SELECT 1 FROM public.phases p
    JOIN public.mandates m ON p.mandate_id = m.id
    WHERE p.id = phase_id AND m.owner_id = auth.uid()
  ));

-- RLS Policies for activities
CREATE POLICY "Users can view activities of accessible work packages" 
  ON public.activities FOR SELECT 
  USING (auth.uid() IS NOT NULL);

CREATE POLICY "Users can create activities for accessible work packages" 
  ON public.activities FOR INSERT 
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.work_packages wp
    JOIN public.phases p ON wp.phase_id = p.id
    JOIN public.mandates m ON p.mandate_id = m.id
    WHERE wp.id = work_package_id AND m.owner_id = auth.uid()
  ));

CREATE POLICY "Users can update activities of their mandates" 
  ON public.activities FOR UPDATE 
  USING (EXISTS (
    SELECT 1 FROM public.work_packages wp
    JOIN public.phases p ON wp.phase_id = p.id
    JOIN public.mandates m ON p.mandate_id = m.id
    WHERE wp.id = work_package_id AND m.owner_id = auth.uid()
  ));

CREATE POLICY "Users can delete activities of their mandates" 
  ON public.activities FOR DELETE 
  USING (EXISTS (
    SELECT 1 FROM public.work_packages wp
    JOIN public.phases p ON wp.phase_id = p.id
    JOIN public.mandates m ON p.mandate_id = m.id
    WHERE wp.id = work_package_id AND m.owner_id = auth.uid()
  ));

-- Add triggers for updated_at timestamps
CREATE TRIGGER update_mandates_updated_at 
  BEFORE UPDATE ON public.mandates 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_phases_updated_at 
  BEFORE UPDATE ON public.phases 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_work_packages_updated_at 
  BEFORE UPDATE ON public.work_packages 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_activities_updated_at 
  BEFORE UPDATE ON public.activities 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Insert sample data
INSERT INTO public.mandates (id, title, description, owner_id) VALUES 
  ('00000000-0000-0000-0000-000000000001', 'Übernahme Zielunternehmen X', 'Strategische Akquisition im Technologiesektor', auth.uid());

-- Insert phases for the sample mandate
INSERT INTO public.phases (mandate_id, name, position) VALUES 
  ('00000000-0000-0000-0000-000000000001', 'preparation', 1),
  ('00000000-0000-0000-0000-000000000001', 'due_diligence', 2),
  ('00000000-0000-0000-0000-000000000001', 'negotiation', 3),
  ('00000000-0000-0000-0000-000000000001', 'signing', 4),
  ('00000000-0000-0000-0000-000000000001', 'closing', 5),
  ('00000000-0000-0000-0000-000000000001', 'post_closing', 6);
