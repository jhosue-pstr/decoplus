"use server";

import { revalidatePath } from "next/cache";
import { SESSION_EXPIRED, getAuthenticatedClient } from "@/app/lib/crud/auth";
import { normalizeText, parseId, parseInteger } from "@/app/lib/crud/validation";
import type { MovimientoState, MovimientoTipo } from "./types";

const TIPOS: MovimientoTipo[] = ["entrada", "salida", "ajuste"];

function parseTipo(value: FormDataEntryValue | null): MovimientoTipo | null {
  const tipo = String(value ?? "").trim() as MovimientoTipo;
  return TIPOS.includes(tipo) ? tipo : null;
}

function validateOptional(
  value: string,
  maxLength: number,
  label: string,
): string | null {
  if (value.length > maxLength) {
    return `${label} no puede superar los ${maxLength} caracteres.`;
  }
  return null;
}

export async function registrarMovimiento(
  _previousState: MovimientoState,
  formData: FormData,
): Promise<MovimientoState> {
  const tipo = parseTipo(formData.get("tipo"));

  if (!tipo) {
    return { error: "Selecciona un tipo de movimiento válido." };
  }

  const tablero_id = parseId(formData.get("tablero_id"));

  if (tablero_id === null) {
    return { error: "Selecciona un tablero válido." };
  }

  const almacen_id = parseId(formData.get("almacen_id"));

  if (almacen_id === null) {
    return { error: "Selecciona un almacén válido." };
  }

  const cantidad = parseInteger(formData.get("cantidad"));

  if (cantidad === null || cantidad < 0) {
    return { error: "La cantidad debe ser un número entero mayor o igual a 0." };
  }

  if (tipo !== "ajuste" && cantidad === 0) {
    return { error: "La cantidad debe ser mayor a 0." };
  }

  const referencia = normalizeText(formData.get("referencia"));
  const motivo = normalizeText(formData.get("motivo"));
  const optionalError =
    validateOptional(referencia, 120, "La referencia") ??
    validateOptional(motivo, 300, "El motivo");

  if (optionalError) {
    return { error: optionalError };
  }

  if (tipo === "ajuste" && !motivo) {
    return { error: "El ajuste requiere un motivo." };
  }

  const { supabase, user } = await getAuthenticatedClient();

  if (!user) {
    return { error: SESSION_EXPIRED };
  }

  const { data, error } = await supabase.rpc("registrar_movimiento", {
    p_tablero_id: tablero_id,
    p_almacen_id: almacen_id,
    p_tipo: tipo,
    p_cantidad: cantidad,
    p_referencia: referencia || null,
    p_motivo: motivo || null,
  });

  if (error) {
    if (
      error.message.includes("movimientos_usuario_id_fkey") ||
      error.message.includes("profiles")
    ) {
      return {
        error:
          "Tu usuario no tiene perfil en la base de datos. Ejecuta supabase/migrations/0007_profiles_automaticos.sql en el SQL Editor de Supabase y vuelve a intentarlo.",
      };
    }

    return { error: error.message };
  }

  revalidatePath("/movimientos");
  revalidatePath("/dashboard");
  revalidatePath("/tableros");
  revalidatePath(`/tableros/${tablero_id}`);

  return {
    success: `Movimiento registrado. Stock actual: ${data ?? cantidad}.`,
  };
}
