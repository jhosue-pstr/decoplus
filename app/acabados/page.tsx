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
import { createAcabado, deleteAcabado } from "./actions";
import { acabadoFields } from "./fields";
import type { Acabado } from "./types";

export const metadata: Metadata = {
  title: "Acabados",
  description: "Catálogo de acabados de tableros de Decoplus.",
};

export default function AcabadosPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <AcabadosContent />
    </Suspense>
  );
}

async function AcabadosContent() {
  await connection();
  const { supabase, user } = await requireUser();

  const { data, error } = await supabase
    .from("acabados")
    .select("id, nombre")
    .order("nombre", { ascending: true });

  const acabados: Acabado[] = data ?? [];

  return (
    <PageShell
      email={user.email}
      title="Acabados"
      description="Administra los tipos de acabado de los tableros."
    >
      {error ? (
        <DbError
          entity="los acabados"
          migrationFile="0001_acabados_crud.sql"
          message={error.message}
        />
      ) : (
        <div className="grid items-start gap-6 lg:grid-cols-[360px_1fr]">
          <CatalogForm
            mode="create"
            entityLabelSingular="acabado"
            entityLabelPlural="acabados"
            fields={acabadoFields}
            createAction={createAcabado}
            cancelHref="/acabados"
          />
          <AcabadosTable acabados={acabados} />
        </div>
      )}
    </PageShell>
  );
}

function AcabadosTable({ acabados }: { acabados: Acabado[] }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
        <h2 className="text-sm font-semibold text-slate-900">Listado</h2>
        <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
          {acabados.length} {acabados.length === 1 ? "registro" : "registros"}
        </span>
      </div>

      {acabados.length === 0 ? (
        <div className="px-5 py-12 text-center">
          <p className="text-sm font-medium text-slate-700">
            Todavía no hay acabados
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
                <th className="px-5 py-3 font-medium">ID</th>
                <th className="px-5 py-3 font-medium">Nombre</th>
                <th className="px-5 py-3 text-right font-medium">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {acabados.map((acabado) => (
                <tr key={acabado.id} className="hover:bg-emerald-50/30">
                  <td className="px-5 py-3 text-slate-500">#{acabado.id}</td>
                  <td className="px-5 py-3 font-medium text-slate-900">
                    {acabado.nombre}
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex items-center justify-end gap-2">
                      <Link
                        href={`/acabados/${acabado.id}`}
                        className={editLinkClass}
                      >
                        Editar
                      </Link>
                      <DeleteButton
                        action={deleteAcabado}
                        id={acabado.id}
                        name={acabado.nombre}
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
