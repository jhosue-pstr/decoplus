export type MovimientoTipo = "entrada" | "salida" | "ajuste";

export type MovimientoState =
  | { error?: string; success?: string }
  | undefined;

export type MovimientoRow = {
  id: number;
  tipo: string;
  cantidad: number;
  stock_resultante: number;
  referencia: string | null;
  motivo: string | null;
  created_at: string;
  tablero: { sku: string } | null;
  almacen: { nombre: string } | null;
};
