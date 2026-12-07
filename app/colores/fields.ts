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
    label: "Color hex (opcional)",
    type: "color",
    fullWidth: true,
    help: "Opcional. Si no eliges color, el registro queda sin muestra.",
  },
];
