import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { requireUser } from "@/app/lib/crud/auth";
import { CatalogForm } from "@/app/ui/catalog-form";
import { DbError } from "@/app/ui/db-error";
import { DeleteButton } from "@/app/ui/delete-button";
import { editLinkClass, primaryLinkClass } from "@/app/ui/form-styles";
import { PageShell, PageSkeleton } from "@/app/ui/page-shell";
import { createTablero, deleteTablero } from "./actions";
import { getTablerosOptions } from "./data";
import { buildTableroFields } from "./fields";
import type {
  AlmacenResumen,
  StockRow,
  Tablero,
} from "./types";

export const metadata: Metadata = {
  title: "Tableros",
  description: "Catálogo de tableros de melamina de Decoplus.",
};

export default function TablerosPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <TablerosContent />
    </Suspense>
  );
}

async function TablerosContent() {
  await connection();
  const { supabase, user } = await requireUser();

  const [tablerosRes, almacenesRes, stockRes, optionsResult] =
    await Promise.all([
      supabase
        .from("tableros")
        .select(
          "id, sku, espesor_mm, ancho_m, alto_m, stock_minimo, activo, marca:marcas(nombre), color:colores(nombre), acabado:acabados(nombre), nucleo:nucleos(nombre)",
        )
        .order("sku", { ascending: true }),
      supabase
        .from("almacenes")
        .select("id, nombre, activo")
        .order("nombre", { ascending: true }),
      supabase.from("stock").select("tablero_id, almacen_id, cantidad"),
      getTablerosOptions(supabase),
    ]);

  if (tablerosRes.error) {
    return (
      <PageShell email={user.email} title="Tableros">
        <DbError
          entity="los tableros"
          migrationFile="0004_tableros_crud.sql"
          message={tablerosRes.error.message}
        />
      </PageShell>
    );
  }

  if ("error" in optionsResult) {
    return (
      <PageShell email={user.email} title="Tableros">
        <DbError
          entity="los catálogos de tableros"
          migrationFile="0003_catalogos_crud.sql"
          message={optionsResult.error}
        />
      </PageShell>
    );
  }

  const tableros = (tablerosRes.data ?? []) as unknown as Tablero[];
  const almacenes = (almacenesRes.data ?? []) as AlmacenResumen[];
  const stock = (stockRes.data ?? []) as StockRow[];
  const stockError = almacenesRes.error ?? stockRes.error;

  return (
    <PageShell
      email={user.email}
      title="Tableros"
      description="Administra las variantes de tablero, su SKU y su stock actual."
      actions={
        <Link href="/movimientos/nuevo" className={primaryLinkClass}>
          Registrar movimiento
        </Link>
      }
    >
      {stockError ? (
        <div className="mb-6 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          No se pudo cargar el stock: {stockError.message}
        </div>
      ) : null}

      <div className="grid items-start gap-6 xl:grid-cols-[380px_1fr]">
        <CatalogForm
          mode="create"
          entityLabelSingular="tablero"
          entityLabelPlural="tableros"
          fields={buildTableroFields(optionsResult.options)}
          values={{ activo: true, stock_minimo: 0 }}
          createAction={createTablero}
          cancelHref="/tableros"
        />
        <TablerosTable
          tableros={tableros}
          almacenes={almacenes}
          stock={stock}
        />
      </div>
    </PageShell>
  );
}

function formatMeasure(value: number): string {
  return Number(value).toString();
}

