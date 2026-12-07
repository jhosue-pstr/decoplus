"use server";

import { createCrudActions } from "@/app/lib/crud/actions";
import {
  normalizeText,
  parseCheckbox,
  validateName,
} from "@/app/lib/crud/validation";
import type { AlmacenState } from "./types";

const crud = createCrudActions({
  table: "almacenes",
  path: "/almacenes",
  migrationFile: "0002_almacen_crud.sql",
  permissionLabel: "los almacenes",
  duplicateMessage: "Ya existe un almacén con ese nombre.",
  foreignKeyMessage:
    "No se puede eliminar el almacén porque tiene stock, movimientos o usuarios asociados.",
  createSuccess: "Almacén creado.",
  deleteSuccess: "Almacén eliminado.",
  photo: {
    column: "foto_path",
    prefix: "almacenes",
    migrationFile: "0005_fotos_catalogos.sql",
  },
  parse: (formData) => {
    const nombre = normalizeText(formData.get("nombre"));
    const validationError = validateName(nombre);

    if (validationError) {
      return { error: validationError };
    }

    return {
      values: {
        nombre,
        activo: parseCheckbox(formData.get("activo")),
      },
    };
  },
});

export async function createAlmacen(
  state: AlmacenState,
  formData: FormData,
): Promise<AlmacenState> {
  return crud.create(state, formData);
}

export async function updateAlmacen(
  state: AlmacenState,
  formData: FormData,
): Promise<AlmacenState> {
  return crud.update(state, formData);
}

export async function deleteAlmacen(
  state: AlmacenState,
  formData: FormData,
): Promise<AlmacenState> {
  return crud.remove(state, formData);
}
