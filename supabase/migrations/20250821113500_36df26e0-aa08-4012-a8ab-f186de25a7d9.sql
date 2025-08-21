-- Refresh PostgREST schema cache so new tables are visible to the API
select pg_notify('pgrst', 'reload schema');
-- Also refresh config just in case (harmless if unchanged)
select pg_notify('pgrst', 'reload config');