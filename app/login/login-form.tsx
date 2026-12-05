"use client";

import { useActionState, useState } from "react";
import { signInWithMagicLink, signInWithPassword } from "./actions";
import type { AuthState } from "./types";

type Mode = "password" | "magic";

const inputClass =
  "h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 disabled:cursor-not-allowed disabled:bg-slate-50";
const labelClass = "mb-1.5 block text-sm font-medium text-slate-700";
const submitClass =
  "inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500/25 disabled:cursor-not-allowed disabled:opacity-60";

function Spinner() {
  return (
    <svg
      className="h-4 w-4 animate-spin"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="9"
        stroke="currentColor"
        strokeWidth="3"
      />
      <path
        className="opacity-90"
        d="M21 12a9 9 0 0 0-9-9"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}

function EyeIcon({ hidden }: { hidden: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-5 w-5"
      aria-hidden="true"
    >
      <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
      <circle cx="12" cy="12" r="2.8" />
      {hidden ? <path d="m4 4 16 16" /> : null}
    </svg>
  );
}

export default function LoginForm() {
  const [mode, setMode] = useState<Mode>("password");
  const [showPassword, setShowPassword] = useState(false);
  const [passwordState, passwordAction, passwordPending] = useActionState(
    signInWithPassword,
    undefined,
  );
  const [magicState, magicAction, magicPending] = useActionState(
    signInWithMagicLink,
    undefined,
  );

  const state: AuthState = mode === "password" ? passwordState : magicState;
  const pending = mode === "password" ? passwordPending : magicPending;

  return (
    <div className="mt-7">
      <div
        role="tablist"
        aria-label="Método de acceso"
        className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mode === "password"}
          onClick={() => setMode("password")}
          className={`h-9 rounded-lg text-sm font-medium transition ${
            mode === "password"
              ? "bg-white text-emerald-700 shadow-sm"
              : "text-slate-500 hover:text-slate-700"
          }`}
        >
          Contraseña
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "magic"}
          onClick={() => setMode("magic")}
          className={`h-9 rounded-lg text-sm font-medium transition ${
            mode === "magic"
              ? "bg-white text-emerald-700 shadow-sm"
              : "text-slate-500 hover:text-slate-700"
          }`}
        >
          Enlace mágico
        </button>
      </div>

      {state?.error && (
        <div
          role="alert"
          className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-700"
        >
          {state.error}
        </div>
      )}
      {state?.message && (
        <div
          role="status"
          className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-sm text-emerald-800"
        >
          {state.message}
        </div>
      )}

      {mode === "password" ? (
        <form action={passwordAction} className="mt-5 space-y-4">
          <div>
            <label htmlFor="password-email" className={labelClass}>
              Correo
            </label>
            <input
              id="password-email"
              name="email"
              type="email"
              required
              autoComplete="email"
              placeholder="tucorreo@decoplus.com"
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="password" className={labelClass}>
              Contraseña
            </label>
            <div className="relative">
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                required
                autoComplete="current-password"
                placeholder="••••••••"
                className={`${inputClass} pr-11`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((visible) => !visible)}
                aria-label={
                  showPassword ? "Ocultar contraseña" : "Mostrar contraseña"
                }
                className="absolute inset-y-0 right-0 grid w-11 place-items-center rounded-r-xl text-slate-400 transition hover:text-emerald-600"
              >
                <EyeIcon hidden={showPassword} />
              </button>
            </div>
          </div>

          <button type="submit" disabled={pending} className={submitClass}>
            {pending ? (
              <>
                <Spinner />
                Ingresando…
              </>
            ) : (
              "Ingresar"
            )}
          </button>
        </form>
      ) : (
        <form action={magicAction} className="mt-5 space-y-4">
          <div>
            <label htmlFor="magic-email" className={labelClass}>
              Correo
            </label>
            <input
              id="magic-email"
              name="email"
              type="email"
              required
              autoComplete="email"
              placeholder="tucorreo@decoplus.com"
              className={inputClass}
            />
          </div>

          <p className="text-sm leading-6 text-slate-500">
            Te enviaremos un enlace para entrar sin contraseña.
          </p>

          <button type="submit" disabled={pending} className={submitClass}>
            {pending ? (
              <>
                <Spinner />
                Enviando…
              </>
            ) : (
              "Enviar enlace mágico"
            )}
          </button>
        </form>
      )}
    </div>
  );
}
