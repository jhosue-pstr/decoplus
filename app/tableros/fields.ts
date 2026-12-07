import type { CatalogField } from "@/app/ui/catalog-form";
import type { TableroOption, TablerosOptions } from "./types";

function toOptions(items: TableroOption[]) {
  return items.map((item) => ({ value: item.id, label: item.nombre }));
}

export function buildTableroFields(options: TablerosOptions): CatalogField[] {
  return [
    {
      name: "sku",
      label: "SKU",
      type: "text",
      readOnly: true,
      fullWidth: true,
      placeholder: "Se genera automáticamente",
      help: "El SKU se calcula con marca, color, acabado, núcleo, espesor y medidas.",
    },
    {
      name: "marca_id",
      label: "Marca",
      type: "select",
      required: true,
      options: toOptions(options.marcas),
    },
    {
      name: "color_id",
      label: "Color",
      type: "select",
      required: true,
      options: toOptions(options.colores),
    },
    {
      name: "acabado_id",
      label: "Acabado",
      type: "select",
      required: true,
      options: toOptions(options.acabados),
    },
    {
      name: "nucleo_id",
      label: "Núcleo",
      type: "select",
      required: true,
      options: toOptions(options.nucleos),
    },
    {
      name: "espesor_mm",
      label: "Espesor (mm)",
      type: "number",
      required: true,
      min: 1,
      step: 1,
      placeholder: "18",
    },
    {
      name: "stock_minimo",
      label: "Stock mínimo",
      type: "number",
      required: true,
      min: 0,
      step: 1,
      placeholder: "0",
    },
    {
      name: "ancho_m",
      label: "Ancho (m)",
      type: "number",
      required: true,
      min: 0.01,
      max: 9.99,
      step: 0.01,
      placeholder: "2.15",
    },
    {
      name: "alto_m",
      label: "Alto (m)",
      type: "number",
      required: true,
      min: 0.01,
      max: 9.99,
      step: 0.01,
      placeholder: "2.44",
    },
    {
      name: "activo",
      label: "Tablero activo",
      type: "checkbox",
      fullWidth: true,
      help: "Los tableros inactivos no deberían usarse en movimientos nuevos.",
    },
  ];
}
