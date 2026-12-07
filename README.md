This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Decoplus

Sistema de inventario de tableros de melamina.

### Login y Supabase

1. Copia `.env.example` a `.env.local` y completa las credenciales.
2. Verifica la conexión y las tablas:

   ```bash
   npm run db:status
   ```

3. En Supabase → **Authentication → URL Configuration** agrega:
   - `http://localhost:3000/auth/callback`
   - `https://tu-dominio/auth/callback`

4. Crea los usuarios desde Supabase → **Authentication → Users**. El registro público está deshabilitado.

Rutas disponibles: `/login` y `/dashboard` (protegida).

### CRUD del catálogo

Rutas disponibles:

- `/dashboard` — resumen de stock, alertas y últimos movimientos.
- `/movimientos` — historial de entradas, salidas y ajustes.
- `/movimientos/nuevo` — registrar un movimiento de inventario.
- `/almacenes` — almacenes (nombre, estado activo y foto).
- `/marcas` — marcas de tableros.
- `/colores` — colores con hex opcional y foto.
- `/acabados` — tipos de acabado.
- `/nucleos` — tipos de núcleo.
- `/tableros` — variantes de tablero con SKU autogenerado y stock por almacén.

Antes de usarlas, ejecuta las migraciones en **Supabase → SQL Editor → Run** en este orden:

1. `supabase/migrations/0001_acabados_crud.sql`
2. `supabase/migrations/0002_almacen_crud.sql`
3. `supabase/migrations/0003_catalogos_crud.sql`
4. `supabase/migrations/0004_tableros_crud.sql`
5. `supabase/migrations/0005_fotos_catalogos.sql`
6. `supabase/migrations/0006_stock_movimientos.sql`
7. `supabase/migrations/0007_profiles_automaticos.sql`

La migración `0005` crea el bucket público `catalogos` y las columnas `foto_path` de almacenes y colores. Las fotos aceptan JPG, PNG o WebP de hasta 5 MB; el bucket es público para mostrarlas con `next/image`, pero solo los usuarios autenticados pueden subirlas o borrarlas.

La migración `0006` crea `stock`, `movimientos` y los RPC `registrar_movimiento` y `registrar_traslado`. El stock nunca se edita directamente: se cambia registrando un movimiento. `tableros.stock_minimo` es solo el umbral de alerta y `stock.cantidad` es la cantidad real por almacén.

La migración `0007` crea el perfil de los usuarios existentes y agrega un trigger para que cada usuario nuevo de Supabase Auth tenga su fila en `profiles`. Sin perfil, los movimientos fallan por la llave foránea `movimientos_usuario_id_fkey`.

Los scripts agregan grants y policies de RLS. Las escrituras quedan abiertas a cualquier usuario autenticado; cuando implementes roles, cámbialas por una policy con `es_admin()`.

Código compartido:

- `app/lib/crud/` — errores de base de datos, validaciones, auth, factory de acciones, generación de SKU y manejo de fotos.
- `app/ui/catalog-form.tsx` — formulario reutilizable de crear/editar.
- `app/ui/color-picker.tsx` — selector de color hex opcional.
- `app/ui/photo-input.tsx` — selector de foto con vista previa.
- `app/ui/photo-thumb.tsx` — miniatura para los listados.
- `app/ui/delete-button.tsx` — botón de eliminar con confirmación.
- `app/ui/app-sidebar.tsx` — navegación vertical de escritorio y barra móvil.
- `app/ui/page-shell.tsx` — layout común de las páginas.


## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
