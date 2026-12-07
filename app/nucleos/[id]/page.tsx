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
import { updateNucleo } from "../actions";
import { nucleoFields } from "../fields";
import type { Nucleo } from "../types";

export const metadata: Metadata = {
  title: "Editar núcleo",
  description: "Editar un núcleo del catálogo de Decoplus.",
};

export default function EditNucleoPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <EditNucleoContent params={params} />
    </Suspense>
  );
}

async function EditNucleoContent({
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
    .from("nucleos")
    .select("id, nombre")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    return (
      <PageShell email={user.email} title="Editar núcleo">
        <DbError
          entity="el núcleo"
          migrationFile="0003_catalogos_crud.sql"
          message={error.message}
        />
      </PageShell>
    );
  }

  if (!data) {
    notFound();
  }

  const nucleo: Nucleo = data;

  return (
    <PageShell
      email={user.email}
      title="Editar núcleo"
      description={`Editando "${nucleo.nombre}".`}
    >
      <Link
        href="/nucleos"
        className="text-sm font-medium text-emerald-700 hover:text-emerald-800"
      >
        ← Volver a núcleos
      </Link>
      <div className="mt-4 max-w-xl">
        <CatalogForm
          mode="edit"
          entityLabelSingular="núcleo"
          entityLabelPlural="núcleos"
          fields={nucleoFields}
          values={nucleo}
          updateAction={updateNucleo}
          cancelHref="/nucleos"
        />
      </div>
    </PageShell>
  );
}
