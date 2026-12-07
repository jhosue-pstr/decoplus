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
import { PhotoThumb } from "@/app/ui/photo-thumb";
import { createAlmacen, deleteAlmacen } from "./actions";
import { almacenFields } from "./fields";
import type { Almacen } from "./types";

export const metadata: Metadata = {
  title: "Almacenes",
  description: "Administra los almacenes de Decoplus.",
};

export default function AlmacenesPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <AlmacenesContent />
    </Suspense>
  );
}

async function AlmacenesContent() {
  await connection();
  const { supabase, user } = await requireUser();

  const { data, error } = await supabase
    .from("almacenes")
    .select("id, nombre, activo, foto_path")
    .order("nombre", { ascending: true });

  const almacenes: Almacen[] = data ?? [];

  return (
    <PageShell
      email={user.email}
      title="Almacenes"
      description="Administra las ubicaciones donde se guarda el stock."
    >
      {error ? (
        <DbError
          entity="los almacenes"
          migrationFile="0002_almacen_crud.sql"
          message={error.message}
        />
      ) : (
        <div className="grid items-start gap-6 lg:grid-cols-[360px_1fr]">
          <CatalogForm
            mode="create"
            entityLabelSingular="almacén"
            entityLabelPlural="almacenes"
            fields={almacenFields}
            values={{ activo: true }}
            createAction={createAlmacen}
            cancelHref="/almacenes"
            photo={{}}
          />
          <AlmacenesTable almacenes={almacenes} />
        </div>
      )}
    </PageShell>
  );
}

function AlmacenesTable({ almacenes }: { almacenes: Almacen[] }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
        <h2 className="text-sm font-semibold text-slate-900">Listado</h2>
        <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
          {almacenes.length} {almacenes.length === 1 ? "registro" : "registros"}
        </span>
      </div>

      {almacenes.length === 0 ? (
        <div className="px-5 py-12 text-center">
          <p className="text-sm font-medium text-slate-700">
            Todavía no hay almacenes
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
                <th className="px-5 py-3 font-medium">Foto</th>
                <th className="px-5 py-3 font-medium">Nombre</th>
                <th className="px-5 py-3 font-medium">Estado</th>
                <th className="px-5 py-3 text-right font-medium">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {almacenes.map((almacen) => (
                <tr key={almacen.id} className="hover:bg-emerald-50/30">
                  <td className="px-5 py-3 text-slate-500">#{almacen.id}</td>
                  <td className="px-5 py-3">
                    <PhotoThumb path={almacen.foto_path} alt={almacen.nombre} />
                  </td>
                  <td className="px-5 py-3 font-medium text-slate-900">
                    {almacen.nombre}
                  </td>
                  <td className="px-5 py-3">
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                        almacen.activo
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {almacen.activo ? "Activo" : "Inactivo"}
                    </span>
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex items-center justify-end gap-2">
                      <Link
                        href={`/almacenes/${almacen.id}`}
                        className={editLinkClass}
                      >
                        Editar
                      </Link>
                      <DeleteButton
                        action={deleteAlmacen}
                        id={almacen.id}
                        name={almacen.nombre}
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
