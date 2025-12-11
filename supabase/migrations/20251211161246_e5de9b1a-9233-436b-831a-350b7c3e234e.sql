-- Add foreign key from mandates.owner_id to profiles.user_id
-- This enables PostgREST nested selects for optimized queries

ALTER TABLE public.mandates 
ADD CONSTRAINT mandates_owner_id_profiles_fkey 
FOREIGN KEY (owner_id) 
REFERENCES public.profiles(user_id)
ON DELETE SET NULL;