"use client";

import Link from "next/link";
import { useActionState, useEffect, useMemo, useRef, useState } from "react";
import type { MovimientoState, MovimientoTipo } from "./types";
import { registrarMovimiento } from "./actions";
import type {
  MovimientoAlmacenOption,
  MovimientoStockRow,
  MovimientoTableroOption,
} from "./data";
import {
  helpClass,
  inputClass,
  labelClass,
  primaryButtonClass,
  secondaryButtonClass,
} from "@/app/ui/form-styles";

const TIPOS: { value: MovimientoTipo; label: string }[] = [
  { value: "entrada", label: "Entrada" },
  { value: "salida", label: "Salida" },
  { value: "ajuste", label: "Ajuste de inventario" },
];

export function MovimientoForm({
  tableros,
  almacenes,
  stock,
  defaultTipo = "entrada",
  defaultTablero = "",
}: {
  tableros: MovimientoTableroOption[];
  almacenes: MovimientoAlmacenOption[];
  stock: MovimientoStockRow[];
  defaultTipo?: MovimientoTipo;
  defaultTablero?: string;
}) {
  const [state, formAction, pending] = useActionState<MovimientoState, FormData>(
    registrarMovimiento,
    undefined,
  );
  const [tipo, setTipo] = useState<MovimientoTipo>(defaultTipo);
  const [tableroId, setTableroId] = useState(defaultTablero);
  const [almacenId, setAlmacenId] = useState("");
  const cantidadRef = useRef<HTMLInputElement>(null);
  const referenciaRef = useRef<HTMLInputElement>(null);
  const motivoRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!state?.success) {
      return;
    }

    if (cantidadRef.current) cantidadRef.current.value = "";
    if (referenciaRef.current) referenciaRef.current.value = "";
    if (motivoRef.current) motivoRef.current.value = "";
  }, [state]);

  const stockMap = useMemo(() => {
    const map = new Map<string, number>();
    for (const row of stock) {
      map.set(`${row.tablero_id}:${row.almacen_id}`, Number(row.cantidad));
    }
    return map;
  }, [stock]);

  const isAjuste = tipo === "ajuste";
  const currentStock =
    tableroId && almacenId
      ? (stockMap.get(`${tableroId}:${almacenId}`) ?? 0)
      : null;

  return (
    <form
      action={formAction}
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
    >
      <h2 className="text-sm font-semibold text-slate-900">Nuevo movimiento</h2>
      <p className="mt-1 text-xs text-slate-500">
        El stock se actualiza automáticamente al guardar.
      </p>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor="mov-tipo" className={labelClass}>
            Tipo
          </label>
          <select
            id="mov-tipo"
            name="tipo"
            value={tipo}
            onChange={(event) => setTipo(event.target.value as MovimientoTipo)}
            className={inputClass}
          >
            {TIPOS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <p className={helpClass}>
            {isAjuste
              ? "El ajuste reemplaza el stock actual por la cantidad indicada."
              : "La entrada suma y la salida resta al stock actual."}
          </p>
        </div>

        <div>
          <label htmlFor="mov-tablero" className={labelClass}>
            Tablero
          </label>
          <select
            id="mov-tablero"
            name="tablero_id"
            required
            value={tableroId}
            onChange={(event) => setTableroId(event.target.value)}
            className={inputClass}
          >
            <option value="">Selecciona…</option>
            {tableros.map((tablero) => (
              <option key={tablero.id} value={tablero.id}>
                {tablero.sku}
                {tablero.activo ? "" : " (inactivo)"}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="mov-almacen" className={labelClass}>
            Almacén
          </label>
          <select
            id="mov-almacen"
            name="almacen_id"
            required
            value={almacenId}
            onChange={(event) => setAlmacenId(event.target.value)}
            className={inputClass}
          >
            <option value="">Selecciona…</option>
            {almacenes.map((almacen) => (
              <option key={almacen.id} value={almacen.id}>
                {almacen.nombre}
                {almacen.activo ? "" : " (inactivo)"}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="mov-cantidad" className={labelClass}>
            {isAjuste ? "Stock final" : "Cantidad"}
          </label>
          <input
            ref={cantidadRef}
            id="mov-cantidad"
            name="cantidad"
            type="number"
            min={0}
            step={1}
            required
            defaultValue=""
            inputMode="numeric"
            className={inputClass}
          />
          <p className={helpClass}>
            {isAjuste
              ? "Unidades que deben quedar en el almacén."
              : "Unidades que entran o salen."}
          </p>
        </div>

        <div>
          <label htmlFor="mov-referencia" className={labelClass}>
            Referencia (opcional)
          </label>
          <input
            ref={referenciaRef}
            id="mov-referencia"
            name="referencia"
            type="text"
            maxLength={120}
            placeholder="Factura, remisión, orden…"
            className={inputClass}
          />
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="mov-motivo" className={labelClass}>
            Motivo {isAjuste ? "" : "(opcional)"}
          </label>
          <input
            ref={motivoRef}
            id="mov-motivo"
            name="motivo"
            type="text"
            required={isAjuste}
            maxLength={300}
            placeholder={
              isAjuste
                ? "Describe por qué se ajusta el inventario"
                : "Detalle del movimiento"
            }
            className={inputClass}
          />
        </div>
      </div>

      {currentStock !== null ? (
        <p className="mt-3 rounded-xl bg-slate-50 px-3.5 py-2.5 text-sm text-slate-600">
          Stock actual en ese almacén:{" "}
          <span className="font-semibold text-slate-900">{currentStock}</span>
        </p>
      ) : null}

      {state?.error ? (
        <div
          role="alert"
          className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-700"
        >
          {state.error}
        </div>
      ) : null}

      {state?.success ? (
        <div
          role="status"
          className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-sm text-emerald-800"
        >
          {state.success}
        </div>
      ) : null}

      <div className="mt-4 flex items-center gap-2">
        <button type="submit" disabled={pending} className={primaryButtonClass}>
          {pending ? "Registrando…" : "Registrar movimiento"}
        </button>
        <Link href="/movimientos" className={secondaryButtonClass}>
          Ver historial
        </Link>
      </div>
    </form>
  );
}
