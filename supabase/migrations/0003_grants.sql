-- Newer Supabase projects no longer grant table access to the API roles
-- automatically. Row Level Security (0001) still decides which rows each
-- role may see or change; these grants only let the roles reach the tables.
grant usage on schema public to anon, authenticated, service_role;
grant select, insert, update, delete on all tables in schema public to authenticated, service_role;
grant select on all tables in schema public to anon;
grant insert on public.bookings, public.page_views, public.link_clicks to anon;
grant usage, select on all sequences in schema public to anon, authenticated, service_role;
grant execute on all functions in schema public to anon, authenticated, service_role;
alter default privileges in schema public grant select, insert, update, delete on tables to authenticated, service_role;
alter default privileges in schema public grant usage, select on sequences to anon, authenticated, service_role;
