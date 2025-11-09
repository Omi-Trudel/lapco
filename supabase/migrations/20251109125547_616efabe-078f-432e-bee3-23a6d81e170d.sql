-- Data correction: Fix pricing type for Legal Due Diligence work package
-- This corrects an inconsistency where pricing_type is 'cap' but pricing field is 'Aufwand'
UPDATE mandate_work_packages 
SET pricing = 'Cap'
WHERE id = '421fd9ed-10a5-43ac-9182-098010512ecb';