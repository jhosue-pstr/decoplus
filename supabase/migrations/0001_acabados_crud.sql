-- CRUD de ejemplo para la tabla public.acabados.
-- Ejecuta este script una vez en Supabase → SQL Editor → Run.
--
-- NOTA: mientras la app no tenga roles implementados, cualquier usuario
-- autenticado puede crear/editar/eliminar acabados. Cuando implementes
-- roles, reemplaza estas policies por una que use es_admin().

grant usage on schema public to authenticated;
grant select, insert, update, delete on table public.acabados to authenticated;

do $$
declare
  seq_name text;
begin
  select pg_get_serial_sequence('public.acabados', 'id') into seq_name;

  if seq_name is not null then
    execute format('grant usage, select on sequence %s to authenticated', seq_name);
  end if;
end
$$;

alter table public.acabados enable row level security;

drop policy if exists "acabados_select_authenticated" on public.acabados;
create policy "acabados_select_authenticated"
  on public.acabados
  for select
  to authenticated
  using (true);

drop policy if exists "acabados_insert_authenticated" on public.acabados;
create policy "acabados_insert_authenticated"
  on public.acabados
  for insert
  to authenticated
  with check (true);

drop policy if exists "acabados_update_authenticated" on public.acabados;
create policy "acabados_update_authenticated"
  on public.acabados
  for update
  to authenticated
  using (true)
  with check (true);

drop policy if exists "acabados_delete_authenticated" on public.acabados;
create policy "acabados_delete_authenticated"
  on public.acabados
  for delete
  to authenticated
  using (true);