function TablerosTable({
  tableros,
  almacenes,
  stock,
}: {
  tableros: Tablero[];
  almacenes: AlmacenResumen[];
  stock: StockRow[];
}) {
  const stockByTablero = new Map<number, Map<number, number>>();

  for (const row of stock) {
    const byAlmacen = stockByTablero.get(row.tablero_id) ?? new Map<number, number>();
    byAlmacen.set(row.almacen_id, Number(row.cantidad));
    stockByTablero.set(row.tablero_id, byAlmacen);
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
        <h2 className="text-sm font-semibold text-slate-900">Listado</h2>
        <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
          {tableros.length} {tableros.length === 1 ? "registro" : "registros"}
        </span>
      </div>

      {tableros.length === 0 ? (
        <div className="px-5 py-12 text-center">
          <p className="text-sm font-medium text-slate-700">
            Todavía no hay tableros
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Crea el primero con el formulario de la izquierda.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-5 py-3 font-medium">SKU</th>
                <th className="px-5 py-3 font-medium">Marca</th>
                <th className="px-5 py-3 font-medium">Color</th>
                <th className="px-5 py-3 font-medium">Acabado</th>
                <th className="px-5 py-3 font-medium">Núcleo</th>
                <th className="px-5 py-3 font-medium">Espesor</th>
                <th className="px-5 py-3 font-medium">Medida</th>
                <th className="px-5 py-3 font-medium">Mín.</th>
                {almacenes.map((almacen) => (
                  <th
                    key={almacen.id}
                    className="whitespace-nowrap px-5 py-3 font-medium"
                  >
                    {almacen.nombre}
                  </th>
                ))}
                <th className="px-5 py-3 font-medium">Total</th>
                <th className="px-5 py-3 font-medium">Stock</th>
                <th className="px-5 py-3 font-medium">Activo</th>
                <th className="px-5 py-3 text-right font-medium">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {tableros.map((tablero) => {
                const byAlmacen = stockByTablero.get(tablero.id);
                const total = Array.from(byAlmacen?.values() ?? []).reduce(
                  (sum, cantidad) => sum + cantidad,
                  0,
                );
                const low = almacenes.some(
                  (almacen) =>
                    almacen.activo &&
                    tablero.stock_minimo > 0 &&
                    (byAlmacen?.get(almacen.id) ?? 0) <= tablero.stock_minimo,
                );
                const stockStatus =
                  total === 0 ? "Sin stock" : low ? "Bajo" : "OK";
                const stockStatusClass =
                  stockStatus === "Sin stock"
                    ? "bg-slate-100 text-slate-500"
                    : stockStatus === "Bajo"
                      ? "bg-red-50 text-red-700"
                      : "bg-emerald-50 text-emerald-700";

                return (
                  <tr key={tablero.id} className="hover:bg-emerald-50/30">
                    <td className="whitespace-nowrap px-5 py-3 font-mono text-xs font-medium text-slate-900">
                      {tablero.sku}
                    </td>
                    <td className="px-5 py-3 text-slate-600">
                      {tablero.marca?.nombre ?? "—"}
                    </td>
                    <td className="px-5 py-3 text-slate-600">
                      {tablero.color?.nombre ?? "—"}
                    </td>
                    <td className="px-5 py-3 text-slate-600">
                      {tablero.acabado?.nombre ?? "—"}
                    </td>
                    <td className="px-5 py-3 text-slate-600">
                      {tablero.nucleo?.nombre ?? "—"}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3 text-slate-600">
                      {tablero.espesor_mm} mm
                    </td>
                    <td className="whitespace-nowrap px-5 py-3 text-slate-600">
                      {formatMeasure(tablero.ancho_m)} ×{" "}
                      {formatMeasure(tablero.alto_m)} m
                    </td>
                    <td className="px-5 py-3 text-slate-600">
                      {tablero.stock_minimo}
                    </td>
                    {almacenes.map((almacen) => {
                      const cantidad = byAlmacen?.get(almacen.id) ?? 0;
                      const lowCell =
                        almacen.activo &&
                        tablero.stock_minimo > 0 &&
                        cantidad <= tablero.stock_minimo;

                      return (
                        <td
                          key={almacen.id}
                          className={`whitespace-nowrap px-5 py-3 ${
                            lowCell
                              ? "font-semibold text-red-600"
                              : "text-slate-600"
                          }`}
                        >
                          {cantidad}
                        </td>
                      );
                    })}
                    <td className="px-5 py-3 font-medium text-slate-900">
                      {total}
                    </td>
                    <td className="px-5 py-3">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-medium ${stockStatusClass}`}
                      >
                        {stockStatus}
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                          tablero.activo
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        {tablero.activo ? "Sí" : "No"}
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          href={`/movimientos/nuevo?tablero=${tablero.id}`}
                          className={editLinkClass}
                        >
                          Movimiento
                        </Link>
                        <Link
                          href={`/tableros/${tablero.id}`}
                          className={editLinkClass}
                        >
                          Editar
                        </Link>
                        <DeleteButton
                          action={deleteTablero}
                          id={tablero.id}
                          name={tablero.sku}
                        />
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
