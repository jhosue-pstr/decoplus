export const MAX_NAME_LENGTH = 80;

export function normalizeText(value: FormDataEntryValue | null): string {
  return String(value ?? "")
    .trim()
    .replace(/\s+/g, " ");
}

export function validateName(nombre: string): string | null {
  if (!nombre) {
    return "El nombre es obligatorio.";
  }
  if (nombre.length > MAX_NAME_LENGTH) {
    return `El nombre no puede superar los ${MAX_NAME_LENGTH} caracteres.`;
  }
  return null;
}

export function parseId(value: FormDataEntryValue | null): number | null {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export function parseInteger(value: FormDataEntryValue | null): number | null {
  const raw = String(value ?? "").trim();
  if (!raw) {
    return null;
  }
  const parsed = Number(raw);
  return Number.isInteger(parsed) ? parsed : null;
}

export function parseDecimal(value: FormDataEntryValue | null): number | null {
  const raw = String(value ?? "")
    .trim()
    .replace(",", ".");
  if (!raw) {
    return null;
  }
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : null;
}

export function parseCheckbox(value: FormDataEntryValue | null): boolean {
  return value === "on" || value === "true" || value === "1";
}

const HEX_COLOR = /^#(?:[0-9A-F]{3}|[0-9A-F]{6})$/;

export function normalizeHex(value: FormDataEntryValue | null): string | null {
  const hex = normalizeText(value).toUpperCase();
  return hex ? hex : null;
}

export function validateHex(hex: string | null): string | null {
  if (hex && !HEX_COLOR.test(hex)) {
    return "El color debe ser un hex válido, por ejemplo #FFFFFF.";
  }
  return null;
}
