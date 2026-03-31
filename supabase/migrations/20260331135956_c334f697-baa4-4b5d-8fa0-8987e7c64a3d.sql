-- Retroactively create budget commitment for Testmatter 25 March 26
-- This is a one-time data fix
SELECT auto_create_budget_commitment(
  '86042798-c753-4ca4-b969-c3a6603605b9'::uuid,
  '83153c08-51dc-4f8b-8dad-53be683a522f'::uuid,
  45000
);