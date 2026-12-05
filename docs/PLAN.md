# Decoplus — Sistema de Inventario

Plan técnico y de producto para el inventario de tableros de melamina de **Decoplus**.

---

## 1. Resumen

Decoplus necesita un sistema web para controlar el inventario de **tableros completos de melamina** en **2 almacenes** (diseñado para N almacenes). Por ahora es **solo inventario**: sin ventas, sin facturación, sin cortes y sin retazos.

**Objetivo del MVP:** saber en tiempo real cuántos tableros hay de cada combinación `marca × color × acabado × núcleo × espesor × medida`, por almacén, con historial de todos los movimientos.

---

## 2. Stack

| Capa | Tecnología | Motivo |
|---|---|---|
| Frontend | **Next.js (App Router) + TypeScript** | Web moderna, server actions, deploy simple |
| Estilos | **Tailwind CSS** | Rapidez de UI |
| Base de datos | **PostgreSQL (Supabase)** | Postgres puro, migraciones SQL |
| Auth | **Supabase Auth** | Login sin implementar JWT a mano |
| Permisos | **Row Level Security (RLS)** | El almacenero solo opera su almacén |
| Deploy | **Vercel + Supabase** | Cero infra que mantener |

> FastAPI + Postgres queda como opción futura para reportes o integraciones (bot de WhatsApp, etc.). El esquema es SQL puro, así que migrar es trivial.

---

## 3. Alcance

### Entra en el MVP
- Catálogo de tableros por atributos (marca, color, acabado, núcleo, espesor, medida).
- Stock separado por almacén + total global.
- Entradas, salidas y **traslados entre almacenes**.
- Ajustes de inventario (solo admin, con motivo).
- Historial de movimientos (auditoría).
- Alertas de stock bajo.
- Login con roles (admin / almacén).
- Badge **"otro almacén"**: se ve el stock del otro almacén pero no se puede operar sobre él.

### Fuera del MVP
- Precios, ventas, facturación, contabilidad.
- Cortes / despiece / optimización de corte.
- Retazos o sobrantes.
- Multi-tienda.
- App móvil nativa.
- Códigos QR / etiquetas físicas.
- Reportes avanzados (solo export CSV básico si sobra tiempo).

---

## 4. Roles y permisos

| Acción | Admin | Almacén |
|---|---|---|
| Ver stock de su almacén | ✅ | ✅ |
| Ver stock del otro almacén | ✅ | 👁️ solo lectura (`otro almacén`) |
| Registrar entrada / salida | ✅ | ✅ (solo su almacén) |
| Traslado entre almacenes | ✅ | ❌ |
| Ajuste de inventario | ✅ | ❌ |
| Gestionar catálogo (marcas, colores, acabados, núcleos, tableros) | ✅ | ❌ |
| Gestionar usuarios y almacenes | ✅ | ❌ |

**Reglas de UI:**
- En "Registrar salida", se muestran ambos almacenes; el que no es del usuario aparece en gris con badge `otro almacén` y deshabilitado.
- El signup público está **deshabilitado**: el admin crea los usuarios.

---

## 5. Modelo de datos

### 5.1 Diagrama lógico

```
profiles ──┐
           │
almacenes ─┼──< stock >── tableros ──< marcas
           │                  │
           │                  ├──< colores
           │                  ├──< acabados
           │                  └──< nucleos
           │
           └──< movimientos >── profiles
```

### 5.2 SQL

