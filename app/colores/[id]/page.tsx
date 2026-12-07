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
import { updateColor } from "../actions";
import { colorFields } from "../fields";
import type { Color } from "../types";

export const metadata: Metadata = {
  title: "Editar color",
  description: "Editar un color del catálogo de Decoplus.",
};

export default function EditColorPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <EditColorContent params={params} />
    </Suspense>
  );
}

async function EditColorContent({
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
    .from("colores")
    .select("id, nombre, hex, foto_path")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    return (
      <PageShell email={user.email} title="Editar color">
        <DbError
          entity="el color"
          migrationFile="0003_catalogos_crud.sql"
          message={error.message}
        />
      </PageShell>
    );
  }

  if (!data) {
    notFound();
  }

  const color: Color = data;

  return (
    <PageShell
      email={user.email}
      title="Editar color"
      description={`Editando "${color.nombre}".`}
    >
      <Link
        href="/colores"
        className="text-sm font-medium text-emerald-700 hover:text-emerald-800"
      >
        ← Volver a colores
      </Link>
      <div className="mt-4 max-w-xl">
        <CatalogForm
          mode="edit"
          entityLabelSingular="color"
          entityLabelPlural="colores"
          fields={colorFields}
          values={color}
          updateAction={updateColor}
          cancelHref="/colores"
          photo={{ currentUrl: publicPhotoUrl(color.foto_path) }}
        />
      </div>
    </PageShell>
  );
}
