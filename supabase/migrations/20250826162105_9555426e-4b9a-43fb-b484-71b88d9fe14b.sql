-- Create enum type for work package status if not exists
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'work_package_status') THEN
    CREATE TYPE public.work_package_status AS ENUM ('open', 'in_progress', 'done');
  END IF;
END$$;

-- Add status column to work_packages
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' AND table_name = 'work_packages' AND column_name = 'status'
  ) THEN
    ALTER TABLE public.work_packages
      ADD COLUMN status public.work_package_status NOT NULL DEFAULT 'open';
  END IF;
END$$;

-- Add deadline column to work_packages
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' AND table_name = 'work_packages' AND column_name = 'deadline'
  ) THEN
    ALTER TABLE public.work_packages
      ADD COLUMN deadline date NULL;
  END IF;
END$$;