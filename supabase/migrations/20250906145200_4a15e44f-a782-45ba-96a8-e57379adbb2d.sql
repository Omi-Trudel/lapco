-- Phase 1: Database Schema Enhancements for User Management
-- Add user type categorization and enhanced security features

-- Create user_type enum for the three main user categories
CREATE TYPE public.user_type AS ENUM ('inhouse', 'external', 'provider');

-- Create profiles table to store user information and type
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  user_type user_type NOT NULL DEFAULT 'inhouse',
  display_name TEXT,
  email TEXT,
  avatar_url TEXT,
  phone TEXT,
  job_title TEXT,
  
  -- Security fields
  failed_login_attempts INTEGER DEFAULT 0,
  account_locked_until TIMESTAMP WITH TIME ZONE,
  last_login_at TIMESTAMP WITH TIME ZONE,
  last_login_ip TEXT,
  
  -- Timestamps
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS on profiles
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Create password reset tokens table
CREATE TABLE public.password_reset_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  reset_code TEXT NOT NULL, -- 6-digit code
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  used_at TIMESTAMP WITH TIME ZONE,
  ip_address TEXT,
  user_agent TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS on password reset tokens
ALTER TABLE public.password_reset_tokens ENABLE ROW LEVEL SECURITY;

-- Create index for faster lookups
CREATE INDEX idx_password_reset_tokens_user_id ON public.password_reset_tokens(user_id);
CREATE INDEX idx_password_reset_tokens_code ON public.password_reset_tokens(reset_code);
CREATE INDEX idx_password_reset_tokens_expires_at ON public.password_reset_tokens(expires_at);

-- Create login attempts tracking table
CREATE TABLE public.login_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL,
  ip_address TEXT,
  user_agent TEXT,
  success BOOLEAN NOT NULL DEFAULT FALSE,
  failure_reason TEXT,
  attempted_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS on login attempts
ALTER TABLE public.login_attempts ENABLE ROW LEVEL SECURITY;

-- Create index for login attempts
CREATE INDEX idx_login_attempts_email ON public.login_attempts(email);
CREATE INDEX idx_login_attempts_attempted_at ON public.login_attempts(attempted_at);

-- RLS Policies for profiles
CREATE POLICY "Users can view their own profile" ON public.profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can insert their own profile" ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "Admins can view all profiles" ON public.profiles
  FOR SELECT USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can update all profiles" ON public.profiles
  FOR UPDATE USING (has_role(auth.uid(), 'admin'::app_role));

-- RLS Policies for password reset tokens
CREATE POLICY "Users can view their own reset tokens" ON public.password_reset_tokens
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "System can insert reset tokens" ON public.password_reset_tokens
  FOR INSERT WITH CHECK (true);

CREATE POLICY "System can update reset tokens" ON public.password_reset_tokens
  FOR UPDATE USING (true);

-- RLS Policies for login attempts (admin only for security)
CREATE POLICY "Admins can view all login attempts" ON public.login_attempts
  FOR SELECT USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "System can insert login attempts" ON public.login_attempts
  FOR INSERT WITH CHECK (true);

-- Create trigger to update profiles updated_at
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Create function to handle new user profile creation
CREATE OR REPLACE FUNCTION public.handle_new_user_profile()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, display_name, email, user_type)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', NEW.email),
    NEW.email,
    COALESCE((NEW.raw_user_meta_data ->> 'user_type')::user_type, 'inhouse'::user_type)
  )
  ON CONFLICT (id) DO UPDATE SET
    display_name = COALESCE(NEW.raw_user_meta_data ->> 'full_name', NEW.email),
    email = NEW.email,
    updated_at = NOW();
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Create trigger for automatic profile creation
CREATE TRIGGER on_auth_user_created_profile
  AFTER INSERT OR UPDATE ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user_profile();

-- Create function to generate 6-digit reset codes
CREATE OR REPLACE FUNCTION public.generate_reset_code()
RETURNS TEXT AS $$
BEGIN
  RETURN LPAD(FLOOR(RANDOM() * 1000000)::TEXT, 6, '0');
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create function to create password reset token
CREATE OR REPLACE FUNCTION public.create_password_reset_token(user_email TEXT, ip_addr TEXT DEFAULT NULL, user_agent_str TEXT DEFAULT NULL)
RETURNS TEXT AS $$
DECLARE
  user_uuid UUID;
  reset_code TEXT;
  existing_tokens_count INTEGER;
BEGIN
  -- Find user by email
  SELECT au.id INTO user_uuid 
  FROM auth.users au 
  WHERE au.email = user_email;
  
  IF user_uuid IS NULL THEN
    RAISE EXCEPTION 'User not found';
  END IF;
  
  -- Check for rate limiting (max 3 attempts per hour)
  SELECT COUNT(*) INTO existing_tokens_count
  FROM public.password_reset_tokens
  WHERE user_id = user_uuid 
    AND created_at > NOW() - INTERVAL '1 hour';
    
  IF existing_tokens_count >= 3 THEN
    RAISE EXCEPTION 'Too many reset attempts. Please try again later.';
  END IF;
  
  -- Generate new reset code
  reset_code := public.generate_reset_code();
  
  -- Insert new token
  INSERT INTO public.password_reset_tokens (user_id, reset_code, expires_at, ip_address, user_agent)
  VALUES (user_uuid, reset_code, NOW() + INTERVAL '15 minutes', ip_addr, user_agent_str);
  
  RETURN reset_code;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;