import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { connection } from "next/server";
import { requireUser } from "@/app/lib/crud/auth";
import { publicPhotoUrl } from "@/app/lib/crud/photos";
import { parseId } from "@/app/lib/crud/validation";
import { CatalogForm } from "@/app/ui/catalog-form";
import { DbError } from "@/app/ui/db-error";
import { PageShell, PageSkeleton } from "@/app/ui/page-shell";
import { updateAlmacen } from "../actions";
import { almacenFields } from "../fields";
import type { Almacen } from "../types";

export const metadata: Metadata = {
  title: "Editar almacén",
  description: "Editar un almacén de Decoplus.",
};

export default function EditAlmacenPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <EditAlmacenContent params={params} />
    </Suspense>
  );
}

async function EditAlmacenContent({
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
    .from("almacenes")
    .select("id, nombre, activo, foto_path")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    return (
      <PageShell email={user.email} title="Editar almacén">
        <DbError
          entity="el almacén"
          migrationFile="0002_almacen_crud.sql"
          message={error.message}
        />
      </PageShell>
    );
  }

  if (!data) {
    notFound();
  }

  const almacen: Almacen = data;

  return (
    <PageShell
      email={user.email}
      title="Editar almacén"
      description={`Editando "${almacen.nombre}".`}
    >
      <Link
        href="/almacenes"
        className="text-sm font-medium text-emerald-700 hover:text-emerald-800"
      >
        ← Volver a almacenes
      </Link>
      <div className="mt-4 max-w-xl">
        <CatalogForm
          mode="edit"
          entityLabelSingular="almacén"
          entityLabelPlural="almacenes"
          fields={almacenFields}
          values={almacen}
          updateAction={updateAlmacen}
          cancelHref="/almacenes"
          photo={{ currentUrl: publicPhotoUrl(almacen.foto_path) }}
        />
      </div>
    </PageShell>
  );
}
