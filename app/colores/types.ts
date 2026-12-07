import type { CrudState } from "@/app/lib/crud/state";

export type Color = {
  id: number;
  nombre: string;
  hex: string | null;
  foto_path: string | null;
};

export type ColorState = CrudState;
