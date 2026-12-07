import type { CrudState } from "@/app/lib/crud/state";

export type Tablero = {
  id: number;
  sku: string;
  espesor_mm: number;
  ancho_m: number;
  alto_m: number;
  stock_minimo: number;
  activo: boolean;
  marca: { nombre: string } | null;
  color: { nombre: string } | null;
  acabado: { nombre: string } | null;
  nucleo: { nombre: string } | null;
};

export type TableroRecord = {
  id: number;
  sku: string;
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

export type TableroOption = {
  id: number;
  nombre: string;
};

export type AlmacenResumen = {
  id: number;
  nombre: string;
  activo: boolean;
};

export type StockRow = {
  tablero_id: number;
  almacen_id: number;
  cantidad: number;
};

export type TablerosOptions = {
  marcas: TableroOption[];
  colores: TableroOption[];
  acabados: TableroOption[];
  nucleos: TableroOption[];
};

export type TableroState = CrudState;
