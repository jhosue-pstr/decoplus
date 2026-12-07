const LABELS: Record<string, string> = {
  entrada: "Entrada",
  salida: "Salida",
  ajuste: "Ajuste",
  traslado_in: "Traslado entrada",
  traslado_out: "Traslado salida",
};

export function movimientoLabel(tipo: string): string {
  return LABELS[tipo] ?? tipo;
}

export function movimientoBadgeClass(tipo: string): string {
  switch (tipo) {
    case "entrada":
      return "bg-emerald-50 text-emerald-700";
    case "salida":
      return "bg-red-50 text-red-700";
    case "ajuste":
      return "bg-amber-50 text-amber-700";
    default:
      return "bg-slate-100 text-slate-600";
  }
}

export function formatDateTime(value: string): string {
  return new Intl.DateTimeFormat("es-MX", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(new Date(value));
}
