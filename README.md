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

- `/almacenes` — almacenes (nombre y estado activo).
- `/marcas` — marcas de tableros.
- `/colores` — colores con hex opcional.
- `/acabados` — tipos de acabado.
- `/nucleos` — tipos de núcleo.
- `/tableros` — variantes de tablero con SKU autogenerado.

Antes de usarlas, ejecuta las migraciones en **Supabase → SQL Editor → Run** en este orden:

1. `supabase/migrations/0001_acabados_crud.sql`
2. `supabase/migrations/0002_almacen_crud.sql`
3. `supabase/migrations/0003_catalogos_crud.sql`
4. `supabase/migrations/0004_tableros_crud.sql`

Los scripts agregan grants y policies de RLS. Las escrituras quedan abiertas a cualquier usuario autenticado; cuando implementes roles, cámbialas por una policy con `es_admin()`.

Código compartido:

- `app/lib/crud/` — errores de base de datos, validaciones, auth, factory de acciones y generación de SKU.
- `app/ui/catalog-form.tsx` — formulario reutilizable de crear/editar.
- `app/ui/delete-button.tsx` — botón de eliminar con confirmación.
- `app/ui/page-shell.tsx` — layout común de las páginas del catálogo.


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
