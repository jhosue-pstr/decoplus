export function DbError({
  entity,
  migrationFile,
  message,
}: {
  entity: string;
  migrationFile: string;
  message: string;
}) {
  return (
    <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
      <p className="text-sm font-semibold text-red-800">
        No se pudieron cargar {entity}.
      </p>
      <p className="mt-1 text-sm text-red-700">{message}</p>

      <div className="mt-4 rounded-xl border border-red-200 bg-white/70 p-3 text-xs leading-5 text-red-700">
        <p className="font-medium">Si el error dice “permission denied”:</p>
        <p className="mt-1">
          Ejecuta el contenido de{" "}
          <code className="rounded bg-red-100 px-1 py-0.5">
            supabase/migrations/{migrationFile}
          </code>{" "}
          en el SQL Editor de Supabase.
        </p>
      </div>
    </div>
  );
}
