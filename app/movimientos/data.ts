import type { createClient } from "@/app/lib/supabase/server";

type SupabaseClient = Awaited<ReturnType<typeof createClient>>;

export type MovimientoTableroOption = {
  id: number;
  sku: string;
  activo: boolean;
};

export type MovimientoAlmacenOption = {
  id: number;
  nombre: string;
  activo: boolean;
};

export type MovimientoStockRow = {
  tablero_id: number;
  almacen_id: number;
  cantidad: number;
};

export async function getMovimientoOptions(supabase: SupabaseClient): Promise<
  | {
      options: {
        tableros: MovimientoTableroOption[];
        almacenes: MovimientoAlmacenOption[];
        stock: MovimientoStockRow[];
      };
    }
  | { error: string }
> {
  const [tableros, almacenes, stock] = await Promise.all([
    supabase
      .from("tableros")
      .select("id, sku, activo")
      .order("sku", { ascending: true }),
    supabase
      .from("almacenes")
      .select("id, nombre, activo")
      .order("nombre", { ascending: true }),
    supabase.from("stock").select("tablero_id, almacen_id, cantidad"),
  ]);

  const error = tableros.error ?? almacenes.error ?? stock.error;

  if (error) {
    return { error: error.message };
  }

  return {
    options: {
      tableros: (tableros.data ?? []) as MovimientoTableroOption[],
      almacenes: (almacenes.data ?? []) as MovimientoAlmacenOption[],
      stock: (stock.data ?? []) as MovimientoStockRow[],
    },
  };
}
