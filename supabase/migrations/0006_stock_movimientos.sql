-- Stock por almacén y movimientos de inventario.
-- Ejecuta este script una vez en Supabase -> SQL Editor -> Run.
-- Requiere haber ejecutado antes 0001..0004.
--
-- NOTA: la escritura de stock solo ocurre por las funciones
-- registrar_movimiento y registrar_traslado. Los clientes no escriben
-- directamente en stock ni en movimientos.

do $$
begin
  if not exists (select 1 from pg_type where typname = 'tipo_movimiento') then
    create type tipo_movimiento as enum (
      'entrada',
      'salida',
      'ajuste',
      'traslado_in',
      'traslado_out'
    );
  end if;
end
$$;

create table if not exists public.stock (
  tablero_id bigint not null references public.tableros(id) on delete cascade,
  almacen_id bigint not null references public.almacenes(id),
  cantidad   int not null default 0 check (cantidad >= 0),
  primary key (tablero_id, almacen_id)
);

create table if not exists public.movimientos (
  id               bigint generated always as identity primary key,
  tablero_id       bigint not null references public.tableros(id),
  almacen_id       bigint not null references public.almacenes(id),
  tipo             tipo_movimiento not null,
  cantidad         int not null check (cantidad >= 0),
  stock_resultante int not null check (stock_resultante >= 0),
  usuario_id       uuid not null references public.profiles(id),
  referencia       text,
  motivo           text,
  created_at       timestamptz not null default now()
);

create index if not exists movimientos_tablero_idx
  on public.movimientos (tablero_id, created_at desc);
create index if not exists movimientos_almacen_idx
  on public.movimientos (almacen_id, created_at desc);

grant usage on schema public to authenticated;
grant select on table public.stock to authenticated;
grant select on table public.movimientos to authenticated;

alter table public.stock enable row level security;
alter table public.movimientos enable row level security;

drop policy if exists "stock_select_authenticated" on public.stock;
create policy "stock_select_authenticated"
  on public.stock
  for select
  to authenticated
  using (true);

drop policy if exists "movimientos_select_authenticated" on public.movimientos;
create policy "movimientos_select_authenticated"
  on public.movimientos
  for select
  to authenticated
  using (true);

-- Registra un movimiento y actualiza el stock en una sola transacción.
create or replace function public.registrar_movimiento(
  p_tablero_id bigint,
  p_almacen_id bigint,
  p_tipo       tipo_movimiento,
  p_cantidad   int,
  p_referencia text default null,
  p_motivo     text default null
) returns int
language plpgsql
security definer
set search_path = public
as $$
declare
  v_usuario uuid := auth.uid();
  v_actual  int;
  v_nuevo   int;
begin
  if v_usuario is null then
    raise exception 'No autenticado';
  end if;

  if p_tipo <> 'ajuste' and p_cantidad <= 0 then
    raise exception 'La cantidad debe ser mayor a 0';
  end if;

  insert into stock (tablero_id, almacen_id, cantidad)
  values (p_tablero_id, p_almacen_id, 0)
  on conflict (tablero_id, almacen_id) do nothing;

  select cantidad into v_actual
  from stock
  where tablero_id = p_tablero_id
    and almacen_id = p_almacen_id
  for update;

  v_nuevo := case
    when p_tipo in ('entrada', 'traslado_in')  then v_actual + p_cantidad
    when p_tipo in ('salida', 'traslado_out')  then v_actual - p_cantidad
    when p_tipo = 'ajuste'                     then p_cantidad
  end;

  if v_nuevo < 0 then
    raise exception 'Stock insuficiente: disponible %, solicitado %',
      v_actual, p_cantidad;
  end if;

  update stock
  set cantidad = v_nuevo
  where tablero_id = p_tablero_id
    and almacen_id = p_almacen_id;

  insert into movimientos
    (tablero_id, almacen_id, tipo, cantidad, stock_resultante, usuario_id, referencia, motivo)
  values
    (p_tablero_id, p_almacen_id, p_tipo, p_cantidad, v_nuevo, v_usuario, p_referencia, p_motivo);

  return v_nuevo;
end;
$$;

-- Traslado entre almacenes (2 movimientos en una transacción).
create or replace function public.registrar_traslado(
  p_tablero_id bigint,
  p_origen_id  bigint,
  p_destino_id bigint,
  p_cantidad   int,
  p_referencia text default null
) returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_origen_id = p_destino_id then
    raise exception 'El almacén de origen y destino deben ser distintos';
  end if;

  perform registrar_movimiento(
    p_tablero_id, p_origen_id, 'traslado_out', p_cantidad,
    p_referencia, 'Traslado al almacén ' || p_destino_id
  );

  perform registrar_movimiento(
    p_tablero_id, p_destino_id, 'traslado_in', p_cantidad,
    p_referencia, 'Traslado desde el almacén ' || p_origen_id
  );
end;
$$;

grant execute on function public.registrar_movimiento(
  bigint, bigint, tipo_movimiento, int, text, text
) to authenticated;

grant execute on function public.registrar_traslado(
  bigint, bigint, bigint, int, text
) to authenticated;
