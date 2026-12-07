"use server";

import { createCrudActions } from "@/app/lib/crud/actions";
import { normalizeText, validateName } from "@/app/lib/crud/validation";
import type { MarcaState } from "./types";

const crud = createCrudActions({
  table: "marcas",
  path: "/marcas",
  migrationFile: "0003_catalogos_crud.sql",
  permissionLabel: "las marcas",
  duplicateMessage: "Ya existe una marca con ese nombre.",
  foreignKeyMessage:
    "No se puede eliminar la marca porque hay tableros que la usan.",
  createSuccess: "Marca creada.",
  deleteSuccess: "Marca eliminada.",
  parse: (formData) => {
    const nombre = normalizeText(formData.get("nombre"));
    const validationError = validateName(nombre);

    if (validationError) {
      return { error: validationError };
    }

    return { values: { nombre } };
  },
});

export async function createMarca(
  state: MarcaState,
  formData: FormData,
): Promise<MarcaState> {
  return crud.create(state, formData);
}

export async function updateMarca(
  state: MarcaState,
  formData: FormData,
): Promise<MarcaState> {
  return crud.update(state, formData);
}

export async function deleteMarca(
  state: MarcaState,
  formData: FormData,
): Promise<MarcaState> {
  return crud.remove(state, formData);
}
