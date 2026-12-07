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
import { updateTablero } from "../actions";
import { getTablerosOptions } from "../data";
import { buildTableroFields } from "../fields";
import type { TableroRecord } from "../types";

export const metadata: Metadata = {
  title: "Editar tablero",
  description: "Editar un tablero del catálogo de Decoplus.",
};

export default function EditTableroPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <EditTableroContent params={params} />
    </Suspense>
  );
}

async function EditTableroContent({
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
    .from("tableros")
    .select(
      "id, sku, marca_id, color_id, acabado_id, nucleo_id, espesor_mm, ancho_m, alto_m, stock_minimo, activo",
    )
    .eq("id", id)
    .maybeSingle();

  if (error) {
    return (
      <PageShell email={user.email} title="Editar tablero">
        <DbError
          entity="el tablero"
          migrationFile="0004_tableros_crud.sql"
          message={error.message}
        />
      </PageShell>
    );
  }

  if (!data) {
    notFound();
  }

  const tablero: TableroRecord = data;
  const optionsResult = await getTablerosOptions(supabase);

  if ("error" in optionsResult) {
    return (
      <PageShell email={user.email} title="Editar tablero">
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
      title="Editar tablero"
      description={`Editando ${tablero.sku}.`}
    >
      <Link
        href="/tableros"
        className="text-sm font-medium text-emerald-700 hover:text-emerald-800"
      >
        ← Volver a tableros
      </Link>
      <div className="mt-4 max-w-2xl">
        <CatalogForm
          mode="edit"
          entityLabelSingular="tablero"
          entityLabelPlural="tableros"
          fields={buildTableroFields(optionsResult.options)}
          values={tablero}
          updateAction={updateTablero}
          cancelHref="/tableros"
        />
      </div>
    </PageShell>
  );
}
