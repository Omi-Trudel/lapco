-- Auto-assign users to a default organization when they don't have one
-- First, ensure there's a default organization
INSERT INTO public.organizations (name) 
VALUES ('Default Organization') 
ON CONFLICT DO NOTHING;

-- Create a function to auto-assign users to default org
CREATE OR REPLACE FUNCTION public.ensure_user_has_organization()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    default_org_id UUID;
BEGIN
    -- Check if user already has an organization
    IF NOT EXISTS (
        SELECT 1 FROM public.organization_users 
        WHERE user_id = NEW.id
    ) THEN
        -- Get or create default organization
        SELECT id INTO default_org_id 
        FROM public.organizations 
        WHERE name = 'Default Organization' 
        LIMIT 1;
        
        IF default_org_id IS NULL THEN
            INSERT INTO public.organizations (name) 
            VALUES ('Default Organization') 
            RETURNING id INTO default_org_id;
        END IF;
        
        -- Assign user to default organization
        INSERT INTO public.organization_users (user_id, organization_id, role)
        VALUES (NEW.id, default_org_id, 'user');
    END IF;
    
    RETURN NEW;
END;
$$;

-- Create trigger to auto-assign users
DROP TRIGGER IF EXISTS ensure_user_org_assignment ON auth.users;
CREATE TRIGGER ensure_user_org_assignment
    AFTER INSERT ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION public.ensure_user_has_organization();

-- Assign existing users to default organization
DO $$
DECLARE
    default_org_id UUID;
    user_record RECORD;
BEGIN
    -- Get or create default organization
    SELECT id INTO default_org_id 
    FROM public.organizations 
    WHERE name = 'Default Organization' 
    LIMIT 1;
    
    IF default_org_id IS NULL THEN
        INSERT INTO public.organizations (name) 
        VALUES ('Default Organization') 
        RETURNING id INTO default_org_id;
    END IF;
    
    -- Assign all existing users without organization to default org
    FOR user_record IN 
        SELECT au.id 
        FROM auth.users au 
        LEFT JOIN public.organization_users ou ON au.id = ou.user_id 
        WHERE ou.user_id IS NULL
    LOOP
        INSERT INTO public.organization_users (user_id, organization_id, role)
        VALUES (user_record.id, default_org_id, 'user')
        ON CONFLICT DO NOTHING;
    END LOOP;
END $$;