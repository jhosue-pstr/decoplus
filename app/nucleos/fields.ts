import type { CatalogField } from "@/app/ui/catalog-form";

export const nucleoFields: CatalogField[] = [
  {
    name: "nombre",
    label: "Nombre",
    type: "text",
    required: true,
    maxLength: 80,
    fullWidth: true,
    placeholder: "Ej. Estándar, Hidrofugo",
  },
];
