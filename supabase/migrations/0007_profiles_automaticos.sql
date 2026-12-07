-- Perfiles de usuario.
-- Ejecuta este script una vez en Supabase -> SQL Editor -> Run.
--
-- Los movimientos guardan usuario_id y ese campo referencia a profiles(id).
-- Si un usuario de Authentication no tiene perfil, registrar_movimiento falla
-- con "violates foreign key constraint movimientos_usuario_id_fkey".
--
-- Este script:
--   1. Crea el perfil de los usuarios existentes que no lo tengan.
--   2. Crea automáticamente el perfil cuando se registre un usuario nuevo.

insert into public.profiles (id, nombre)
select
  u.id,
  coalesce(
    nullif(u.raw_user_meta_data ->> 'nombre', ''),
    nullif(split_part(coalesce(u.email, ''), '@', 1), ''),
    'Usuario'
  )
from auth.users u
left join public.profiles p on p.id = u.id
where p.id is null
on conflict (id) do nothing;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, nombre)
  values (
    new.id,
    coalesce(
      nullif(new.raw_user_meta_data ->> 'nombre', ''),
      nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
      'Usuario'
    )
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