```sql
-- ============ Enums ============
create type rol_usuario as enum ('admin', 'almacen');
create type tipo_movimiento as enum ('entrada', 'salida', 'ajuste', 'traslado_in', 'traslado_out');

-- ============ Almacenes ============
create table almacenes (
  id     bigint generated always as identity primary key,
  nombre text not null unique,
  activo boolean not null default true
);

-- ============ Catálogos ============
create table marcas (
  id     bigint generated always as identity primary key,
  nombre text not null unique
);

create table colores (
  id     bigint generated always as identity primary key,
  nombre text not null unique,
  hex    text
);

create table acabados (
  id     bigint generated always as identity primary key,
  nombre text not null unique   -- Gloss, Mate, Texturizado
);

create table nucleos (
  id     bigint generated always as identity primary key,
  nombre text not null unique   -- Estándar, Hidrofugo
);

-- ============ Usuarios ============
create table profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  nombre      text not null,
  rol         rol_usuario not null default 'almacen',
  almacen_id  bigint references almacenes(id),
  activo      boolean not null default true,
  created_at  timestamptz not null default now()
);

-- ============ Tableros (variantes vendibles) ============
create table tableros (
  id          bigint generated always as identity primary key,
  sku         text not null unique,
  marca_id    bigint not null references marcas(id),
  color_id    bigint not null references colores(id),
  acabado_id  bigint not null references acabados(id),
  nucleo_id   bigint not null references nucleos(id),
  espesor_mm  int  not null check (espesor_mm > 0),
  ancho_m     numeric(4,2) not null check (ancho_m > 0),
  alto_m      numeric(4,2) not null check (alto_m > 0),
  stock_minimo int not null default 0 check (stock_minimo >= 0),
  activo      boolean not null default true,
  unique (marca_id, color_id, acabado_id, nucleo_id, espesor_mm, ancho_m, alto_m)
);

-- ============ Stock por almacén ============
create table stock (
  tablero_id bigint not null references tableros(id) on delete cascade,
  almacen_id bigint not null references almacenes(id),
  cantidad   int not null default 0 check (cantidad >= 0),
  primary key (tablero_id, almacen_id)
);

-- ============ Movimientos (auditoría) ============
create table movimientos (
  id               bigint generated always as identity primary key,
  tablero_id       bigint not null references tableros(id),
  almacen_id       bigint not null references almacenes(id),
  tipo             tipo_movimiento not null,
  cantidad         int not null check (cantidad >= 0),
  stock_resultante int not null check (stock_resultante >= 0),
  usuario_id       uuid not null references profiles(id),
  referencia       text,
  motivo           text,
  created_at       timestamptz not null default now()
);

create index movimientos_tablero_idx on movimientos (tablero_id, created_at desc);
create index movimientos_almacen_idx on movimientos (almacen_id, created_at desc);
```

### 5.3 SKU autogenerado

Formato: `MARCA-COLOR-ACABADO-NUCLEO-ESPESOR-MEDIDA`

Ejemplo: `DUR-BLA-GLO-EST-18-215244`

- Único por tablero.
- Se genera al crear el tablero (puede recalcularse si cambia algún atributo, validando duplicados).

### 5.4 Semántica de `movimientos.cantidad`

| Tipo | `cantidad` significa | Efecto en stock |
|---|---|---|
| `entrada` | tableros que entran | `+cantidad` |
| `salida` | tableros que salen | `-cantidad` |
| `traslado_in` | tableros que llegan | `+cantidad` |
| `traslado_out` | tableros que salen | `-cantidad` |
| `ajuste` | **stock final absoluto** | se reemplaza por `cantidad` |

`stock_resultante` guarda el stock del almacén después del movimiento.

---

## 6. Funciones transaccionales (RPC)

Toda escritura de stock pasa por funciones de Postgres para evitar condiciones de carrera y stock negativo.

```sql
-- Registra un movimiento y actualiza el stock en una sola transacción.
create or replace function registrar_movimiento(
  p_tablero_id bigint,
  p_almacen_id bigint,
  p_tipo       tipo_movimiento,
  p_cantidad   int,
  p_referencia text default null,
  p_motivo     text default null
) returns int
language plpgsql
security definer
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

  -- Asegura la fila y la bloquea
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
    raise exception 'Stock insuficiente: disponible %, solicitado %', v_actual, p_cantidad;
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
```

```sql
-- Traslado entre almacenes (2 movimientos en una transacción).
create or replace function registrar_traslado(
  p_tablero_id bigint,
  p_origen_id  bigint,
  p_destino_id bigint,
  p_cantidad   int,
  p_referencia text default null
) returns void
language plpgsql
security definer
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
```

