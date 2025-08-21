-- Restrict profiles visibility to authenticated users only
ALTER POLICY "Profiles are viewable by everyone"
ON public.profiles
USING (auth.uid() IS NOT NULL);

-- Stop storing user emails in display_name on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  INSERT INTO public.profiles (user_id, display_name)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', NULL)
  );
  
  -- Give first user admin role (auto-admin setup)
  IF NOT EXISTS (SELECT 1 FROM public.user_roles WHERE role = 'admin') THEN
    INSERT INTO public.user_roles (user_id, role)
    VALUES (NEW.id, 'admin');
  END IF;
  
  RETURN NEW;
END;
$function$;

-- Sanitize existing leaked emails in display_name
UPDATE public.profiles
SET display_name = NULL
WHERE display_name ~* '^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$';

-- Refresh PostgREST cache to apply policy/function changes immediately
select pg_notify('pgrst', 'reload schema');