-- CRUD de catálogos auxiliares: marcas, colores y núcleos.
-- Ejecuta este script una vez en Supabase -> SQL Editor -> Run.
--
-- NOTA: mientras la app no tenga roles implementados, cualquier usuario
-- autenticado puede crear/editar/eliminar estos catálogos. Cuando implementes
-- roles, reemplaza estas policies por una que use es_admin().

grant usage on schema public to authenticated;

do $$
declare
  table_name text;
  seq_name text;
begin
  foreach table_name in array array['marcas', 'colores', 'nucleos']
  loop
    execute format(
      'grant select, insert, update, delete on table public.%I to authenticated',
      table_name
    );

    select pg_get_serial_sequence(format('public.%I', table_name), 'id')
    into seq_name;

    if seq_name is not null then
      execute format(
        'grant usage, select on sequence %s to authenticated',
        seq_name
      );
    end if;

    execute format(
      'alter table public.%I enable row level security',
      table_name
    );

    execute format(
      'drop policy if exists %I on public.%I',
      table_name || '_select_authenticated',
      table_name
    );
    execute format(
      'create policy %I on public.%I for select to authenticated using (true)',
      table_name || '_select_authenticated',
      table_name
    );

    execute format(
      'drop policy if exists %I on public.%I',
      table_name || '_insert_authenticated',
      table_name
    );
    execute format(
      'create policy %I on public.%I for insert to authenticated with check (true)',
      table_name || '_insert_authenticated',
      table_name
    );

    execute format(
      'drop policy if exists %I on public.%I',
      table_name || '_update_authenticated',
      table_name
    );
    execute format(
      'create policy %I on public.%I for update to authenticated using (true) with check (true)',
      table_name || '_update_authenticated',
      table_name
    );

    execute format(
      'drop policy if exists %I on public.%I',
      table_name || '_delete_authenticated',
      table_name
    );
    execute format(
      'create policy %I on public.%I for delete to authenticated using (true)',
      table_name || '_delete_authenticated',
      table_name
    );
  end loop;
end
$$;
