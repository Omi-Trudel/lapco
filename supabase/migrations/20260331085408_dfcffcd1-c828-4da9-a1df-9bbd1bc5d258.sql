
-- Add RLS policies for matter_types admin management (if not exists)
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'matter_types' AND policyname = 'Admins can insert matter_types') THEN
    CREATE POLICY "Admins can insert matter_types"
      ON public.matter_types FOR INSERT
      TO authenticated
      WITH CHECK (EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role = 'admin'));
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'matter_types' AND policyname = 'Admins can update matter_types') THEN
    CREATE POLICY "Admins can update matter_types"
      ON public.matter_types FOR UPDATE
      TO authenticated
      USING (EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role = 'admin'));
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'matter_types' AND policyname = 'Admins can delete matter_types') THEN
    CREATE POLICY "Admins can delete matter_types"
      ON public.matter_types FOR DELETE
      TO authenticated
      USING (EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role = 'admin'));
  END IF;
END $$;
