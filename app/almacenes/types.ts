import type { CrudState } from "@/app/lib/crud/state";

export type Almacen = {
  id: number;
  nombre: string;
  activo: boolean;
};

export type AlmacenState = CrudState;
