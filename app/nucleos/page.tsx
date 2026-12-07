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
import { createNucleo, deleteNucleo } from "./actions";
import { nucleoFields } from "./fields";
import type { Nucleo } from "./types";

export const metadata: Metadata = {
  title: "Núcleos",
  description: "Catálogo de núcleos de tableros de Decoplus.",
};

export default function NucleosPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <NucleosContent />
    </Suspense>
  );
}

async function NucleosContent() {
  await connection();
  const { supabase, user } = await requireUser();

  const { data, error } = await supabase
    .from("nucleos")
    .select("id, nombre")
    .order("nombre", { ascending: true });

  const nucleos: Nucleo[] = data ?? [];

  return (
    <PageShell
      email={user.email}
      title="Núcleos"
      description="Administra los tipos de núcleo de los tableros."
    >
      {error ? (
        <DbError
          entity="los núcleos"
          migrationFile="0003_catalogos_crud.sql"
          message={error.message}
        />
      ) : (
        <div className="grid items-start gap-6 lg:grid-cols-[360px_1fr]">
          <CatalogForm
            mode="create"
            entityLabelSingular="núcleo"
            entityLabelPlural="núcleos"
            fields={nucleoFields}
            createAction={createNucleo}
            cancelHref="/nucleos"
          />
          <NucleosTable nucleos={nucleos} />
        </div>
      )}
    </PageShell>
  );
}

function NucleosTable({ nucleos }: { nucleos: Nucleo[] }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
        <h2 className="text-sm font-semibold text-slate-900">Listado</h2>
        <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
          {nucleos.length} {nucleos.length === 1 ? "registro" : "registros"}
        </span>
      </div>

      {nucleos.length === 0 ? (
        <div className="px-5 py-12 text-center">
          <p className="text-sm font-medium text-slate-700">
            Todavía no hay núcleos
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
              {nucleos.map((nucleo) => (
                <tr key={nucleo.id} className="hover:bg-emerald-50/30">
                  <td className="px-5 py-3 text-slate-500">#{nucleo.id}</td>
                  <td className="px-5 py-3 font-medium text-slate-900">
                    {nucleo.nombre}
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex items-center justify-end gap-2">
                      <Link
                        href={`/nucleos/${nucleo.id}`}
                        className={editLinkClass}
                      >
                        Editar
                      </Link>
                      <DeleteButton
                        action={deleteNucleo}
                        id={nucleo.id}
                        name={nucleo.nombre}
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
