"use server";

import { createCrudActions } from "@/app/lib/crud/actions";
import { normalizeText, validateName } from "@/app/lib/crud/validation";
import type { NucleoState } from "./types";

const crud = createCrudActions({
  table: "nucleos",
  path: "/nucleos",
  migrationFile: "0003_catalogos_crud.sql",
  permissionLabel: "los núcleos",
  duplicateMessage: "Ya existe un núcleo con ese nombre.",
  foreignKeyMessage:
    "No se puede eliminar el núcleo porque hay tableros que lo usan.",
  createSuccess: "Núcleo creado.",
  deleteSuccess: "Núcleo eliminado.",
  parse: (formData) => {
    const nombre = normalizeText(formData.get("nombre"));
    const validationError = validateName(nombre);

    if (validationError) {
      return { error: validationError };
    }

    return { values: { nombre } };
  },
});

export async function createNucleo(
  state: NucleoState,
  formData: FormData,
): Promise<NucleoState> {
  return crud.create(state, formData);
}

export async function updateNucleo(
  state: NucleoState,
  formData: FormData,
): Promise<NucleoState> {
  return crud.update(state, formData);
}

export async function deleteNucleo(
  state: NucleoState,
  formData: FormData,
): Promise<NucleoState> {
  return crud.remove(state, formData);
}
