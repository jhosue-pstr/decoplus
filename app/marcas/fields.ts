import type { CatalogField } from "@/app/ui/catalog-form";

export const marcaFields: CatalogField[] = [
  {
    name: "nombre",
    label: "Nombre",
    type: "text",
    required: true,
    maxLength: 80,
    fullWidth: true,
    placeholder: "Ej. Duratex, Arauco, Masisa",
  },
];
