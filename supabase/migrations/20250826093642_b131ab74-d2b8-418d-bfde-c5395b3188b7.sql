-- Duplicate all existing mandates for both organizations and create user accounts more simply
DO $$
DECLARE
    contoso_org_id UUID;
    lopco_org_id UUID;
BEGIN
    -- Get organization IDs
    SELECT id INTO contoso_org_id FROM public.organizations WHERE name = 'Contoso';
    SELECT id INTO lopco_org_id FROM public.organizations WHERE name = 'lopco';
    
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