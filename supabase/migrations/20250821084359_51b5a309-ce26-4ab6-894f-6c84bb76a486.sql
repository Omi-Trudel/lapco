-- Create anbieter (providers) table
CREATE TABLE public.anbieter (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    name VARCHAR NOT NULL,
    logo_url TEXT,
    description TEXT,
    size_desc VARCHAR,
    specialties JSONB DEFAULT '[]'::jsonb,
    afa_rate NUMERIC DEFAULT 0,
    experience_count INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create bewertungen (ratings) table
CREATE TABLE public.bewertungen (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    anbieter_id UUID NOT NULL REFERENCES public.anbieter(id) ON DELETE CASCADE,
    category VARCHAR NOT NULL,
    stars NUMERIC NOT NULL CHECK (stars >= 0 AND stars <= 5),
    comment TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create benchmark table
CREATE TABLE public.benchmark (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    category VARCHAR NOT NULL UNIQUE,
    average_stars NUMERIC NOT NULL,
    peer_group_avg NUMERIC,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create shortlist table
CREATE TABLE public.shortlist (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL,
    anbieter_id UUID NOT NULL REFERENCES public.anbieter(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    UNIQUE(user_id, anbieter_id)
);

-- Enable Row Level Security
ALTER TABLE public.anbieter ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bewertungen ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.benchmark ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shortlist ENABLE ROW LEVEL SECURITY;

-- Create policies for public read access (MVP - adjust for production)
CREATE POLICY "Allow public read access to anbieter" ON public.anbieter FOR SELECT USING (true);
CREATE POLICY "Allow public read access to bewertungen" ON public.bewertungen FOR SELECT USING (true);
CREATE POLICY "Allow public read access to benchmark" ON public.benchmark FOR SELECT USING (true);

-- Shortlist policies for authenticated users
CREATE POLICY "Users can view their own shortlist" ON public.shortlist FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can manage their own shortlist" ON public.shortlist FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can delete from their own shortlist" ON public.shortlist FOR DELETE USING (auth.uid() = user_id);

-- Create update trigger function
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for automatic timestamp updates
CREATE TRIGGER update_anbieter_updated_at BEFORE UPDATE ON public.anbieter FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_bewertungen_updated_at BEFORE UPDATE ON public.bewertungen FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_benchmark_updated_at BEFORE UPDATE ON public.benchmark FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Insert sample data
INSERT INTO public.anbieter (id, name, logo_url, description, size_desc, specialties, afa_rate, experience_count) VALUES
('550e8400-e29b-41d4-a716-446655440001', 'GlobalLaw LLP', '/logos/globallaw.png', 'Führende internationale Kanzlei mit Fokus auf M&A.', 'Global, 500 Anwälte', '["M&A", "Private Equity", "Compliance"]', 40, 25),
('550e8400-e29b-41d4-a716-446655440002', 'Boutique Partners', '/logos/boutique.png', 'Boutique-Kanzlei mit maßgeschneiderten Lösungen.', 'Boutique, 20 Anwälte', '["M&A", "Startups"]', 60, 10),
('550e8400-e29b-41d4-a716-446655440003', 'TechLaw Associates', '/logos/techlaw.png', 'Spezialisiert auf Technologie und Innovation.', 'Mittelständisch, 80 Anwälte', '["Tech", "IP", "Startups"]', 35, 18),
('550e8400-e29b-41d4-a716-446655440004', 'Corporate Excellence', '/logos/corporate.png', 'Full-Service Kanzlei für Unternehmensrecht.', 'Groß, 300 Anwälte', '["Corporate", "M&A", "Banking"]', 25, 30);

-- Insert sample ratings
INSERT INTO public.bewertungen (anbieter_id, category, stars, comment) VALUES
-- GlobalLaw LLP ratings
('550e8400-e29b-41d4-a716-446655440001', 'Operative Effizienz', 4.5, 'Sehr effizient'),
('550e8400-e29b-41d4-a716-446655440001', 'Erreichbarkeit', 4.0, 'Gut erreichbar'),
('550e8400-e29b-41d4-a716-446655440001', 'Reaktionsgeschwindigkeit', 4.2, 'Schnelle Antworten'),
('550e8400-e29b-41d4-a716-446655440001', 'Problemlösungskompetenz', 4.8, 'Exzellent'),
('550e8400-e29b-41d4-a716-446655440001', 'Rechtliche Kompetenz', 4.7, 'Sehr kompetent'),
('550e8400-e29b-41d4-a716-446655440001', 'Nutzung von Technologie', 3.8, 'Durchschnittlich'),
('550e8400-e29b-41d4-a716-446655440001', 'Projektmanagementkompetenz', 4.3, 'Gut organisiert'),
('550e8400-e29b-41d4-a716-446655440001', 'Value for Money', 3.5, 'Teuer aber qualitativ'),

-- Boutique Partners ratings
('550e8400-e29b-41d4-a716-446655440002', 'Operative Effizienz', 4.2, 'Sehr persönlich'),
('550e8400-e29b-41d4-a716-446655440002', 'Erreichbarkeit', 4.8, 'Immer erreichbar'),
('550e8400-e29b-41d4-a716-446655440002', 'Reaktionsgeschwindigkeit', 4.5, 'Sehr schnell'),
('550e8400-e29b-41d4-a716-446655440002', 'Problemlösungskompetenz', 4.0, 'Kreative Lösungen'),
('550e8400-e29b-41d4-a716-446655440002', 'Rechtliche Kompetenz', 4.3, 'Spezialisiert'),
('550e8400-e29b-41d4-a716-446655440002', 'Nutzung von Technologie', 4.5, 'Modern'),
('550e8400-e29b-41d4-a716-446655440002', 'Projektmanagementkompetenz', 4.0, 'Flexible Ansätze'),
('550e8400-e29b-41d4-a716-446655440002', 'Value for Money', 4.7, 'Sehr fair'),

-- TechLaw Associates ratings
('550e8400-e29b-41d4-a716-446655440003', 'Operative Effizienz', 4.0, 'Strukturiert'),
('550e8400-e29b-41d4-a716-446655440003', 'Erreichbarkeit', 4.2, 'Gute Verfügbarkeit'),
('550e8400-e29b-41d4-a716-446655440003', 'Reaktionsgeschwindigkeit', 4.3, 'Zügig'),
('550e8400-e29b-41d4-a716-446655440003', 'Problemlösungskompetenz', 4.6, 'Innovativ'),
('550e8400-e29b-41d4-a716-446655440003', 'Rechtliche Kompetenz', 4.4, 'Tech-Expertise'),
('550e8400-e29b-41d4-a716-446655440003', 'Nutzung von Technologie', 4.9, 'Cutting-edge'),
('550e8400-e29b-41d4-a716-446655440003', 'Projektmanagementkompetenz', 4.1, 'Agil'),
('550e8400-e29b-41d4-a716-446655440003', 'Value for Money', 4.0, 'Angemessen'),

-- Corporate Excellence ratings
('550e8400-e29b-41d4-a716-446655440004', 'Operative Effizienz', 4.1, 'Etablierte Prozesse'),
('550e8400-e29b-41d4-a716-446655440004', 'Erreichbarkeit', 3.8, 'Manchmal schwer erreichbar'),
('550e8400-e29b-41d4-a716-446655440004', 'Reaktionsgeschwindigkeit', 3.9, 'Durchschnittlich'),
('550e8400-e29b-41d4-a716-446655440004', 'Problemlösungskompetenz', 4.4, 'Erfahren'),
('550e8400-e29b-41d4-a716-446655440004', 'Rechtliche Kompetenz', 4.6, 'Sehr erfahren'),
('550e8400-e29b-41d4-a716-446655440004', 'Nutzung von Technologie', 3.2, 'Traditionell'),
('550e8400-e29b-41d4-a716-446655440004', 'Projektmanagementkompetenz', 4.2, 'Bewährt'),
('550e8400-e29b-41d4-a716-446655440004', 'Value for Money', 3.8, 'Solide');

-- Insert benchmark data
INSERT INTO public.benchmark (category, average_stars, peer_group_avg) VALUES
('Operative Effizienz', 4.2, 4.0),
('Erreichbarkeit', 4.2, 4.1),
('Reaktionsgeschwindigkeit', 4.2, 4.0),
('Problemlösungskompetenz', 4.4, 4.2),
('Rechtliche Kompetenz', 4.5, 4.3),
('Nutzung von Technologie', 4.1, 3.8),
('Projektmanagementkompetenz', 4.2, 4.0),
('Value for Money', 4.0, 3.9);