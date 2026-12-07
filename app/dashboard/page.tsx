import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { requireUser } from "@/app/lib/crud/auth";
import { formatDateTime, movimientoBadgeClass, movimientoLabel } from "@/app/movimientos/format";
import type { MovimientoRow } from "@/app/movimientos/types";
import {
  editLinkClass,
  primaryLinkClass,
  secondaryButtonClass,
} from "@/app/ui/form-styles";
import { PageShell, PageSkeleton } from "@/app/ui/page-shell";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Panel de inventario de Decoplus.",
};

type TableroResumen = {
  id: number;
  sku: string;
  stock_minimo: number;
  activo: boolean;
};

type AlmacenResumen = {
  id: number;
  nombre: string;
  activo: boolean;
};

type StockResumen = {
  tablero_id: number;
  almacen_id: number;
  cantidad: number;
};

type LowStockRow = {
  tablero: TableroResumen;
  almacen: AlmacenResumen;
  cantidad: number;
};

export default function DashboardPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <DashboardContent />
    </Suspense>
  );
}

async function DashboardContent() {
  await connection();
  const { supabase, user } = await requireUser();

  const [tablerosRes, almacenesRes, stockRes, movimientosCountRes, recientesRes] =
    await Promise.all([
      supabase
        .from("tableros")
        .select("id, sku, stock_minimo, activo")
        .order("sku", { ascending: true }),
      supabase
        .from("almacenes")
        .select("id, nombre, activo")
        .order("nombre", { ascending: true }),
      supabase.from("stock").select("tablero_id, almacen_id, cantidad"),
      supabase
        .from("movimientos")
        .select("id", { count: "exact", head: true }),
      supabase
        .from("movimientos")
        .select(
          "id, tipo, cantidad, stock_resultante, referencia, motivo, created_at, tablero:tableros(sku), almacen:almacenes(nombre)",
        )
        .order("created_at", { ascending: false })
        .limit(6),
    ]);

  const firstError =
    tablerosRes.error ??
    almacenesRes.error ??
    stockRes.error ??
    movimientosCountRes.error ??
    recientesRes.error;

  const tableros = (tablerosRes.data ?? []) as TableroResumen[];
  const almacenes = (almacenesRes.data ?? []) as AlmacenResumen[];
  const stock = (stockRes.data ?? []) as StockResumen[];
  const recientes = (recientesRes.data ?? []) as unknown as MovimientoRow[];
  const movimientosCount = movimientosCountRes.count ?? 0;

  const stockMap = new Map<string, number>();

  for (const row of stock) {
    stockMap.set(`${row.tablero_id}:${row.almacen_id}`, Number(row.cantidad));
  }

  const totalUnidades = stock.reduce(
    (total, row) => total + Number(row.cantidad),
    0,
  );

  const activeAlmacenes = almacenes.filter((almacen) => almacen.activo);
  const activeTableros = tableros.filter((tablero) => tablero.activo);
  const lowStock: LowStockRow[] = [];

  for (const tablero of activeTableros) {
    if (tablero.stock_minimo <= 0) {
      continue;
    }

    for (const almacen of activeAlmacenes) {
      const cantidad = stockMap.get(`${tablero.id}:${almacen.id}`) ?? 0;

      if (cantidad <= tablero.stock_minimo) {
        lowStock.push({ tablero, almacen, cantidad });
      }
    }
  }

  lowStock.sort((a, b) => {
    const alertA = a.cantidad - a.tablero.stock_minimo;
    const alertB = b.cantidad - b.tablero.stock_minimo;
    return alertA - alertB || a.tablero.sku.localeCompare(b.tablero.sku);
  });

  const tablerosBajo = new Set(lowStock.map((row) => row.tablero.id)).size;

  const stockByAlmacen = almacenes.map((almacen) => {
    const cantidad = stock
      .filter((row) => row.almacen_id === almacen.id)
      .reduce((total, row) => total + Number(row.cantidad), 0);

    const lowCount = lowStock.filter(
      (row) => row.almacen.id === almacen.id,
    ).length;

    return { almacen, cantidad, lowCount };
  });

  const cards = [
    {
      label: "Tableros",
      value: tableros.length,
      hint: "Variantes en catálogo",
    },
    {
      label: "Unidades en stock",
      value: totalUnidades,
      hint: `${almacenes.length} almacenes registrados`,
    },
    {
      label: "Bajo mínimo",
      value: tablerosBajo,
      hint: "Tableros con algún almacén bajo",
    },
    {
      label: "Movimientos",
      value: movimientosCount,
      hint: "Registros de auditoría",
    },
  ];

  return (
    <PageShell
      email={user.email}
      eyebrow="Resumen"
      title="Dashboard"
      description="Estado actual del inventario de Decoplus."
      actions={
        <>
          <Link href="/movimientos/nuevo" className={primaryLinkClass}>
            Registrar movimiento
          </Link>
          <Link href="/movimientos" className={secondaryButtonClass}>
            Ver historial
          </Link>
        </>
      }
    >
      {firstError ? (
        <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          No se pudieron cargar todos los datos: {firstError.message}
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <div
            key={card.label}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <p className="text-sm font-medium text-slate-500">{card.label}</p>
            <p className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">
              {card.value}
            </p>
            <p className="mt-1 text-xs text-slate-400">{card.hint}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <h2 className="text-sm font-semibold text-slate-900">
              Stock por almacén
            </h2>
            <Link href="/almacenes" className={editLinkClass}>
              Ver almacenes
            </Link>
          </div>

          {stockByAlmacen.length === 0 ? (
            <EmptyState
              title="Todavía no hay almacenes"
              description="Crea un almacén para empezar a registrar stock."
            />
          ) : (
            <div className="divide-y divide-slate-100">
              {stockByAlmacen.map(({ almacen, cantidad, lowCount }) => (
                <div
                  key={almacen.id}
                  className="flex items-center justify-between gap-4 px-5 py-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-900">
                      {almacen.nombre}
                    </p>
                    <p className="text-xs text-slate-500">
                      {almacen.activo ? "Activo" : "Inactivo"}
                      {lowCount > 0
                        ? ` · ${lowCount} ${lowCount === 1 ? "alerta" : "alertas"}`
                        : ""}
                    </p>
                  </div>
                  <p className="shrink-0 text-sm font-semibold text-slate-900">
                    {cantidad}{" "}
                    <span className="text-xs font-normal text-slate-500">
                      {cantidad === 1 ? "unidad" : "unidades"}
                    </span>
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <h2 className="text-sm font-semibold text-slate-900">
              Bajo mínimo
            </h2>
            <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700">
              {lowStock.length} {lowStock.length === 1 ? "alerta" : "alertas"}
            </span>
          </div>

          {lowStock.length === 0 ? (
            <EmptyState
              title="Sin alertas de stock"
              description="Todos los tableros están por encima de su mínimo o no tienen mínimo configurado."
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-5 py-3 font-medium">SKU</th>
                    <th className="px-5 py-3 font-medium">Almacén</th>
                    <th className="px-5 py-3 text-right font-medium">Actual</th>
                    <th className="px-5 py-3 text-right font-medium">Mín.</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {lowStock.slice(0, 6).map((row) => (
                    <tr key={`${row.tablero.id}-${row.almacen.id}`}>
                      <td className="whitespace-nowrap px-5 py-3 font-mono text-xs font-medium text-slate-900">
                        {row.tablero.sku}
                      </td>
                      <td className="px-5 py-3 text-slate-600">
                        {row.almacen.nombre}
                      </td>
                      <td className="px-5 py-3 text-right font-medium text-red-600">
                        {row.cantidad}
                      </td>
                      <td className="px-5 py-3 text-right text-slate-600">
                        {row.tablero.stock_minimo}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>

      <section className="mt-6 rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <h2 className="text-sm font-semibold text-slate-900">
            Últimos movimientos
          </h2>
          <Link href="/movimientos" className={editLinkClass}>
            Ver todos
          </Link>
        </div>

        {recientes.length === 0 ? (
          <EmptyState
            title="Todavía no hay movimientos"
            description="Registra una entrada para empezar a llenar el historial."
          />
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
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recientes.map((movimiento) => (
                  <tr key={movimiento.id}>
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
                    <td className="max-w-48 truncate px-5 py-3 text-slate-500">
                      {movimiento.referencia ?? movimiento.motivo ?? "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </PageShell>
  );
}

function EmptyState({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="px-5 py-10 text-center">
      <p className="text-sm font-medium text-slate-700">{title}</p>
      <p className="mt-1 text-sm text-slate-500">{description}</p>
    </div>
  );
}
