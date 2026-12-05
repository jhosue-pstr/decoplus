#!/usr/bin/env node

const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? process.env.SUPABASE_URL;
const key =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
  process.env.SUPABASE_ANON_KEY;

const tables = [
  "almacenes",
  "marcas",
  "colores",
  "acabados",
  "nucleos",
  "profiles",
  "tableros",
  "stock",
  "movimientos",
];

if (!url || !key) {
  console.error(
    "Faltan NEXT_PUBLIC_SUPABASE_URL y NEXT_PUBLIC_SUPABASE_ANON_KEY. Crea .env.local con esas variables.",
  );
  process.exit(1);
}

const base = url.replace(/\/$/, "");
const headers = { apikey: key, Authorization: `Bearer ${key}` };
const signal = AbortSignal.timeout(10000);

console.log(`Supabase: ${base}\n`);

let ok = 0;

try {
  const response = await fetch(`${base}/auth/v1/health`, { headers, signal });
  const body = await response.json().catch(() => ({}));
  console.log(
    `Auth: ${response.ok ? "OK" : `ERROR ${response.status}`}${
      body.version ? ` (GoTrue ${body.version})` : ""
    }`,
  );
  if (response.ok) ok += 1;
} catch (error) {
  console.log(`Auth: SIN CONEXIÓN (${error.message})`);
}

console.log("\nTablas:");
for (const table of tables) {
  try {
    const response = await fetch(`${base}/rest/v1/${table}?select=*&limit=1`, {
      headers,
      signal,
    });

    if (response.ok) {
      const rows = await response.json();
      ok += 1;
      console.log(
        `  OK   ${table.padEnd(12)} existe (${rows.length} fila(s) visibles con anon)`,
      );
      continue;
    }

    const body = await response.json().catch(() => ({}));
    const missing = response.status === 404 || body?.code === "PGRST205";

    if (missing) {
      console.log(`  FALTA ${table.padEnd(12)} NO existe`);
    } else if (body?.code === "42501") {
      ok += 1;
      console.log(
        `  OK   ${table.padEnd(12)} existe (RLS/permisos bloquean la lectura con anon)`,
      );
    } else {
      console.log(
        `  WARN ${table.padEnd(12)} error ${response.status}: ${body?.message ?? "desconocido"}`,
      );
    }
  } catch (error) {
    console.log(`  WARN ${table.padEnd(12)} sin conexión (${error.message})`);
  }
}

const total = tables.length + 1;
console.log(`\n${ok}/${total} comprobaciones OK.`);

if (ok < total) {
  process.exit(1);
}
