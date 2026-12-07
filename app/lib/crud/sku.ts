type SkuParts = {
  marca: string;
  color: string;
  acabado: string;
  nucleo: string;
  espesorMm: number;
  anchoM: number;
  altoM: number;
};

function segment(value: string): string {
  const normalized = value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "")
    .slice(0, 3);

  return normalized || "XXX";
}

function measure(value: number): string {
  return String(Math.round(value * 100));
}

export function buildSku({
  marca,
  color,
  acabado,
  nucleo,
  espesorMm,
  anchoM,
  altoM,
}: SkuParts): string {
  return [
    segment(marca),
    segment(color),
    segment(acabado),
    segment(nucleo),
    String(espesorMm),
    `${measure(anchoM)}${measure(altoM)}`,
  ].join("-");
}