> Nota: al ser `security definer`, la función debe validar rol/almacén internamente (por ejemplo, que un almacenero no haga traslados ni opere otro almacén). Esa validación se añade cuando se cierren las policies.

---

## 7. RLS (Row Level Security)

```sql
alter table profiles    enable row level security;
alter table almacenes   enable row level security;
alter table marcas      enable row level security;
alter table colores     enable row level security;
alter table acabados    enable row level security;
alter table nucleos     enable row level security;
alter table tableros    enable row level security;
alter table stock       enable row level security;
alter table movimientos enable row level security;

-- Lectura para cualquier usuario autenticado
create policy "lectura autenticada" on tableros    for select to authenticated using (true);
create policy "lectura autenticada" on stock       for select to authenticated using (true);
create policy "lectura autenticada" on almacenes   for select to authenticated using (true);
create policy "lectura autenticada" on marcas      for select to authenticated using (true);
create policy "lectura autenticada" on colores     for select to authenticated using (true);
create policy "lectura autenticada" on acabados    for select to authenticated using (true);
create policy "lectura autenticada" on nucleos     for select to authenticated using (true);
create policy "lectura autenticada" on movimientos for select to authenticated using (true);

-- Cada usuario ve su propio perfil
create policy "mi perfil" on profiles
  for select to authenticated using (id = auth.uid());

-- Escrituras de catálogo: solo admin
-- (se implementan con un helper es_admin() y policies for insert/update/delete)

-- stock y movimientos: SIN policies de escritura para clientes.
-- Toda escritura ocurre vía RPC (registrar_movimiento / registrar_traslado).
```

**Idea clave:** la UI nunca hace `update stock` directamente; llama a las RPC. Así el historial queda completo y el stock siempre cuadra.

---

## 8. Pantallas / rutas

| # | Ruta | Pantalla | Rol |
|---|---|---|---|
| 1 | `/login` | Login | público |
| 2 | `/` | Dashboard (totales, bajo stock, últimos movimientos) | ambos |
| 3 | `/tableros` | Catálogo con filtros y buscador | ambos |
| 4 | `/tableros/[id]` | Detalle: stock por almacén + historial | ambos |
| 5 | `/movimientos/nuevo?tipo=entrada` | Registrar entrada | ambos |
| 6 | `/movimientos/nuevo?tipo=salida` | Registrar salida (otro almacén bloqueado) | ambos |
| 7 | `/traslados/nuevo` | Traslado entre almacenes | admin |
| 8 | `/movimientos/nuevo?tipo=ajuste` | Ajuste con motivo | admin |
| 9 | `/movimientos` | Historial filtrable | ambos |
| 10 | `/admin` | Marcas, colores, acabados, núcleos, usuarios, almacenes | admin |

### Filtros del catálogo
- Texto libre (SKU / color / marca).
- Marca, color, acabado, núcleo, espesor.
- Almacén.
- Solo stock bajo (toggle).

### Columnas del catálogo
`SKU · Marca · Color · Acabado · Núcleo · Espesor · Medida · Almacén 1 · Almacén 2 · Total · Estado`

El almacén que no corresponde al usuario se pinta con badge `otro almacén`.

---

## 9. Fases de implementación

| Fase | Entregable | Estimado |
|---|---|---|
| **0. Setup** | Repo Next.js (App Router + TS + Tailwind), proyecto Supabase, deploy inicial en Vercel | 0.5–1 día |
| **1. Base de datos** | Migraciones SQL, enums, constraints, RLS, seed (2 almacenes + catálogos) | 1 día |
| **2. Auth + roles** | Login, `profiles`, middleware de rutas, layout por rol, admin crea usuarios | 1 día |
| **3. Catálogo** | CRUD tableros + catálogos auxiliares, filtros, búsqueda, detalle con stock por almacén | 1.5–2 días |
| **4. Movimientos** | Entrada, salida, ajuste, historial filtrable, RPC transaccional | 2–3 días |
| **5. Traslados** | Formulario + RPC `registrar_traslado` | 1 día |
| **6. Dashboard + alertas** | Totales, stock bajo, últimos movimientos, badge "otro almacén", export CSV | 1 día |
| **7. QA + datos reales** | Pruebas de flujos, carga del catálogo real de Decoplus, deploy final | 1 día |

