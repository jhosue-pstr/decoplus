import type { CrudState } from "@/app/lib/crud/state";

export type Almacen = {
  id: number;
  nombre: string;
  activo: boolean;
  foto_path: string | null;
};

export type AlmacenState = CrudState;
