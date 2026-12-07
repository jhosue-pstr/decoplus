import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { connection } from "next/server";
import { requireUser } from "@/app/lib/crud/auth";
import { parseId } from "@/app/lib/crud/validation";
import { CatalogForm } from "@/app/ui/catalog-form";
import { DbError } from "@/app/ui/db-error";
import { primaryLinkClass } from "@/app/ui/form-styles";
import { PageShell, PageSkeleton } from "@/app/ui/page-shell";
import { updateTablero } from "../actions";
import { getTablerosOptions } from "../data";
import { buildTableroFields } from "../fields";
import type { AlmacenResumen, TableroRecord } from "../types";

export const metadata: Metadata = {
  title: "Editar tablero",
  description: "Editar un tablero del catálogo de Decoplus.",
};

export default function EditTableroPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <EditTableroContent params={params} />
    </Suspense>
  );
}

async function EditTableroContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await connection();
  const { id: rawId } = await params;
  const id = parseId(rawId);

  if (id === null) {
    notFound();
  }

  const { supabase, user } = await requireUser();
  const { data, error } = await supabase
    .from("tableros")
    .select(
      "id, sku, marca_id, color_id, acabado_id, nucleo_id, espesor_mm, ancho_m, alto_m, stock_minimo, activo",
    )
    .eq("id", id)
    .maybeSingle();

  if (error) {
    return (
      <PageShell email={user.email} title="Editar tablero">
        <DbError
          entity="el tablero"
          migrationFile="0004_tableros_crud.sql"
          message={error.message}
        />
      </PageShell>
    );
  }

  if (!data) {
    notFound();
  }

  const tablero: TableroRecord = data;
  const optionsResult = await getTablerosOptions(supabase);
  const [stockRes, almacenesRes] = await Promise.all([
    supabase.from("stock").select("almacen_id, cantidad").eq("tablero_id", id),
    supabase
      .from("almacenes")
      .select("id, nombre, activo")
      .order("nombre", { ascending: true }),
  ]);

  if ("error" in optionsResult) {
    return (
      <PageShell email={user.email} title="Editar tablero">
        <DbError
          entity="los catálogos de tableros"
          migrationFile="0003_catalogos_crud.sql"
          message={optionsResult.error}
        />
      </PageShell>
    );
  }

  const almacenes = (almacenesRes.data ?? []) as AlmacenResumen[];
  const stockByAlmacen = new Map<number, number>();

  for (const row of stockRes.data ?? []) {
    stockByAlmacen.set(row.almacen_id, Number(row.cantidad));
  }

  const totalStock = Array.from(stockByAlmacen.values()).reduce(
    (total, cantidad) => total + cantidad,
    0,
  );

  return (
    <PageShell
      email={user.email}
      title="Editar tablero"
      description={`Editando ${tablero.sku}.`}
    >
      <Link
        href="/tableros"
        className="text-sm font-medium text-emerald-700 hover:text-emerald-800"
      >
        ← Volver a tableros
      </Link>
      <div className="mt-4 grid max-w-4xl items-start gap-6 xl:grid-cols-[minmax(0,1fr)_300px]">
        <CatalogForm
          mode="edit"
          entityLabelSingular="tablero"
          entityLabelPlural="tableros"
          fields={buildTableroFields(optionsResult.options)}
          values={tablero}
          updateAction={updateTablero}
          cancelHref="/tableros"
        />

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-sm font-semibold text-slate-900">Stock actual</h2>
          <p className="mt-1 text-xs text-slate-500">
            Solo lectura. Se actualiza al registrar movimientos.
          </p>

          {stockRes.error ? (
            <p className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
              No se pudo cargar el stock: {stockRes.error.message}
            </p>
          ) : almacenes.length === 0 ? (
            <p className="mt-3 text-sm text-slate-500">No hay almacenes.</p>
          ) : (
            <div className="mt-3 divide-y divide-slate-100">
              {almacenes.map((almacen) => {
                const cantidad = stockByAlmacen.get(almacen.id) ?? 0;
                const low =
                  almacen.activo &&
                  tablero.stock_minimo > 0 &&
                  cantidad <= tablero.stock_minimo;

                return (
                  <div
                    key={almacen.id}
                    className="flex items-center justify-between gap-3 py-2 first:pt-0 last:pb-0"
                  >
                    <span className="min-w-0 truncate text-sm text-slate-600">
                      {almacen.nombre}
                    </span>
                    <span
                      className={`shrink-0 text-sm font-semibold ${
                        low ? "text-red-600" : "text-slate-900"
                      }`}
                    >
                      {cantidad}
                    </span>
                  </div>
                );
              })}
            </div>
          )}

          <div className="mt-3 flex items-center justify-between gap-3 border-t border-slate-100 pt-3">
            <span className="text-sm font-medium text-slate-900">Total</span>
            <span className="text-sm font-semibold text-slate-900">
              {totalStock}
            </span>
          </div>

          <Link
            href={`/movimientos/nuevo?tablero=${tablero.id}`}
            className={`${primaryLinkClass} mt-4 w-full`}
          >
            Registrar movimiento
          </Link>
        </section>
      </div>
    </PageShell>
  );
}
