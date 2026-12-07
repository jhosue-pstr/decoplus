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

let photoChecks = 0;

console.log("\nFotos (bucket catalogos):");

try {
  const response = await fetch(
    `${base}/storage/v1/object/public/catalogos/.keep`,
    { signal },
  );
  const body = await response.json().catch(() => ({}));
  photoChecks += 1;

  if (body?.code === "NoSuchBucket" || body?.message === "Bucket not found") {
    console.log(
      "  FALTA bucket       NO existe. Ejecuta supabase/migrations/0005_fotos_catalogos.sql",
    );
  } else {
    ok += 1;
    console.log("  OK   bucket       existe");
  }
} catch (error) {
  photoChecks += 1;
  console.log(`  WARN bucket       sin conexión (${error.message})`);
}

for (const table of ["almacenes", "colores"]) {
  photoChecks += 1;
  const label = `${table}.foto_path`;

  try {
    const response = await fetch(
      `${base}/rest/v1/${table}?select=foto_path&limit=1`,
      { headers, signal },
    );
    const body = await response.json().catch(() => ({}));

    if (body?.code === "42703") {
      console.log(
        `  FALTA ${label.padEnd(12)} NO existe. Ejecuta supabase/migrations/0005_fotos_catalogos.sql`,
      );
    } else {
      ok += 1;
      console.log(`  OK   ${label.padEnd(12)} existe`);
    }
  } catch (error) {
    console.log(`  WARN ${label.padEnd(12)} sin conexión (${error.message})`);
  }
}

const total = tables.length + 1 + photoChecks;
console.log(`\n${ok}/${total} comprobaciones OK.`);

if (ok < total) {
  process.exit(1);
}
