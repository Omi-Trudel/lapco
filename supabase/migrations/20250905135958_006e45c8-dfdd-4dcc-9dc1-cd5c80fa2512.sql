-- Allow external users (linked via external_user_anbieter) to update their own invitation status
BEGIN;

CREATE POLICY "External users can update their invitations"
ON public.rfp_invitations
FOR UPDATE
USING (
  EXISTS (
    SELECT 1
    FROM public.external_user_anbieter eua
    JOIN public.external_users eu ON eu.id = eua.external_user_id
    WHERE eua.anbieter_id = rfp_invitations.anbieter_id
      AND eu.user_id = auth.uid()
  )
)
WITH CHECK (
  status IN ('submitted', 'accessed', 'pending') AND
  EXISTS (
    SELECT 1
    FROM public.external_user_anbieter eua
    JOIN public.external_users eu ON eu.id = eua.external_user_id
    WHERE eua.anbieter_id = rfp_invitations.anbieter_id
      AND eu.user_id = auth.uid()
  )
);

COMMIT;