-- CRUD de tableros.
-- Ejecuta este script una vez en Supabase -> SQL Editor -> Run.
-- Requiere haber ejecutado antes 0003_catalogos_crud.sql.
--
-- NOTA: mientras la app no tenga roles implementados, cualquier usuario
-- autenticado puede crear/editar/eliminar tableros. Cuando implementes
-- roles, reemplaza estas policies por una que use es_admin().

grant usage on schema public to authenticated;
grant select, insert, update, delete on table public.tableros to authenticated;

do $$
declare
  seq_name text;
begin
  select pg_get_serial_sequence('public.tableros', 'id') into seq_name;

  if seq_name is not null then
    execute format('grant usage, select on sequence %s to authenticated', seq_name);
  end if;
end
$$;

alter table public.tableros enable row level security;

drop policy if exists "tableros_select_authenticated" on public.tableros;
create policy "tableros_select_authenticated"
  on public.tableros
  for select
  to authenticated
  using (true);

drop policy if exists "tableros_insert_authenticated" on public.tableros;
create policy "tableros_insert_authenticated"
  on public.tableros
  for insert
  to authenticated
  with check (true);

drop policy if exists "tableros_update_authenticated" on public.tableros;
create policy "tableros_update_authenticated"
  on public.tableros
  for update
  to authenticated
  using (true)
  with check (true);

drop policy if exists "tableros_delete_authenticated" on public.tableros;
create policy "tableros_delete_authenticated"
  on public.tableros
  for delete
  to authenticated
  using (true);
