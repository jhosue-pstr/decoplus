-- Fotos del catálogo: almacenes y colores.
-- Ejecuta este script una vez en Supabase -> SQL Editor -> Run.
-- Crea el bucket público "catalogos" y las columnas foto_path.
--
-- NOTA: el bucket es público para que next/image pueda cargar las fotos
-- directamente. Solo los usuarios autenticados pueden subir, reemplazar o
-- borrar archivos.

alter table public.almacenes add column if not exists foto_path text;
alter table public.colores add column if not exists foto_path text;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'catalogos',
  'catalogos',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "catalogos_select_public" on storage.objects;

drop policy if exists "catalogos_insert_authenticated" on storage.objects;
create policy "catalogos_insert_authenticated"
  on storage.objects
  for insert
  to authenticated
  with check (bucket_id = 'catalogos');

drop policy if exists "catalogos_update_authenticated" on storage.objects;
create policy "catalogos_update_authenticated"
  on storage.objects
  for update
  to authenticated
  using (bucket_id = 'catalogos')
  with check (bucket_id = 'catalogos');

drop policy if exists "catalogos_delete_authenticated" on storage.objects;
create policy "catalogos_delete_authenticated"
  on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'catalogos');
