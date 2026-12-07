-- CRUD de almacenes.
-- Ejecuta este script una vez en Supabase -> SQL Editor -> Run.
--
-- NOTA: mientras la app no tenga roles implementados, cualquier usuario
-- autenticado puede crear/editar/eliminar almacenes. Cuando implementes
-- roles, reemplaza estas policies por una que use es_admin().

grant usage on schema public to authenticated;
grant select, insert, update, delete on table public.almacenes to authenticated;

do $$
declare
  seq_name text;
begin
  select pg_get_serial_sequence('public.almacenes', 'id') into seq_name;

  if seq_name is not null then
    execute format('grant usage, select on sequence %s to authenticated', seq_name);
  end if;
end
$$;

alter table public.almacenes enable row level security;

drop policy if exists "almacenes_select_authenticated" on public.almacenes;
create policy "almacenes_select_authenticated"
  on public.almacenes
  for select
  to authenticated
  using (true);

drop policy if exists "almacenes_insert_authenticated" on public.almacenes;
create policy "almacenes_insert_authenticated"
  on public.almacenes
  for insert
  to authenticated
  with check (true);

drop policy if exists "almacenes_update_authenticated" on public.almacenes;
create policy "almacenes_update_authenticated"
  on public.almacenes
  for update
  to authenticated
  using (true)
  with check (true);

drop policy if exists "almacenes_delete_authenticated" on public.almacenes;
create policy "almacenes_delete_authenticated"
  on public.almacenes
  for delete
  to authenticated
  using (true);
