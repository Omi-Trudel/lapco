-- Fix the delete_mandate_cascade function to handle RLS properly
CREATE OR REPLACE FUNCTION public.delete_mandate_cascade(_mandate_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  deletion_stats jsonb := jsonb_build_object();
  deleted_count integer;
  current_user_id uuid;
  mandate_owner_id uuid;
  mandate_org_id uuid;
  has_permission boolean := false;
BEGIN
  -- Get current user
  current_user_id := auth.uid();
  
  -- Check if user is authenticated
  IF current_user_id IS NULL THEN
    RETURN jsonb_build_object(
      'success', false,
      'error', 'Authentication required',
      'mandate_id', _mandate_id::text
    );
  END IF;
  
  -- Get mandate details for permission checking
  SELECT owner_id, organization_id 
  INTO mandate_owner_id, mandate_org_id
  FROM mandates 
  WHERE id = _mandate_id;
  
  -- Check if mandate exists
  IF mandate_owner_id IS NULL THEN
    RETURN jsonb_build_object(
      'success', false,
      'error', 'Mandate not found',
      'mandate_id', _mandate_id::text
    );
  END IF;
  
  -- Check permissions: owner, system admin, or org admin
  IF current_user_id = mandate_owner_id THEN
    has_permission := true;
  ELSIF is_systemadmin(current_user_id) THEN
    has_permission := true;
  ELSIF mandate_org_id IS NOT NULL AND has_org_role(current_user_id, mandate_org_id, 'admin'::organization_role) THEN
    has_permission := true;
  END IF;
  
  -- Return error if no permission
  IF NOT has_permission THEN
    RETURN jsonb_build_object(
      'success', false,
      'error', 'Insufficient permissions to delete this mandate',
      'mandate_id', _mandate_id::text
    );
  END IF;
  
  -- Temporarily disable RLS for this function's operations
  SET LOCAL row_security = off;
  
  -- Start deletion in reverse dependency order
  
  -- 1. Delete external_work_package_submissions (via rfp_invitations)
  DELETE FROM external_work_package_submissions 
  WHERE rfp_invitation_id IN (
    SELECT ri.id FROM rfp_invitations ri 
    JOIN rfps r ON r.id = ri.rfp_id 
    WHERE r.mandate_id = _mandate_id
  );
  GET DIAGNOSTICS deleted_count = ROW_COUNT;
  deletion_stats := jsonb_set(deletion_stats, '{external_work_package_submissions}', deleted_count::text::jsonb);
  
  -- 2. Delete work_package_hourly_rates (via work_packages → phases)
  DELETE FROM work_package_hourly_rates 
  WHERE work_package_id IN (
    SELECT wp.id FROM work_packages wp 
    JOIN phases p ON p.id = wp.phase_id 
    WHERE p.mandate_id = _mandate_id
  );
  GET DIAGNOSTICS deleted_count = ROW_COUNT;
  deletion_stats := jsonb_set(deletion_stats, '{work_package_hourly_rates}', deleted_count::text::jsonb);
  
  -- 3. Delete activities (via work_packages → phases)
  DELETE FROM activities 
  WHERE work_package_id IN (
    SELECT wp.id FROM work_packages wp 
    JOIN phases p ON p.id = wp.phase_id 
    WHERE p.mandate_id = _mandate_id
  );
  GET DIAGNOSTICS deleted_count = ROW_COUNT;
  deletion_stats := jsonb_set(deletion_stats, '{activities}', deleted_count::text::jsonb);
  
  -- 4. Delete work_packages (via phases)
  DELETE FROM work_packages 
  WHERE phase_id IN (
    SELECT id FROM phases WHERE mandate_id = _mandate_id
  );
  GET DIAGNOSTICS deleted_count = ROW_COUNT;
  deletion_stats := jsonb_set(deletion_stats, '{work_packages}', deleted_count::text::jsonb);
  
  -- 5. Delete anbieter_rfp_boards (via rfps)
  DELETE FROM anbieter_rfp_boards 
  WHERE rfp_id IN (
    SELECT id FROM rfps WHERE mandate_id = _mandate_id
  );
  GET DIAGNOSTICS deleted_count = ROW_COUNT;
  deletion_stats := jsonb_set(deletion_stats, '{anbieter_rfp_boards}', deleted_count::text::jsonb);
  
  -- 6. Delete rfp_invitations (via rfps)
  DELETE FROM rfp_invitations 
  WHERE rfp_id IN (
    SELECT id FROM rfps WHERE mandate_id = _mandate_id
  );
  GET DIAGNOSTICS deleted_count = ROW_COUNT;
  deletion_stats := jsonb_set(deletion_stats, '{rfp_invitations}', deleted_count::text::jsonb);
  
  -- 7. Delete rfps
  DELETE FROM rfps WHERE mandate_id = _mandate_id;
  GET DIAGNOSTICS deleted_count = ROW_COUNT;
  deletion_stats := jsonb_set(deletion_stats, '{rfps}', deleted_count::text::jsonb);
  
  -- 8. Delete phases
  DELETE FROM phases WHERE mandate_id = _mandate_id;
  GET DIAGNOSTICS deleted_count = ROW_COUNT;
  deletion_stats := jsonb_set(deletion_stats, '{phases}', deleted_count::text::jsonb);
  
  -- 9. Delete mandate_work_packages
  DELETE FROM mandate_work_packages WHERE mandate_id = _mandate_id;
  GET DIAGNOSTICS deleted_count = ROW_COUNT;
  deletion_stats := jsonb_set(deletion_stats, '{mandate_work_packages}', deleted_count::text::jsonb);
  
  -- 10. Delete mandate_members
  DELETE FROM mandate_members WHERE mandate_id = _mandate_id;
  GET DIAGNOSTICS deleted_count = ROW_COUNT;
  deletion_stats := jsonb_set(deletion_stats, '{mandate_members}', deleted_count::text::jsonb);
  
  -- 11. Delete matter_templates
  DELETE FROM matter_templates WHERE mandate_id = _mandate_id;
  GET DIAGNOSTICS deleted_count = ROW_COUNT;
  deletion_stats := jsonb_set(deletion_stats, '{matter_templates}', deleted_count::text::jsonb);
  
  -- 12. Delete mandate_templates linking records
  DELETE FROM mandate_templates WHERE mandate_id = _mandate_id;
  GET DIAGNOSTICS deleted_count = ROW_COUNT;
  deletion_stats := jsonb_set(deletion_stats, '{mandate_templates}', deleted_count::text::jsonb);
  
  -- 13. Finally delete the mandate itself
  DELETE FROM mandates WHERE id = _mandate_id;
  GET DIAGNOSTICS deleted_count = ROW_COUNT;
  deletion_stats := jsonb_set(deletion_stats, '{mandates}', deleted_count::text::jsonb);
  
  -- Return deletion statistics
  deletion_stats := jsonb_set(deletion_stats, '{success}', 'true'::jsonb);
  deletion_stats := jsonb_set(deletion_stats, '{mandate_id}', to_jsonb(_mandate_id::text));
  
  RETURN deletion_stats;
  
EXCEPTION
  WHEN others THEN
    -- Rollback will happen automatically due to transaction
    RETURN jsonb_build_object(
      'success', false,
      'error', SQLERRM,
      'mandate_id', _mandate_id::text
    );
END;
$function$;