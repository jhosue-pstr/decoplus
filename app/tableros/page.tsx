import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { requireUser } from "@/app/lib/crud/auth";
import { CatalogForm } from "@/app/ui/catalog-form";
import { DbError } from "@/app/ui/db-error";
import { DeleteButton } from "@/app/ui/delete-button";
import { editLinkClass } from "@/app/ui/form-styles";
import { PageShell, PageSkeleton } from "@/app/ui/page-shell";
import { createTablero, deleteTablero } from "./actions";
import { getTablerosOptions } from "./data";
import { buildTableroFields } from "./fields";
import type { Tablero } from "./types";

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

  const { data, error } = await supabase
    .from("tableros")
    .select(
      "id, sku, espesor_mm, ancho_m, alto_m, stock_minimo, activo, marca:marcas(nombre), color:colores(nombre), acabado:acabados(nombre), nucleo:nucleos(nombre)",
    )
    .order("sku", { ascending: true });

  const tableros = (data ?? []) as unknown as Tablero[];
  const optionsResult = await getTablerosOptions(supabase);

  if (error) {
    return (
      <PageShell email={user.email} title="Tableros">
        <DbError
          entity="los tableros"
          migrationFile="0004_tableros_crud.sql"
          message={error.message}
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

  return (
    <PageShell
      email={user.email}
      title="Tableros"
      description="Administra las variantes de tablero y su SKU autogenerado."
    >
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
        <TablerosTable tableros={tableros} />
      </div>
    </PageShell>
  );
}

function formatMeasure(value: number): string {
  return Number(value).toString();
}

function TablerosTable({ tableros }: { tableros: Tablero[] }) {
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
                <th className="px-5 py-3 font-medium">Estado</th>
                <th className="px-5 py-3 text-right font-medium">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {tableros.map((tablero) => (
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
                  <td className="px-5 py-3">
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                        tablero.activo
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {tablero.activo ? "Activo" : "Inactivo"}
                    </span>
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex items-center justify-end gap-2">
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
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
