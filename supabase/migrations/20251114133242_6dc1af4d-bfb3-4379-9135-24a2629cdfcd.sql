-- Auto-detect and fix invoice versions
-- This migration finds invoices with matching core numbers (e.g., INV-2025-001, INV-2025-002)
-- and links them as versions with proper version_number and parent_invoice_id

DO $$
DECLARE
  invoice_rec RECORD;
  first_invoice_id UUID;
  version_counter INTEGER;
BEGIN
  -- For each group of invoices with same mandate, anbieter, and core invoice number
  FOR invoice_rec IN 
    WITH invoice_groups AS (
      SELECT 
        id,
        invoice_number,
        mandate_id,
        anbieter_id,
        created_at,
        -- Extract core invoice number by removing trailing -XXX pattern
        REGEXP_REPLACE(invoice_number, '-\d+$', '') as core_number
      FROM invoices
      ORDER BY 
        REGEXP_REPLACE(invoice_number, '-\d+$', ''),
        mandate_id,
        anbieter_id,
        created_at ASC
    )
    SELECT 
      core_number,
      mandate_id,
      anbieter_id,
      ARRAY_AGG(id ORDER BY created_at) as invoice_ids,
      COUNT(*) as version_count
    FROM invoice_groups
    GROUP BY core_number, mandate_id, anbieter_id
    HAVING COUNT(*) > 1  -- Only process groups with multiple versions
  LOOP
    -- Set the first invoice as version 1 (no parent)
    first_invoice_id := invoice_rec.invoice_ids[1];
    
    UPDATE invoices
    SET 
      version_number = 1,
      parent_invoice_id = NULL,
      updated_at = NOW()
    WHERE id = first_invoice_id;
    
    RAISE NOTICE 'Set invoice % as version 1', first_invoice_id;
    
    -- Set subsequent invoices as version 2, 3, etc. with parent linkage
    FOR version_counter IN 2..array_length(invoice_rec.invoice_ids, 1)
    LOOP
      UPDATE invoices
      SET 
        version_number = version_counter,
        parent_invoice_id = first_invoice_id,
        updated_at = NOW()
      WHERE id = invoice_rec.invoice_ids[version_counter];
      
      RAISE NOTICE 'Set invoice % as version % with parent %', 
        invoice_rec.invoice_ids[version_counter], 
        version_counter, 
        first_invoice_id;
    END LOOP;
  END LOOP;
  
  RAISE NOTICE 'Invoice version linking completed';
END $$;