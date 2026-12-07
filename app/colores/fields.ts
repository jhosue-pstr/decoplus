import type { CatalogField } from "@/app/ui/catalog-form";

export const colorFields: CatalogField[] = [
  {
    name: "nombre",
    label: "Nombre",
    type: "text",
    required: true,
    maxLength: 80,
    fullWidth: true,
    placeholder: "Ej. Blanco, Roble, Wengue",
  },
  {
    name: "hex",
    label: "Color hex",
    type: "text",
    maxLength: 7,
    fullWidth: true,
    placeholder: "#FFFFFF",
    help: "Opcional. Formato #RGB o #RRGGBB, por ejemplo #F5F5F5.",
  },
];
