import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { SESSION_EXPIRED, getAuthenticatedClient } from "./auth";
import { dbErrorMessage, type DbErrorOptions } from "./errors";
import {
  deletePhoto,
  readPhoto,
  uploadPhoto,
  validatePhoto,
} from "./photos";
import { parseCheckbox, parseId } from "./validation";
import type { CrudAction } from "./state";

type ParsedValues<TValues> = { values: TValues } | { error: string };

type QueryError = { code?: string; message: string } | null;

type QueryResult = {
  error: QueryError;
};

type RowResult = {
  data: Record<string, unknown> | null;
  error: QueryError;
};

// El cliente de Supabase no está tipado con el esquema de la base de datos.
// Esta interfaz acota lo que la factory necesita sin perder la comprobación
// de los valores que devuelve cada `parse`.
type LooseTable = {
  insert: (values: Record<string, unknown>) => Promise<QueryResult>;
  update: (values: Record<string, unknown>) => {
    eq: (column: string, value: number) => Promise<QueryResult>;
  };
  delete: () => {
    eq: (column: string, value: number) => Promise<QueryResult>;
  };
  select: (columns: string) => {
    eq: (column: string, value: number) => {
      maybeSingle: () => Promise<RowResult>;
    };
  };
};

export type CrudPhotoConfig = {
  column: string;
  prefix: string;
  migrationFile: string;
};

export type CrudConfig<TValues> = {
  table: string;
  path: string;
  migrationFile: string;
  permissionLabel: string;
  duplicateMessage?: string;
  foreignKeyMessage?: string;
  createSuccess: string;
  deleteSuccess?: string;
  photo?: CrudPhotoConfig;
  parse: (formData: FormData) => ParsedValues<TValues>;
};

function crudErrorMessage(
  error: NonNullable<QueryError>,
  config: DbErrorOptions & { photo?: CrudPhotoConfig },
): string {
  const options: DbErrorOptions = { ...config };

  if (
    config.photo &&
    (error.code === "42703" || error.code === "42501") &&
    error.message.includes(config.photo.column)
  ) {
    options.migrationFile = config.photo.migrationFile;
  }

  return dbErrorMessage(error, options);
}

export function createCrudActions<TValues extends Record<string, unknown>>(
  config: CrudConfig<TValues>,
): {
  create: CrudAction;
  update: CrudAction;
  remove: CrudAction;
} {
  const create: CrudAction = async (_previousState, formData) => {
    const parsed = config.parse(formData);

    if ("error" in parsed) {
      return { error: parsed.error };
    }

    const photoFile = config.photo ? readPhoto(formData) : null;

    if (photoFile) {
      const photoError = validatePhoto(photoFile);

      if (photoError) {
        return { error: photoError };
      }
    }

    const { supabase, user } = await getAuthenticatedClient();

    if (!user) {
      return { error: SESSION_EXPIRED };
    }

    const values: Record<string, unknown> = { ...parsed.values };
    let uploadedPath: string | null = null;

    if (photoFile && config.photo) {
      const upload = await uploadPhoto(supabase, config.photo.prefix, photoFile);

      if ("error" in upload) {
        return { error: upload.error };
      }

      uploadedPath = upload.path;
      values[config.photo.column] = uploadedPath;
    }

    const table = supabase.from(config.table) as unknown as LooseTable;
    const { error } = await table.insert(values);

    if (error) {
      if (uploadedPath) {
        await deletePhoto(supabase, uploadedPath);
      }

      return { error: crudErrorMessage(error, config) };
    }

    revalidatePath(config.path);
    return { success: config.createSuccess };
  };

  const update: CrudAction = async (_previousState, formData) => {
    const id = parseId(formData.get("id"));

    if (id === null) {
      return { error: "Registro inválido." };
    }

    const parsed = config.parse(formData);

    if ("error" in parsed) {
      return { error: parsed.error };
    }

    const photoFile = config.photo ? readPhoto(formData) : null;

    if (photoFile) {
      const photoError = validatePhoto(photoFile);

      if (photoError) {
        return { error: photoError };
      }
    }

    const removePhotoRequested = config.photo
      ? parseCheckbox(formData.get("quitar_foto"))
      : false;

    const { supabase, user } = await getAuthenticatedClient();

    if (!user) {
      return { error: SESSION_EXPIRED };
    }

    const table = supabase.from(config.table) as unknown as LooseTable;
    const values: Record<string, unknown> = { ...parsed.values };
    let previousPath: string | null = null;

    if (config.photo) {
      const { data: current, error: readError } = await table
        .select(config.photo.column)
        .eq("id", id)
        .maybeSingle();

      if (readError) {
        return { error: crudErrorMessage(readError, config) };
      }

      const rawPath = current?.[config.photo.column];
      previousPath = typeof rawPath === "string" && rawPath ? rawPath : null;
    }

    let uploadedPath: string | null = null;
    let photoChanged = false;

    if (photoFile && config.photo) {
      const upload = await uploadPhoto(supabase, config.photo.prefix, photoFile);

      if ("error" in upload) {
        return { error: upload.error };
      }

      uploadedPath = upload.path;
      values[config.photo.column] = uploadedPath;
      photoChanged = true;
    } else if (config.photo && removePhotoRequested && previousPath) {
      values[config.photo.column] = null;
      photoChanged = true;
    }

    const { error } = await table.update(values).eq("id", id);

    if (error) {
      if (uploadedPath) {
        await deletePhoto(supabase, uploadedPath);
      }

      return { error: crudErrorMessage(error, config) };
    }

    if (photoChanged && previousPath) {
      await deletePhoto(supabase, previousPath);
    }

    revalidatePath(config.path);
    redirect(config.path);
  };

  const remove: CrudAction = async (_previousState, formData) => {
    const id = parseId(formData.get("id"));

    if (id === null) {
      return { error: "Registro inválido." };
    }

    const { supabase, user } = await getAuthenticatedClient();

    if (!user) {
      return { error: SESSION_EXPIRED };
    }

    const table = supabase.from(config.table) as unknown as LooseTable;
    let photoPath: string | null = null;

    if (config.photo) {
      const { data } = await table
        .select(config.photo.column)
        .eq("id", id)
        .maybeSingle();

      const rawPath = data?.[config.photo.column];
      photoPath = typeof rawPath === "string" && rawPath ? rawPath : null;
    }

    const { error } = await table.delete().eq("id", id);

    if (error) {
      return { error: crudErrorMessage(error, config) };
    }

    if (photoPath) {
      await deletePhoto(supabase, photoPath);
    }

    revalidatePath(config.path);
    return { success: config.deleteSuccess };
  };

  return { create, update, remove };
}
