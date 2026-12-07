"use client";

import { useActionState } from "react";
import type { CrudAction, CrudState } from "@/app/lib/crud/state";
import { deleteButtonClass } from "./form-styles";

export function DeleteButton({
  action,
  id,
  name,
}: {
  action: CrudAction;
  id: number;
  name: string;
}) {
  const [state, formAction, pending] = useActionState<CrudState, FormData>(
    action,
    undefined,
  );

  return (
    <div className="flex flex-col items-end gap-1">
      <form
        action={formAction}
        onSubmit={(event) => {
          if (!window.confirm(`¿Eliminar "${name}"?`)) {
            event.preventDefault();
          }
        }}
      >
        <input type="hidden" name="id" value={id} />
        <button type="submit" disabled={pending} className={deleteButtonClass}>
          {pending ? "Eliminando…" : "Eliminar"}
        </button>
      </form>
      {state?.error ? (
        <p className="max-w-48 text-right text-xs text-red-600">{state.error}</p>
      ) : null}
    </div>
  );
}
