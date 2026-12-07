import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { requireUser } from "@/app/lib/crud/auth";
import { DbError } from "@/app/ui/db-error";
import { PageShell, PageSkeleton } from "@/app/ui/page-shell";
import { getMovimientoOptions } from "../data";
import { MovimientoForm } from "../movimiento-form";
import type { MovimientoTipo } from "../types";

export const metadata: Metadata = {
  title: "Registrar movimiento",
  description: "Registra entradas, salidas y ajustes de inventario en Decoplus.",
};

const TIPOS: MovimientoTipo[] = ["entrada", "salida", "ajuste"];

function parseTipo(value: string | undefined): MovimientoTipo {
  return TIPOS.includes(value as MovimientoTipo)
    ? (value as MovimientoTipo)
    : "entrada";
}

export default function NuevoMovimientoPage({
  searchParams,
}: {
  searchParams: Promise<{ tipo?: string; tablero?: string }>;
}) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <NuevoMovimientoContent searchParams={searchParams} />
    </Suspense>
  );
}

async function NuevoMovimientoContent({
  searchParams,
}: {
  searchParams: Promise<{ tipo?: string; tablero?: string }>;
}) {
  await connection();
  const [{ supabase, user }, params] = await Promise.all([
    requireUser(),
    searchParams,
  ]);
  const result = await getMovimientoOptions(supabase);

  const defaultTipo = parseTipo(params.tipo);
  const defaultTablero = /^\d+$/.test(params.tablero ?? "")
    ? (params.tablero as string)
    : "";

  return (
    <PageShell
      email={user.email}
      eyebrow="Movimientos"
      title="Registrar movimiento"
      description="Entrada, salida o ajuste de inventario."
    >
      <Link
        href="/movimientos"
        className="text-sm font-medium text-emerald-700 hover:text-emerald-800"
      >
        ← Volver al historial
      </Link>

      <div className="mt-4 max-w-2xl">
        {"error" in result ? (
          <DbError
            entity="los tableros y almacenes"
            migrationFile="0004_tableros_crud.sql"
            message={result.error}
          />
        ) : (
          <MovimientoForm
            tableros={result.options.tableros}
            almacenes={result.options.almacenes}
            stock={result.options.stock}
            defaultTipo={defaultTipo}
            defaultTablero={defaultTablero}
          />
        )}
      </div>
    </PageShell>
  );
}
