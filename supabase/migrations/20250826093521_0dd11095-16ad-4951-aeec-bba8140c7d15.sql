-- Create user accounts for Achim and Marc
DO $$
DECLARE
    achim_user_id UUID;
    marc_user_id UUID;
    contoso_org_id UUID;
    lopco_org_id UUID;
BEGIN
    -- Get organization IDs
    SELECT id INTO contoso_org_id FROM public.organizations WHERE name = 'Contoso';
    SELECT id INTO lopco_org_id FROM public.organizations WHERE name = 'lopco';
    
    -- Insert users into auth.users if they don't exist
    INSERT INTO auth.users (
        instance_id,
        id,
        aud,
        role,
        email,
        encrypted_password,
        email_confirmed_at,
        created_at,
        updated_at,
        confirmation_token,
        email_change,
        email_change_token_new,
        recovery_token
    ) VALUES (
        '00000000-0000-0000-0000-000000000000',
        gen_random_uuid(),
        'authenticated',
        'authenticated',
        'at@legal-operations.com',
        crypt('password123', gen_salt('bf')),
        now(),
        now(),
        now(),
        '',
        '',
        '',
        ''
    ) ON CONFLICT (email) DO NOTHING
    RETURNING id INTO achim_user_id;
    
    -- Get Achim's user ID if already exists
    IF achim_user_id IS NULL THEN
        SELECT id INTO achim_user_id FROM auth.users WHERE email = 'at@legal-operations.com';
    END IF;
    
    INSERT INTO auth.users (
        instance_id,
        id,
        aud,
        role,
        email,
        encrypted_password,
        email_confirmed_at,
        created_at,
        updated_at,
        confirmation_token,
        email_change,
        email_change_token_new,
        recovery_token
    ) VALUES (
        '00000000-0000-0000-0000-000000000000',
        gen_random_uuid(),
        'authenticated',
        'authenticated',
        'marc@ohrendorf.eu',
        crypt('password123', gen_salt('bf')),
        now(),
        now(),
        now(),
        '',
        '',
        '',
        ''
    ) ON CONFLICT (email) DO NOTHING
    RETURNING id INTO marc_user_id;
    
    -- Get Marc's user ID if already exists
    IF marc_user_id IS NULL THEN
        SELECT id INTO marc_user_id FROM auth.users WHERE email = 'marc@ohrendorf.eu';
    END IF;
    
    -- Create profiles for both users
    INSERT INTO public.profiles (user_id, display_name) VALUES 
        (achim_user_id, 'Achim Tschauder'),
        (marc_user_id, 'Marc Ohrendorf')
    ON CONFLICT (user_id) DO UPDATE SET display_name = EXCLUDED.display_name;
    
    -- Assign systemadmin role to both users (all organizations)
    INSERT INTO public.organization_users (user_id, organization_id, role) VALUES 
        (achim_user_id, contoso_org_id, 'systemadmin'),
        (achim_user_id, lopco_org_id, 'systemadmin'),
        (marc_user_id, contoso_org_id, 'systemadmin'),
        (marc_user_id, lopco_org_id, 'systemadmin')
    ON CONFLICT (user_id, organization_id) DO UPDATE SET role = 'systemadmin';
    
    -- Duplicate all existing mandates for both organizations
    INSERT INTO public.mandates (title, description, status, owner_id, organization_id, created_at, updated_at)
    SELECT 
        title || ' (Contoso)',
        description,
        status,
        owner_id,
        contoso_org_id,
        created_at,
        updated_at
    FROM public.mandates 
    WHERE organization_id IS NULL;
    
    INSERT INTO public.mandates (title, description, status, owner_id, organization_id, created_at, updated_at)
    SELECT 
        title || ' (lopco)',
        description,
        status,
        owner_id,
        lopco_org_id,
        created_at,
        updated_at
    FROM public.mandates 
    WHERE organization_id IS NULL;
    
    -- Update original mandates to belong to Contoso (first organization)
    UPDATE public.mandates 
    SET organization_id = contoso_org_id 
    WHERE organization_id IS NULL;
    
END $$;