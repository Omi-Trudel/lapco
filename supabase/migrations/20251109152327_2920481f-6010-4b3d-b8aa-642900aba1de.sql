-- Step 1: Add matter_type column (TEXT type for flexibility)
ALTER TABLE matter_templates 
ADD COLUMN IF NOT EXISTS matter_type TEXT;

-- Step 2: Copy existing data from mandate_type to matter_type
UPDATE matter_templates 
SET matter_type = mandate_type::text 
WHERE matter_type IS NULL;

-- Step 3: Set a default for any NULL values
UPDATE matter_templates 
SET matter_type = 'contract' 
WHERE matter_type IS NULL;

-- Step 4: Drop the old mandate_type enum column
ALTER TABLE matter_templates 
DROP COLUMN IF EXISTS mandate_type;

-- Step 5: Add NOT NULL constraint to matter_type
ALTER TABLE matter_templates 
ALTER COLUMN matter_type SET NOT NULL;