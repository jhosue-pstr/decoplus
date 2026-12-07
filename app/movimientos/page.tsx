import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { requireUser } from "@/app/lib/crud/auth";
import { DbError } from "@/app/ui/db-error";
import { primaryLinkClass } from "@/app/ui/form-styles";
import { PageShell, PageSkeleton } from "@/app/ui/page-shell";
import { formatDateTime, movimientoBadgeClass, movimientoLabel } from "./format";
import type { MovimientoRow } from "./types";

export const metadata: Metadata = {
  title: "Movimientos",
  description: "Historial de entradas, salidas y ajustes de inventario.",
};

export default function MovimientosPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <MovimientosContent />
    </Suspense>
  );
}

async function MovimientosContent() {
  await connection();
  const { supabase, user } = await requireUser();

  const { data, error } = await supabase
    .from("movimientos")
    .select(
      "id, tipo, cantidad, stock_resultante, referencia, motivo, created_at, tablero:tableros(sku), almacen:almacenes(nombre)",
    )
    .order("created_at", { ascending: false })
    .limit(200);

  const movimientos = (data ?? []) as unknown as MovimientoRow[];

  return (
    <PageShell
      email={user.email}
      eyebrow="Auditoría"
      title="Movimientos"
      description="Historial de entradas, salidas y ajustes de inventario."
      actions={
        <Link href="/movimientos/nuevo" className={primaryLinkClass}>
          Registrar movimiento
        </Link>
      }
    >
      {error ? (
        <DbError
          entity="los movimientos"
          migrationFile="0006_stock_movimientos.sql"
          message={error.message}
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <h2 className="text-sm font-semibold text-slate-900">Historial</h2>
            <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
              {movimientos.length}{" "}
              {movimientos.length === 1 ? "registro" : "registros"}
            </span>
          </div>

          {movimientos.length === 0 ? (
            <div className="px-5 py-12 text-center">
              <p className="text-sm font-medium text-slate-700">
                Todavía no hay movimientos
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Registra una entrada para empezar a llenar el historial.
              </p>
              <Link
                href="/movimientos/nuevo"
                className={`${primaryLinkClass} mt-4`}
              >
                Registrar movimiento
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-5 py-3 font-medium">Fecha</th>
                    <th className="px-5 py-3 font-medium">Tipo</th>
                    <th className="px-5 py-3 font-medium">SKU</th>
                    <th className="px-5 py-3 font-medium">Almacén</th>
                    <th className="px-5 py-3 text-right font-medium">Cantidad</th>
                    <th className="px-5 py-3 text-right font-medium">Stock final</th>
                    <th className="px-5 py-3 font-medium">Referencia</th>
                    <th className="px-5 py-3 font-medium">Motivo</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {movimientos.map((movimiento) => (
                    <tr key={movimiento.id} className="hover:bg-emerald-50/30">
                      <td className="whitespace-nowrap px-5 py-3 text-slate-600">
                        {formatDateTime(movimiento.created_at)}
                      </td>
                      <td className="px-5 py-3">
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-medium ${movimientoBadgeClass(movimiento.tipo)}`}
                        >
                          {movimientoLabel(movimiento.tipo)}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-5 py-3 font-mono text-xs font-medium text-slate-900">
                        {movimiento.tablero?.sku ?? "—"}
                      </td>
                      <td className="px-5 py-3 text-slate-600">
                        {movimiento.almacen?.nombre ?? "—"}
                      </td>
                      <td className="px-5 py-3 text-right text-slate-600">
                        {movimiento.cantidad}
                      </td>
                      <td className="px-5 py-3 text-right font-medium text-slate-900">
                        {movimiento.stock_resultante}
                      </td>
                      <td className="max-w-40 truncate px-5 py-3 text-slate-500">
                        {movimiento.referencia ?? "—"}
                      </td>
                      <td className="max-w-48 truncate px-5 py-3 text-slate-500">
                        {movimiento.motivo ?? "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </PageShell>
  );
}
