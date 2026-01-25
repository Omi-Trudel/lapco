-- =====================================================
-- PHASE 1 PART 2: RLS Policy Fixes (final corrected version)
-- =====================================================

-- 2.1 anbieter table
DROP POLICY IF EXISTS "Anyone can view anbieter" ON anbieter;
DROP POLICY IF EXISTS "Authenticated users can view anbieter" ON anbieter;
CREATE POLICY "Authenticated users can view anbieter" ON anbieter
  FOR SELECT TO authenticated
  USING (auth.uid() IS NOT NULL);

-- 2.2 anbieter_profiles table
DROP POLICY IF EXISTS "Anyone can view anbieter profiles" ON anbieter_profiles;
DROP POLICY IF EXISTS "Authenticated users can view anbieter profiles" ON anbieter_profiles;
CREATE POLICY "Authenticated users can view anbieter profiles" ON anbieter_profiles
  FOR SELECT TO authenticated
  USING (auth.uid() IS NOT NULL);

-- 2.3 anbieter_rate_cards table
DROP POLICY IF EXISTS "Anyone can view rate cards" ON anbieter_rate_cards;
DROP POLICY IF EXISTS "Authenticated users can view rate cards" ON anbieter_rate_cards;
CREATE POLICY "Authenticated users can view rate cards" ON anbieter_rate_cards
  FOR SELECT TO authenticated
  USING (auth.uid() IS NOT NULL);

-- 2.4 benchmark table
DROP POLICY IF EXISTS "Anyone can view benchmarks" ON benchmark;
DROP POLICY IF EXISTS "Authenticated users can view benchmarks" ON benchmark;
CREATE POLICY "Authenticated users can view benchmarks" ON benchmark
  FOR SELECT TO authenticated
  USING (auth.uid() IS NOT NULL);

-- 2.5 bewertungen table
DROP POLICY IF EXISTS "Anyone can view bewertungen" ON bewertungen;
DROP POLICY IF EXISTS "Authenticated users can view bewertungen" ON bewertungen;
CREATE POLICY "Authenticated users can view bewertungen" ON bewertungen
  FOR SELECT TO authenticated
  USING (auth.uid() IS NOT NULL);

-- 2.6 matter_types table
DROP POLICY IF EXISTS "Anyone can view matter types" ON matter_types;
DROP POLICY IF EXISTS "Authenticated users can view matter types" ON matter_types;
CREATE POLICY "Authenticated users can view matter types" ON matter_types
  FOR SELECT TO authenticated
  USING (auth.uid() IS NOT NULL);

-- 2.7 organizations table
DROP POLICY IF EXISTS "Anyone can view organizations" ON organizations;
DROP POLICY IF EXISTS "Authenticated users can view organizations" ON organizations;
CREATE POLICY "Authenticated users can view organizations" ON organizations
  FOR SELECT TO authenticated
  USING (auth.uid() IS NOT NULL);

-- 2.8 law_firm_profiles table
DROP POLICY IF EXISTS "Anyone can view law firm profiles" ON law_firm_profiles;
DROP POLICY IF EXISTS "Authenticated users can view law firm profiles" ON law_firm_profiles;
CREATE POLICY "Authenticated users can view law firm profiles" ON law_firm_profiles
  FOR SELECT TO authenticated
  USING (auth.uid() IS NOT NULL);

-- 2.9 law_firm_practice_areas table
DROP POLICY IF EXISTS "Anyone can view practice areas" ON law_firm_practice_areas;
DROP POLICY IF EXISTS "Authenticated users can view practice areas" ON law_firm_practice_areas;
CREATE POLICY "Authenticated users can view practice areas" ON law_firm_practice_areas
  FOR SELECT TO authenticated
  USING (auth.uid() IS NOT NULL);

-- 2.10 law_firm_lawyers table
DROP POLICY IF EXISTS "Anyone can view lawyers" ON law_firm_lawyers;
DROP POLICY IF EXISTS "Authenticated users can view lawyers" ON law_firm_lawyers;
CREATE POLICY "Authenticated users can view lawyers" ON law_firm_lawyers
  FOR SELECT TO authenticated
  USING (auth.uid() IS NOT NULL);

