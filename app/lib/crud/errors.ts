type DbErrorLike = {
  code?: string;
  message: string;
};

export type DbErrorOptions = {
  table: string;
  migrationFile: string;
  permissionLabel: string;
  duplicateMessage?: string;
  foreignKeyMessage?: string;
};

export function dbErrorMessage(
  error: DbErrorLike,
  options: DbErrorOptions,
): string {
  if (error.code === "23505") {
    return options.duplicateMessage ?? "Ya existe un registro con ese nombre.";
  }

  if (error.code === "23503") {
    return (
      options.foreignKeyMessage ??
      "No se puede eliminar porque tiene registros asociados."
    );
  }

  if (error.code === "23514") {
    return "Los datos no cumplen las reglas de la base de datos.";
  }

  if (error.code === "42P01") {
    return `La tabla ${options.table} no existe. Ejecuta el SQL de supabase/migrations/${options.migrationFile} en el SQL Editor de Supabase.`;
  }

  if (
    error.code === "42501" ||
    error.message.toLowerCase().includes("permission denied")
  ) {
    return `No tienes permiso para modificar ${options.permissionLabel}. Ejecuta el SQL de supabase/migrations/${options.migrationFile} en el SQL Editor de Supabase.`;
  }

  return error.message;
}
