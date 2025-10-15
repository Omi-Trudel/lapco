-- Create law_firm_profiles table (extends anbieter)
CREATE TABLE law_firm_profiles (
  id UUID PRIMARY KEY REFERENCES anbieter(id) ON DELETE CASCADE,
  slogan TEXT,
  founded_year INTEGER,
  employee_count INTEGER,
  office_locations JSONB DEFAULT '[]'::jsonb,
  languages TEXT[] DEFAULT '{}',
  jurisdictions TEXT[] DEFAULT '{}',
  industry_focus TEXT[] DEFAULT '{}',
  website_url TEXT,
  social_media JSONB DEFAULT '{}'::jsonb,
  certifications TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE law_firm_profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read access to law firm profiles"
  ON law_firm_profiles FOR SELECT
  USING (true);

CREATE POLICY "Admins can manage law firm profiles"
  ON law_firm_profiles FOR ALL
  USING (has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

-- Create law_firm_practice_areas table
CREATE TABLE law_firm_practice_areas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  law_firm_id UUID NOT NULL REFERENCES anbieter(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  key_services TEXT[] DEFAULT '{}',
  success_metrics JSONB DEFAULT '{}'::jsonb,
  display_order INTEGER DEFAULT 0,
  is_featured BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_practice_areas_law_firm ON law_firm_practice_areas(law_firm_id);

ALTER TABLE law_firm_practice_areas ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read access to practice areas"
  ON law_firm_practice_areas FOR SELECT
  USING (true);

CREATE POLICY "Admins can manage practice areas"
  ON law_firm_practice_areas FOR ALL
  USING (has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

-- Create law_firm_lawyers table (using existing seniority_level enum)
CREATE TABLE law_firm_lawyers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  law_firm_id UUID NOT NULL REFERENCES anbieter(id) ON DELETE CASCADE,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  title TEXT NOT NULL,
  email TEXT,
  phone TEXT,
  photo_url TEXT,
  bio TEXT,
  practice_areas TEXT[] DEFAULT '{}',
  seniority_level seniority_level NOT NULL,
  years_experience INTEGER DEFAULT 0,
  bar_admissions TEXT[] DEFAULT '{}',
  education JSONB DEFAULT '[]'::jsonb,
  languages TEXT[] DEFAULT '{}',
  hourly_rate NUMERIC(10,2),
  publications JSONB DEFAULT '[]'::jsonb,
  awards TEXT[] DEFAULT '{}',
  is_featured BOOLEAN DEFAULT false,
  display_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_lawyers_law_firm ON law_firm_lawyers(law_firm_id);

ALTER TABLE law_firm_lawyers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read access to lawyers"
  ON law_firm_lawyers FOR SELECT
  USING (true);

CREATE POLICY "Admins can manage lawyers"
  ON law_firm_lawyers FOR ALL
  USING (has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

-- Create law_firm_case_studies table
CREATE TABLE law_firm_case_studies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  law_firm_id UUID NOT NULL REFERENCES anbieter(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  client_name TEXT,
  industry TEXT NOT NULL,
  practice_area TEXT NOT NULL,
  description TEXT,
  challenge TEXT,
  solution TEXT,
  outcome TEXT,
  year INTEGER NOT NULL,
  deal_value NUMERIC(15,2),
  team_members UUID[] DEFAULT '{}',
  is_featured BOOLEAN DEFAULT false,
  display_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_case_studies_law_firm ON law_firm_case_studies(law_firm_id);

ALTER TABLE law_firm_case_studies ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read access to case studies"
  ON law_firm_case_studies FOR SELECT
  USING (true);

CREATE POLICY "Admins can manage case studies"
  ON law_firm_case_studies FOR ALL
  USING (has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

-- Create law_firm_awards table
CREATE TABLE law_firm_awards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  law_firm_id UUID NOT NULL REFERENCES anbieter(id) ON DELETE CASCADE,
  award_name TEXT NOT NULL,
  awarding_body TEXT NOT NULL,
  category TEXT,
  year INTEGER NOT NULL,
  rank TEXT,
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_awards_law_firm ON law_firm_awards(law_firm_id);

ALTER TABLE law_firm_awards ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read access to awards"
  ON law_firm_awards FOR SELECT
  USING (true);

CREATE POLICY "Admins can manage awards"
  ON law_firm_awards FOR ALL
  USING (has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

-- Create content_type enum for thought leadership
CREATE TYPE content_type AS ENUM ('article', 'whitepaper', 'webinar', 'podcast', 'event');

-- Create law_firm_thought_leadership table
CREATE TABLE law_firm_thought_leadership (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  law_firm_id UUID NOT NULL REFERENCES anbieter(id) ON DELETE CASCADE,
  type content_type NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  authors UUID[] DEFAULT '{}',
  published_date DATE NOT NULL,
  url TEXT,
  file_url TEXT,
  thumbnail_url TEXT,
  tags TEXT[] DEFAULT '{}',
  view_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_thought_leadership_law_firm ON law_firm_thought_leadership(law_firm_id);

ALTER TABLE law_firm_thought_leadership ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read access to thought leadership"
  ON law_firm_thought_leadership FOR SELECT
  USING (true);

CREATE POLICY "Admins can manage thought leadership"
  ON law_firm_thought_leadership FOR ALL
  USING (has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

-- Create media_type enum
CREATE TYPE media_type AS ENUM ('image', 'video', 'document');

-- Create law_firm_media table
CREATE TABLE law_firm_media (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  law_firm_id UUID NOT NULL REFERENCES anbieter(id) ON DELETE CASCADE,
  type media_type NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  file_url TEXT NOT NULL,
  thumbnail_url TEXT,
  category TEXT DEFAULT 'general',
  display_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_media_law_firm ON law_firm_media(law_firm_id);

ALTER TABLE law_firm_media ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read access to media"
  ON law_firm_media FOR SELECT
  USING (true);

CREATE POLICY "Admins can manage media"
  ON law_firm_media FOR ALL
  USING (has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

-- Create law_firm_analytics table
CREATE TABLE law_firm_analytics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  law_firm_id UUID NOT NULL REFERENCES anbieter(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  profile_views INTEGER DEFAULT 0,
  search_appearances INTEGER DEFAULT 0,
  rfp_invitations_received INTEGER DEFAULT 0,
  rfp_responses_submitted INTEGER DEFAULT 0,
  leads_generated INTEGER DEFAULT 0,
  contact_requests INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(law_firm_id, date)
);

CREATE INDEX idx_analytics_law_firm_date ON law_firm_analytics(law_firm_id, date DESC);

ALTER TABLE law_firm_analytics ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read access to analytics"
  ON law_firm_analytics FOR SELECT
  USING (true);

CREATE POLICY "Admins can manage analytics"
  ON law_firm_analytics FOR ALL
  USING (has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role));