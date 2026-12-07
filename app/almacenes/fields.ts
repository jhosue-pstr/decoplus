import type { CatalogField } from "@/app/ui/catalog-form";

export const almacenFields: CatalogField[] = [
  {
    name: "nombre",
    label: "Nombre",
    type: "text",
    required: true,
    maxLength: 80,
    fullWidth: true,
    placeholder: "Ej. Almacén 1",
  },
  {
    name: "activo",
    label: "Almacén activo",
    type: "checkbox",
    fullWidth: true,
    help: "Los almacenes inactivos no deberían usarse para operar stock.",
  },
];