**Total estimado: 8–12 días de trabajo real** (~1.5 semanas full-time).

---

## 10. Seed inicial sugerido

| Entidad | Valores |
|---|---|
| Almacenes | Almacén 1, Almacén 2 |
| Marcas | Duratex, Arauco, Masisa, Pelíkano |
| Colores | Blanco, Roble, Wengue, Gris, Negro |
| Acabados | Gloss, Mate, Texturizado |
| Núcleos | Estándar, Hidrofugo |
| Espesores | 15, 18, 25 mm |
| Medida base | 2.15 × 2.44 m |

> Los catálogos son editables desde `/admin`; el seed es solo el punto de partida.

---

## 11. Setup del proyecto (referencia)

```bash
# 1. Crear app Next.js
npx create-next-app@latest decoplus --typescript --tailwind --app --eslint

# 2. Instalar cliente de Supabase
npm install @supabase/supabase-js @supabase/ssr

# 3. Variables de entorno (.env.local)
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...   # solo servidor (crear usuarios)

# 4. Correr en desarrollo
npm run dev
```

### Estructura sugerida

```
decoplus/
├─ app/
│  ├─ (auth)/login/page.tsx
│  ├─ (app)/
│  │  ├─ page.tsx                 # dashboard
│  │  ├─ tableros/
│  │  ├─ movimientos/
│  │  ├─ traslados/
│  │  └─ admin/
│  └─ layout.tsx
├─ components/
│  ├─ ui/                         # botones, inputs, badges
│  ├─ tableros/
│  └─ movimientos/
├─ lib/
│  ├─ supabase/                   # client, server, middleware
│  └─ validaciones/
├─ supabase/
│  └─ migrations/                 # SQL versionado
└─ types/
```

---

## 12. Reglas de negocio (checklist)

- [ ] Una salida nunca deja stock negativo (bloqueo en RPC + constraint).
- [ ] Todo cambio de stock genera un movimiento con usuario y fecha.
- [ ] El almacenero opera solo su almacén; ve ambos.
- [ ] Traslado = descuenta origen + suma destino en una sola transacción.
- [ ] Ajuste solo admin, con motivo obligatorio.
- [ ] SKU único y autogenerado.
- [ ] Signup público deshabilitado; usuarios creados por admin.
- [ ] Catálogos (marcas/colores/etc.) solo editables por admin.
- [ ] Stock bajo = `cantidad <= stock_minimo` por almacén.

---

## 13. Criterios de aceptación del MVP

1. El admin crea un tablero y aparece con stock 0 en ambos almacenes.
2. El almacenero registra una entrada y el stock de su almacén sube; el movimiento queda en el historial.
3. El almacenero intenta una salida mayor al stock y el sistema la bloquea.
4. El almacenero ve el stock del otro almacén con badge `otro almacén`, pero no puede operar sobre él.
5. El admin hace un traslado y el stock se mueve de un almacén a otro sin perderse.
6. Un ajuste deja el stock en el valor indicado y registra el motivo.
7. El dashboard muestra totales, tableros bajo mínimo y últimos movimientos.
8. Un usuario sin sesión no accede a ninguna ruta interna.

---

## 14. Decisiones cerradas

| Tema | Decisión |
|---|---|
| Unidad | Tableros completos (enteros), sin m² ni retazos |
| Cortes | Fuera de alcance |
| Precios | No se manejan |
| Almacenes | 2, pero el modelo soporta N |
| Núcleo vs acabado | Campos separados (Estándar/Hidrofugo · Gloss/Mate/Texturizado) |
| Visibilidad entre almacenes | Se ve, pero marcado como `otro almacén` |
| Stack | Next.js + Supabase (Postgres + Auth) |
| Roles | `admin` y `almacen` |
