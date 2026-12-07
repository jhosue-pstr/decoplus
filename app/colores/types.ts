import type { CrudState } from "@/app/lib/crud/state";

export type Color = {
  id: number;
  nombre: string;
  hex: string | null;
};

export type ColorState = CrudState;
