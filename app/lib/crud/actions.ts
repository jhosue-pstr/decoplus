import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { SESSION_EXPIRED, getAuthenticatedClient } from "./auth";
import { dbErrorMessage } from "./errors";
import { parseId } from "./validation";
import type { CrudAction } from "./state";

type ParsedValues<TValues> = { values: TValues } | { error: string };

type QueryResult = {
  error: { code?: string; message: string } | null;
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
  parse: (formData: FormData) => ParsedValues<TValues>;
};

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

    const { supabase, user } = await getAuthenticatedClient();

    if (!user) {
      return { error: SESSION_EXPIRED };
    }

    const table = supabase.from(config.table) as unknown as LooseTable;
    const { error } = await table.insert(parsed.values);

    if (error) {
      return { error: dbErrorMessage(error, config) };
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

    const { supabase, user } = await getAuthenticatedClient();

    if (!user) {
      return { error: SESSION_EXPIRED };
    }

    const table = supabase.from(config.table) as unknown as LooseTable;
    const { error } = await table.update(parsed.values).eq("id", id);

    if (error) {
      return { error: dbErrorMessage(error, config) };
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
    const { error } = await table.delete().eq("id", id);

    if (error) {
      return { error: dbErrorMessage(error, config) };
    }

    revalidatePath(config.path);
    return { success: config.deleteSuccess };
  };

  return { create, update, remove };
}
