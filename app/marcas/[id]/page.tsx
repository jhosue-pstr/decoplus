import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { connection } from "next/server";
import { requireUser } from "@/app/lib/crud/auth";
import { parseId } from "@/app/lib/crud/validation";
import { CatalogForm } from "@/app/ui/catalog-form";
import { DbError } from "@/app/ui/db-error";
import { PageShell, PageSkeleton } from "@/app/ui/page-shell";
import { updateMarca } from "../actions";
import { marcaFields } from "../fields";
import type { Marca } from "../types";

export const metadata: Metadata = {
  title: "Editar marca",
  description: "Editar una marca del catálogo de Decoplus.",
};

export default function EditMarcaPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <EditMarcaContent params={params} />
    </Suspense>
  );
}

async function EditMarcaContent({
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
    .from("marcas")
    .select("id, nombre")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    return (
      <PageShell email={user.email} title="Editar marca">
        <DbError
          entity="la marca"
          migrationFile="0003_catalogos_crud.sql"
          message={error.message}
        />
      </PageShell>
    );
  }

  if (!data) {
    notFound();
  }

  const marca: Marca = data;

  return (
    <PageShell
      email={user.email}
      title="Editar marca"
      description={`Editando "${marca.nombre}".`}
    >
      <Link
        href="/marcas"
        className="text-sm font-medium text-emerald-700 hover:text-emerald-800"
      >
        ← Volver a marcas
      </Link>
      <div className="mt-4 max-w-xl">
        <CatalogForm
          mode="edit"
          entityLabelSingular="marca"
          entityLabelPlural="marcas"
          fields={marcaFields}
          values={marca}
          updateAction={updateMarca}
          cancelHref="/marcas"
        />
      </div>
    </PageShell>
  );
}
