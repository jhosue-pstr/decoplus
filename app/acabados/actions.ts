"use server";

import { createCrudActions } from "@/app/lib/crud/actions";
import { normalizeText, validateName } from "@/app/lib/crud/validation";
import type { AcabadoState } from "./types";

const crud = createCrudActions({
  table: "acabados",
  path: "/acabados",
  migrationFile: "0001_acabados_crud.sql",
  permissionLabel: "los acabados",
  duplicateMessage: "Ya existe un acabado con ese nombre.",
  foreignKeyMessage:
    "No se puede eliminar el acabado porque hay tableros que lo usan.",
  createSuccess: "Acabado creado.",
  deleteSuccess: "Acabado eliminado.",
  parse: (formData) => {
    const nombre = normalizeText(formData.get("nombre"));
    const validationError = validateName(nombre);

    if (validationError) {
      return { error: validationError };
    }

    return { values: { nombre } };
  },
});

export async function createAcabado(
  state: AcabadoState,
  formData: FormData,
): Promise<AcabadoState> {
  return crud.create(state, formData);
}

export async function updateAcabado(
  state: AcabadoState,
  formData: FormData,
): Promise<AcabadoState> {
  return crud.update(state, formData);
}

export async function deleteAcabado(
  state: AcabadoState,
  formData: FormData,
): Promise<AcabadoState> {
  return crud.remove(state, formData);
}
