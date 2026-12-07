"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { SESSION_EXPIRED, getAuthenticatedClient } from "@/app/lib/crud/auth";
import { dbErrorMessage } from "@/app/lib/crud/errors";
import { buildSku } from "@/app/lib/crud/sku";
import {
  normalizeText,
  parseCheckbox,
  parseDecimal,
  parseId,
  parseInteger,
} from "@/app/lib/crud/validation";
import type { TableroState } from "./types";

type SupabaseClient = Awaited<
  ReturnType<typeof getAuthenticatedClient>
>["supabase"];

type TableroValues = {
  marca_id: number;
  color_id: number;
  acabado_id: number;
  nucleo_id: number;
  espesor_mm: number;
  ancho_m: number;
  alto_m: number;
  stock_minimo: number;
  activo: boolean;
};

const crudOptions = {
  table: "tableros",
  path: "/tableros",
  migrationFile: "0004_tableros_crud.sql",
  permissionLabel: "los tableros",
  duplicateMessage:
    "Ya existe un tablero con ese SKU o con esa combinación de atributos.",
  foreignKeyMessage:
    "No se puede eliminar el tablero porque tiene movimientos asociados.",
};

function parseTablero(
  formData: FormData,
): { values: TableroValues } | { error: string } {
  const marca_id = parseId(formData.get("marca_id"));
  const color_id = parseId(formData.get("color_id"));
  const acabado_id = parseId(formData.get("acabado_id"));
  const nucleo_id = parseId(formData.get("nucleo_id"));

  if (marca_id === null) {
    return { error: "Selecciona una marca válida." };
  }
  if (color_id === null) {
    return { error: "Selecciona un color válido." };
  }
  if (acabado_id === null) {
    return { error: "Selecciona un acabado válido." };
  }
  if (nucleo_id === null) {
    return { error: "Selecciona un núcleo válido." };
  }

  const espesor_mm = parseInteger(formData.get("espesor_mm"));

  if (espesor_mm === null || espesor_mm <= 0) {
    return { error: "El espesor debe ser un número entero mayor a 0." };
  }

  const ancho_m = parseDecimal(formData.get("ancho_m"));
  const alto_m = parseDecimal(formData.get("alto_m"));

  if (ancho_m === null || alto_m === null || ancho_m <= 0 || alto_m <= 0) {
    return { error: "El ancho y el alto deben ser números mayores a 0." };
  }
  if (ancho_m > 9.99 || alto_m > 9.99) {
    return { error: "El ancho y el alto no pueden superar 9.99 m." };
  }

  const stock_minimo = parseInteger(formData.get("stock_minimo"));

  if (stock_minimo === null || stock_minimo < 0) {
    return {
      error: "El stock mínimo debe ser un número entero mayor o igual a 0.",
    };
  }

  return {
    values: {
      marca_id,
      color_id,
      acabado_id,
      nucleo_id,
      espesor_mm,
      ancho_m,
      alto_m,
      stock_minimo,
      activo: parseCheckbox(formData.get("activo")),
    },
  };
}

async function resolveSku(
  supabase: SupabaseClient,
  values: TableroValues,
): Promise<{ sku: string } | { error: string }> {
  const [marca, color, acabado, nucleo] = await Promise.all([
    supabase.from("marcas").select("nombre").eq("id", values.marca_id).maybeSingle(),
    supabase.from("colores").select("nombre").eq("id", values.color_id).maybeSingle(),
    supabase
      .from("acabados")
      .select("nombre")
      .eq("id", values.acabado_id)
      .maybeSingle(),
    supabase
      .from("nucleos")
      .select("nombre")
      .eq("id", values.nucleo_id)
      .maybeSingle(),
  ]);

  const catalogError =
    marca.error ?? color.error ?? acabado.error ?? nucleo.error;

  if (catalogError) {
    return {
      error: dbErrorMessage(catalogError, {
        table: "los catálogos de tableros",
        migrationFile: "0003_catalogos_crud.sql",
        permissionLabel: "los catálogos",
      }),
    };
  }

  if (!marca.data || !color.data || !acabado.data || !nucleo.data) {
    return {
      error:
        "Alguno de los catálogos seleccionados ya no existe. Recarga la página e inténtalo de nuevo.",
    };
  }

  return {
    sku: buildSku({
      marca: normalizeText(marca.data.nombre),
      color: normalizeText(color.data.nombre),
      acabado: normalizeText(acabado.data.nombre),
      nucleo: normalizeText(nucleo.data.nombre),
      espesorMm: values.espesor_mm,
      anchoM: values.ancho_m,
      altoM: values.alto_m,
    }),
  };
}

export async function createTablero(
  _previousState: TableroState,
  formData: FormData,
): Promise<TableroState> {
  const parsed = parseTablero(formData);

  if ("error" in parsed) {
    return { error: parsed.error };
  }

  const { supabase, user } = await getAuthenticatedClient();

  if (!user) {
    return { error: SESSION_EXPIRED };
  }

  const skuResult = await resolveSku(supabase, parsed.values);

  if ("error" in skuResult) {
    return { error: skuResult.error };
  }

  const { error } = await supabase
    .from("tableros")
    .insert({ ...parsed.values, sku: skuResult.sku });

  if (error) {
    return { error: dbErrorMessage(error, crudOptions) };
  }

  revalidatePath(crudOptions.path);
  return { success: "Tablero creado." };
}

export async function updateTablero(
  _previousState: TableroState,
  formData: FormData,
): Promise<TableroState> {
  const id = parseId(formData.get("id"));

  if (id === null) {
    return { error: "Tablero inválido." };
  }

  const parsed = parseTablero(formData);

  if ("error" in parsed) {
    return { error: parsed.error };
  }

  const { supabase, user } = await getAuthenticatedClient();

  if (!user) {
    return { error: SESSION_EXPIRED };
  }

  const skuResult = await resolveSku(supabase, parsed.values);

  if ("error" in skuResult) {
    return { error: skuResult.error };
  }

  const { error } = await supabase
    .from("tableros")
    .update({ ...parsed.values, sku: skuResult.sku })
    .eq("id", id);

  if (error) {
    return { error: dbErrorMessage(error, crudOptions) };
  }

  revalidatePath(crudOptions.path);
  redirect(crudOptions.path);
}

export async function deleteTablero(
  _previousState: TableroState,
  formData: FormData,
): Promise<TableroState> {
  const id = parseId(formData.get("id"));

  if (id === null) {
    return { error: "Tablero inválido." };
  }

  const { supabase, user } = await getAuthenticatedClient();

  if (!user) {
    return { error: SESSION_EXPIRED };
  }

  const { error } = await supabase.from("tableros").delete().eq("id", id);

  if (error) {
    return { error: dbErrorMessage(error, crudOptions) };
  }

  revalidatePath(crudOptions.path);
  return { success: "Tablero eliminado." };
}
