"use server";

import { createCrudActions } from "@/app/lib/crud/actions";
import {
  normalizeHex,
  normalizeText,
  validateHex,
  validateName,
} from "@/app/lib/crud/validation";
import type { ColorState } from "./types";

const crud = createCrudActions({
  table: "colores",
  path: "/colores",
  migrationFile: "0003_catalogos_crud.sql",
  permissionLabel: "los colores",
  duplicateMessage: "Ya existe un color con ese nombre.",
  foreignKeyMessage:
    "No se puede eliminar el color porque hay tableros que lo usan.",
  createSuccess: "Color creado.",
  deleteSuccess: "Color eliminado.",
  photo: {
    column: "foto_path",
    prefix: "colores",
    migrationFile: "0005_fotos_catalogos.sql",
  },
  parse: (formData) => {
    const nombre = normalizeText(formData.get("nombre"));
    const hex = normalizeHex(formData.get("hex"));
    const nameError = validateName(nombre);

    if (nameError) {
      return { error: nameError };
    }

    const hexError = validateHex(hex);

    if (hexError) {
      return { error: hexError };
    }

    return { values: { nombre, hex } };
  },
});

export async function createColor(
  state: ColorState,
  formData: FormData,
): Promise<ColorState> {
  return crud.create(state, formData);
}

export async function updateColor(
  state: ColorState,
  formData: FormData,
): Promise<ColorState> {
  return crud.update(state, formData);
}

export async function deleteColor(
  state: ColorState,
  formData: FormData,
): Promise<ColorState> {
  return crud.remove(state, formData);
}
