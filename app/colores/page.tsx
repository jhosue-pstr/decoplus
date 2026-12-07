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
import { createColor, deleteColor } from "./actions";
import { colorFields } from "./fields";
import type { Color } from "./types";

export const metadata: Metadata = {
  title: "Colores",
  description: "Catálogo de colores de tableros de Decoplus.",
};

export default function ColoresPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <ColoresContent />
    </Suspense>
  );
}

async function ColoresContent() {
  await connection();
  const { supabase, user } = await requireUser();

  const { data, error } = await supabase
    .from("colores")
    .select("id, nombre, hex, foto_path")
    .order("nombre", { ascending: true });

  const colores: Color[] = data ?? [];

  return (
    <PageShell
      email={user.email}
      title="Colores"
      description="Administra los colores de tableros disponibles."
    >
      {error ? (
        <DbError
          entity="los colores"
          migrationFile="0003_catalogos_crud.sql"
          message={error.message}
        />
      ) : (
        <div className="grid items-start gap-6 lg:grid-cols-[360px_1fr]">
          <CatalogForm
            mode="create"
            entityLabelSingular="color"
            entityLabelPlural="colores"
            fields={colorFields}
            createAction={createColor}
            cancelHref="/colores"
            photo={{}}
          />
          <ColoresTable colores={colores} />
        </div>
      )}
    </PageShell>
  );
}

function ColoresTable({ colores }: { colores: Color[] }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
        <h2 className="text-sm font-semibold text-slate-900">Listado</h2>
        <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
          {colores.length} {colores.length === 1 ? "registro" : "registros"}
        </span>
      </div>

      {colores.length === 0 ? (
        <div className="px-5 py-12 text-center">
          <p className="text-sm font-medium text-slate-700">
            Todavía no hay colores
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
                <th className="px-5 py-3 font-medium">Hex</th>
                <th className="px-5 py-3 text-right font-medium">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {colores.map((color) => (
                <tr key={color.id} className="hover:bg-emerald-50/30">
                  <td className="px-5 py-3 text-slate-500">#{color.id}</td>
                  <td className="px-5 py-3">
                    <PhotoThumb path={color.foto_path} alt={color.nombre} />
                  </td>
                  <td className="px-5 py-3 font-medium text-slate-900">
                    {color.nombre}
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2">
                      <span
                        className="h-4 w-4 rounded-full border border-slate-200"
                        style={
                          color.hex ? { backgroundColor: color.hex } : undefined
                        }
                      />
                      <span className="text-slate-500">
                        {color.hex ?? "Sin color"}
                      </span>
                    </div>
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex items-center justify-end gap-2">
                      <Link
                        href={`/colores/${color.id}`}
                        className={editLinkClass}
                      >
                        Editar
                      </Link>
                      <DeleteButton
                        action={deleteColor}
                        id={color.id}
                        name={color.nombre}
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