-- 2.11 law_firm_awards table
DROP POLICY IF EXISTS "Anyone can view awards" ON law_firm_awards;
DROP POLICY IF EXISTS "Authenticated users can view awards" ON law_firm_awards;
CREATE POLICY "Authenticated users can view awards" ON law_firm_awards
  FOR SELECT TO authenticated
  USING (auth.uid() IS NOT NULL);

-- 2.12 law_firm_case_studies table
DROP POLICY IF EXISTS "Anyone can view case studies" ON law_firm_case_studies;
DROP POLICY IF EXISTS "Authenticated users can view case studies" ON law_firm_case_studies;
CREATE POLICY "Authenticated users can view case studies" ON law_firm_case_studies
  FOR SELECT TO authenticated
  USING (auth.uid() IS NOT NULL);

-- 2.13 law_firm_thought_leadership table
DROP POLICY IF EXISTS "Anyone can view thought leadership" ON law_firm_thought_leadership;
DROP POLICY IF EXISTS "Authenticated users can view thought leadership" ON law_firm_thought_leadership;
CREATE POLICY "Authenticated users can view thought leadership" ON law_firm_thought_leadership
  FOR SELECT TO authenticated
  USING (auth.uid() IS NOT NULL);

-- 2.14 law_firm_analytics table
DROP POLICY IF EXISTS "Anyone can view analytics" ON law_firm_analytics;
DROP POLICY IF EXISTS "Authenticated users can view analytics" ON law_firm_analytics;
CREATE POLICY "Authenticated users can view analytics" ON law_firm_analytics
  FOR SELECT TO authenticated
  USING (auth.uid() IS NOT NULL);

-- 2.15 law_firm_media table
DROP POLICY IF EXISTS "Anyone can view media" ON law_firm_media;
DROP POLICY IF EXISTS "Authenticated users can view media" ON law_firm_media;
CREATE POLICY "Authenticated users can view media" ON law_firm_media
  FOR SELECT TO authenticated
  USING (auth.uid() IS NOT NULL);

-- =====================================================
-- STEP 3: Fix INSERT policies with WITH CHECK (true)
-- =====================================================

-- 3.1 budget_alert_history - remove permissive policy
DROP POLICY IF EXISTS "System can insert budget alerts" ON budget_alert_history;
DROP POLICY IF EXISTS "Service role can insert budget alerts" ON budget_alert_history;

-- 3.2 login_attempts - only authenticated can track attempts (by email)
DROP POLICY IF EXISTS "System can insert login attempts" ON login_attempts;
DROP POLICY IF EXISTS "Service role can insert login attempts" ON login_attempts;
DROP POLICY IF EXISTS "Users can insert own login attempts" ON login_attempts;
DROP POLICY IF EXISTS "Track login attempts" ON login_attempts;
-- Allow authenticated users to insert login attempts (tracked by email, no user_id)
CREATE POLICY "Track login attempts" ON login_attempts
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() IS NOT NULL);

-- 3.3 password_reset_tokens - only via edge functions (service role)
DROP POLICY IF EXISTS "System can insert password reset tokens" ON password_reset_tokens;
DROP POLICY IF EXISTS "System can update password reset tokens" ON password_reset_tokens;
DROP POLICY IF EXISTS "Service role can insert reset tokens" ON password_reset_tokens;
DROP POLICY IF EXISTS "Service role can update reset tokens" ON password_reset_tokens;

-- =====================================================
-- STEP 4: Fix profiles table
-- =====================================================

DROP POLICY IF EXISTS "Profiles are viewable by everyone" ON profiles;

-- =====================================================
-- STEP 5: Fix password_reset_tokens SELECT
-- =====================================================

DROP POLICY IF EXISTS "Users can view their own unexpired password reset tokens" ON password_reset_tokens;