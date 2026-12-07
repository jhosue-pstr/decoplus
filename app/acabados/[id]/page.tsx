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
import { updateAcabado } from "../actions";
import { acabadoFields } from "../fields";
import type { Acabado } from "../types";

export const metadata: Metadata = {
  title: "Editar acabado",
  description: "Editar un acabado del catálogo de Decoplus.",
};

export default function EditAcabadoPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <EditAcabadoContent params={params} />
    </Suspense>
  );
}

async function EditAcabadoContent({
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
    .from("acabados")
    .select("id, nombre")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    return (
      <PageShell email={user.email} title="Editar acabado">
        <DbError
          entity="el acabado"
          migrationFile="0001_acabados_crud.sql"
          message={error.message}
        />
      </PageShell>
    );
  }

  if (!data) {
    notFound();
  }

  const acabado: Acabado = data;

  return (
    <PageShell
      email={user.email}
      title="Editar acabado"
      description={`Editando "${acabado.nombre}".`}
    >
      <Link
        href="/acabados"
        className="text-sm font-medium text-emerald-700 hover:text-emerald-800"
      >
        ← Volver a acabados
      </Link>
      <div className="mt-4 max-w-xl">
        <CatalogForm
          mode="edit"
          entityLabelSingular="acabado"
          entityLabelPlural="acabados"
          fields={acabadoFields}
          values={acabado}
          updateAction={updateAcabado}
          cancelHref="/acabados"
        />
      </div>
    </PageShell>
  );
}
