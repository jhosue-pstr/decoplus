"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef } from "react";
import type { CrudAction, CrudState } from "@/app/lib/crud/state";
import {
  helpClass,
  inputClass,
  labelClass,
  primaryButtonClass,
  secondaryButtonClass,
} from "./form-styles";
import { ColorPickerInput } from "./color-picker";
import { PhotoInput } from "./photo-input";

export type CatalogFieldType =
  | "text"
  | "number"
  | "color"
  | "checkbox"
  | "select";

export type CatalogField = {
  name: string;
  label: string;
  type: CatalogFieldType;
  placeholder?: string;
  help?: string;
  required?: boolean;
  readOnly?: boolean;
  fullWidth?: boolean;
  maxLength?: number;
  min?: number | string;
  max?: number | string;
  step?: number | string;
  options?: { value: string | number; label: string }[];
};

export type CatalogValues = Record<
  string,
  string | number | boolean | null | undefined
>;

type BaseProps = {
  entityLabelSingular: string;
  entityLabelPlural: string;
  fields: CatalogField[];
  values?: CatalogValues;
  cancelHref: string;
  photo?: { currentUrl?: string | null };
};

type Props =
  | (BaseProps & { mode: "create"; createAction: CrudAction; updateAction?: never })
  | (BaseProps & { mode: "edit"; updateAction: CrudAction; createAction?: never });

export function CatalogForm(props: Props) {
  const { mode, entityLabelSingular, entityLabelPlural, fields, values } = props;
  const action = mode === "create" ? props.createAction : props.updateAction;
  const [state, formAction, pending] = useActionState<CrudState, FormData>(
    action,
    undefined,
  );
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (mode === "create" && state?.success) {
      formRef.current?.reset();
    }
  }, [mode, state]);

  const idPrefix = `${mode}-${entityLabelSingular}`;
  const title =
    mode === "create"
      ? `Nuevo ${entityLabelSingular}`
      : `Editar ${entityLabelSingular}`;
  const description =
    mode === "create"
      ? `Agrega un registro al catálogo de ${entityLabelPlural}.`
      : `Editando el registro #${values?.id ?? ""}.`;

  return (
    <form
      ref={formRef}
      action={formAction}
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
    >
      <h2 className="text-sm font-semibold text-slate-900">{title}</h2>
      <p className="mt-1 text-xs text-slate-500">{description}</p>

      {mode === "edit" && values?.id !== undefined ? (
        <input type="hidden" name="id" value={String(values.id)} />
      ) : null}

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        {fields.map((field) => {
          const inputId = `${idPrefix}-${field.name}`;
          const value = values?.[field.name];
          const wrapperClass = field.fullWidth ? "sm:col-span-2" : "";

          if (field.type === "checkbox") {
            return (
              <label
                key={field.name}
                htmlFor={inputId}
                className={`flex items-start gap-2.5 rounded-xl border border-slate-200 px-3.5 py-3 ${wrapperClass}`}
              >
                <input
                  id={inputId}
                  name={field.name}
                  type="checkbox"
                  value="on"
                  defaultChecked={Boolean(value)}
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500/25"
                />
                <span>
                  <span className="block text-sm font-medium text-slate-700">
                    {field.label}
                  </span>
                  {field.help ? (
                    <span className={`${helpClass} block`}>{field.help}</span>
                  ) : null}
                </span>
              </label>
            );
          }

          if (field.type === "select") {
            return (
              <div key={field.name} className={wrapperClass}>
                <label htmlFor={inputId} className={labelClass}>
                  {field.label}
                </label>
                <select
                  id={inputId}
                  name={field.name}
                  required={field.required}
                  defaultValue={value === null || value === undefined ? "" : String(value)}
                  className={inputClass}
                >
                  <option value="">Selecciona…</option>
                  {field.options?.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                {field.help ? <p className={helpClass}>{field.help}</p> : null}
              </div>
            );
          }

          if (field.type === "color") {
            return (
              <div key={field.name} className={wrapperClass}>
                <label htmlFor={inputId} className={labelClass}>
                  {field.label}
                </label>
                <ColorPickerInput
                  id={inputId}
                  name={field.name}
                  defaultValue={typeof value === "string" ? value : null}
                />
                {field.help ? <p className={helpClass}>{field.help}</p> : null}
              </div>
            );
          }

          return (
            <div key={field.name} className={wrapperClass}>
              <label htmlFor={inputId} className={labelClass}>
                {field.label}
              </label>
              <input
                id={inputId}
                name={field.name}
                type={field.type}
                required={field.required}
                readOnly={field.readOnly}
                maxLength={field.maxLength}
                min={field.min}
                max={field.max}
                step={field.step}
                defaultValue={value === null || value === undefined ? "" : String(value)}
                placeholder={field.placeholder}
                className={inputClass}
              />
              {field.help ? <p className={helpClass}>{field.help}</p> : null}
            </div>
          );
        })}
      </div>

      {props.photo ? (
        <PhotoInput currentUrl={props.photo.currentUrl} />
      ) : null}

      {state?.error ? (
        <div
          role="alert"
          className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-700"
        >
          {state.error}
        </div>
      ) : null}

      {state?.success ? (
        <div
          role="status"
          className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-sm text-emerald-800"
        >
          {state.success}
        </div>
      ) : null}

      <div className="mt-4 flex items-center gap-2">
        <button type="submit" disabled={pending} className={primaryButtonClass}>
          {pending
            ? "Guardando…"
            : mode === "create"
              ? `Agregar ${entityLabelSingular}`
              : "Guardar cambios"}
        </button>

        {mode === "edit" ? (
          <Link href={props.cancelHref} className={secondaryButtonClass}>
            Cancelar
          </Link>
        ) : null}
      </div>
    </form>
  );
}
