-- Enhanced mandate cascade deletion function with correct dependency order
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
      'error', 'Authentifizierung erforderlich',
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
      'error', 'Mandat nicht gefunden',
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
      'error', 'Unzureichende Berechtigung zum Löschen dieses Mandats',
      'mandate_id', _mandate_id::text
    );
  END IF;
  
  -- Temporarily disable RLS for this function's operations
  SET LOCAL row_security = off;
  
  -- Start deletion in correct dependency order
  
  -- 1. Delete message-related data (via rfps → message_threads)
  DELETE FROM message_read_status 
  WHERE message_id IN (
    SELECT m.id FROM messages m 
    JOIN message_threads mt ON mt.id = m.thread_id
    JOIN rfps r ON r.id = mt.rfp_id 
    WHERE r.mandate_id = _mandate_id
  );
  GET DIAGNOSTICS deleted_count = ROW_COUNT;
  deletion_stats := jsonb_set(deletion_stats, '{message_read_status}', deleted_count::text::jsonb);
  
  DELETE FROM message_drafts 
  WHERE thread_id IN (
    SELECT mt.id FROM message_threads mt 
    JOIN rfps r ON r.id = mt.rfp_id 
    WHERE r.mandate_id = _mandate_id
  );
  GET DIAGNOSTICS deleted_count = ROW_COUNT;
  deletion_stats := jsonb_set(deletion_stats, '{message_drafts}', deleted_count::text::jsonb);
  
  DELETE FROM messages 
  WHERE thread_id IN (
    SELECT mt.id FROM message_threads mt 
    JOIN rfps r ON r.id = mt.rfp_id 
    WHERE r.mandate_id = _mandate_id
  );
  GET DIAGNOSTICS deleted_count = ROW_COUNT;
  deletion_stats := jsonb_set(deletion_stats, '{messages}', deleted_count::text::jsonb);
  
  DELETE FROM message_threads 
  WHERE rfp_id IN (
    SELECT id FROM rfps WHERE mandate_id = _mandate_id
  );
  GET DIAGNOSTICS deleted_count = ROW_COUNT;
  deletion_stats := jsonb_set(deletion_stats, '{message_threads}', deleted_count::text::jsonb);
  
  -- 2. Delete external_work_package_submissions (via rfp_invitations)
  DELETE FROM external_work_package_submissions 
  WHERE rfp_invitation_id IN (
    SELECT ri.id FROM rfp_invitations ri 
    JOIN rfps r ON r.id = ri.rfp_id 
    WHERE r.mandate_id = _mandate_id
  );
  GET DIAGNOSTICS deleted_count = ROW_COUNT;
  deletion_stats := jsonb_set(deletion_stats, '{external_work_package_submissions}', deleted_count::text::jsonb);
  
  -- 3. Delete work_package_hourly_rates (via work_packages → phases)
  DELETE FROM work_package_hourly_rates 
  WHERE work_package_id IN (
    SELECT wp.id FROM work_packages wp 
    JOIN phases p ON p.id = wp.phase_id 
    WHERE p.mandate_id = _mandate_id
  );
  GET DIAGNOSTICS deleted_count = ROW_COUNT;
  deletion_stats := jsonb_set(deletion_stats, '{work_package_hourly_rates}', deleted_count::text::jsonb);
  
  -- 4. Delete activities (via work_packages → phases)
  DELETE FROM activities 
  WHERE work_package_id IN (
    SELECT wp.id FROM work_packages wp 
    JOIN phases p ON p.id = wp.phase_id 
    WHERE p.mandate_id = _mandate_id
  );
  GET DIAGNOSTICS deleted_count = ROW_COUNT;
  deletion_stats := jsonb_set(deletion_stats, '{activities}', deleted_count::text::jsonb);
  
  -- 5. Delete work_packages (via phases)
  DELETE FROM work_packages 
  WHERE phase_id IN (
    SELECT id FROM phases WHERE mandate_id = _mandate_id
  );
  GET DIAGNOSTICS deleted_count = ROW_COUNT;
  deletion_stats := jsonb_set(deletion_stats, '{work_packages}', deleted_count::text::jsonb);
  
  -- 6. Delete anbieter_rfp_boards (via rfps)
  DELETE FROM anbieter_rfp_boards 
  WHERE rfp_id IN (
    SELECT id FROM rfps WHERE mandate_id = _mandate_id
  );
  GET DIAGNOSTICS deleted_count = ROW_COUNT;
  deletion_stats := jsonb_set(deletion_stats, '{anbieter_rfp_boards}', deleted_count::text::jsonb);
  
  -- 7. Delete rfp_invitations (via rfps)
  DELETE FROM rfp_invitations 
  WHERE rfp_id IN (
    SELECT id FROM rfps WHERE mandate_id = _mandate_id
  );
  GET DIAGNOSTICS deleted_count = ROW_COUNT;
  deletion_stats := jsonb_set(deletion_stats, '{rfp_invitations}', deleted_count::text::jsonb);
  
  -- 8. Delete rfps
  DELETE FROM rfps WHERE mandate_id = _mandate_id;
  GET DIAGNOSTICS deleted_count = ROW_COUNT;
  deletion_stats := jsonb_set(deletion_stats, '{rfps}', deleted_count::text::jsonb);
  
  -- 9. Delete phases
  DELETE FROM phases WHERE mandate_id = _mandate_id;
  GET DIAGNOSTICS deleted_count = ROW_COUNT;
  deletion_stats := jsonb_set(deletion_stats, '{phases}', deleted_count::text::jsonb);
  
  -- 10. Delete mandate_work_packages
  DELETE FROM mandate_work_packages WHERE mandate_id = _mandate_id;
  GET DIAGNOSTICS deleted_count = ROW_COUNT;
  deletion_stats := jsonb_set(deletion_stats, '{mandate_work_packages}', deleted_count::text::jsonb);
  
  -- 11. Delete mandate_members
  DELETE FROM mandate_members WHERE mandate_id = _mandate_id;
  GET DIAGNOSTICS deleted_count = ROW_COUNT;
  deletion_stats := jsonb_set(deletion_stats, '{mandate_members}', deleted_count::text::jsonb);
  
  -- 12. Delete unified_templates (matter_id references)
  DELETE FROM unified_templates WHERE matter_id = _mandate_id;
  GET DIAGNOSTICS deleted_count = ROW_COUNT;
  deletion_stats := jsonb_set(deletion_stats, '{unified_templates}', deleted_count::text::jsonb);
  
  -- 13. **CRITICAL FIX: Clear mandates.template_id reference BEFORE deleting matter_templates**
  UPDATE mandates 
  SET template_id = NULL 
  WHERE id = _mandate_id AND template_id IS NOT NULL;
  GET DIAGNOSTICS deleted_count = ROW_COUNT;
  deletion_stats := jsonb_set(deletion_stats, '{mandates_template_id_cleared}', deleted_count::text::jsonb);
  
  -- 14. Delete matter_templates (now safe after clearing reference)
  DELETE FROM matter_templates WHERE mandate_id = _mandate_id;
  GET DIAGNOSTICS deleted_count = ROW_COUNT;
  deletion_stats := jsonb_set(deletion_stats, '{matter_templates}', deleted_count::text::jsonb);
  
  -- 15. Delete mandate_templates linking records
  DELETE FROM mandate_templates WHERE mandate_id = _mandate_id;
  GET DIAGNOSTICS deleted_count = ROW_COUNT;
  deletion_stats := jsonb_set(deletion_stats, '{mandate_templates}', deleted_count::text::jsonb);
  
  -- 16. Finally delete the mandate itself
  DELETE FROM mandates WHERE id = _mandate_id;
  GET DIAGNOSTICS deleted_count = ROW_COUNT;
  deletion_stats := jsonb_set(deletion_stats, '{mandates}', deleted_count::text::jsonb);
  
  -- Return deletion statistics
  deletion_stats := jsonb_set(deletion_stats, '{success}', 'true'::jsonb);
  deletion_stats := jsonb_set(deletion_stats, '{mandate_id}', to_jsonb(_mandate_id::text));
  deletion_stats := jsonb_set(deletion_stats, '{message}', to_jsonb('Mandat und alle zugehörigen Daten wurden erfolgreich gelöscht'));
  
  RETURN deletion_stats;
  
EXCEPTION
  WHEN others THEN
    -- Rollback will happen automatically due to transaction
    RETURN jsonb_build_object(
      'success', false,
      'error', SQLERRM,
      'mandate_id', _mandate_id::text,
      'message', 'Fehler beim Löschen des Mandats: ' || SQLERRM
    );
END;
$function$;