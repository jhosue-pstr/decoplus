import type { createClient } from "@/app/lib/supabase/server";
import type { TablerosOptions } from "./types";

type SupabaseClient = Awaited<ReturnType<typeof createClient>>;

export async function getTablerosOptions(
  supabase: SupabaseClient,
): Promise<{ options: TablerosOptions } | { error: string }> {
  const [marcas, colores, acabados, nucleos] = await Promise.all([
    supabase.from("marcas").select("id, nombre").order("nombre"),
    supabase.from("colores").select("id, nombre").order("nombre"),
    supabase.from("acabados").select("id, nombre").order("nombre"),
    supabase.from("nucleos").select("id, nombre").order("nombre"),
  ]);

  const error = marcas.error ?? colores.error ?? acabados.error ?? nucleos.error;

  if (error) {
    return { error: error.message };
  }

  return {
    options: {
      marcas: marcas.data ?? [],
      colores: colores.data ?? [],
      acabados: acabados.data ?? [],
      nucleos: nucleos.data ?? [],
    },
  };
}
