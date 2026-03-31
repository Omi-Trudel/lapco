-- Fix: reserved_amount was doubled, correct it to match commitment
UPDATE budget_allocations 
SET reserved_amount = 45000 
WHERE id = 'f45a94cb-30cf-47dd-b8db-175cdacc3b9b';