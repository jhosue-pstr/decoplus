import type { Metadata } from "next";
import Link from "next/link";
import LoginForm from "./login-form";

export const metadata: Metadata = {
  title: "Iniciar sesión",
  description: "Acceso al sistema de inventario de Decoplus.",
};

function StackIcon({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M4 7.5 12 3l8 4.5-8 4.5-8-4.5Z" />
      <path d="m4 12 8 4.5 8-4.5" />
      <path d="m4 16.5 8 4.5 8-4.5" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-white/10 ring-1 ring-white/20">
      <svg
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-3 w-3"
        aria-hidden="true"
      >
        <path d="m3.5 8.5 3 3 6-7" />
      </svg>
    </span>
  );
}

export default function LoginPage() {
  return (
    <main className="relative flex min-h-svh flex-1 items-center justify-center overflow-hidden bg-emerald-50/60 px-4 py-10 sm:px-6 lg:px-8">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-32 -top-32 h-80 w-80 rounded-full bg-emerald-200/50 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-40 -right-24 h-96 w-96 rounded-full bg-emerald-300/30 blur-3xl"
      />

      <div className="relative grid w-full max-w-5xl overflow-hidden rounded-3xl border border-emerald-900/10 bg-white shadow-2xl shadow-emerald-900/10 lg:grid-cols-[1.05fr_1fr]">
        <section className="relative hidden flex-col justify-between overflow-hidden bg-emerald-800 p-10 text-white lg:flex">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full border border-white/10"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full border border-white/10"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-28 -left-20 h-72 w-72 rounded-full border border-white/10"
          />

          <Link href="/" className="relative flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-white/10 ring-1 ring-white/20">
              <StackIcon />
            </span>
            <span className="text-lg font-semibold tracking-tight">
              Decoplus
            </span>
          </Link>

          <div className="relative">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-300">
              Inventario
            </p>
            <h1 className="mt-3 text-3xl font-semibold leading-tight">
              Tus tableros, siempre bajo control.
            </h1>
            <p className="mt-4 max-w-sm text-sm leading-6 text-emerald-100/80">
              Stock por almacén, movimientos y alertas en un solo lugar.
            </p>

            <ul className="mt-8 space-y-3 text-sm text-emerald-50/90">
              <li className="flex items-center gap-3">
                <CheckIcon />
                Stock separado por almacén
              </li>
              <li className="flex items-center gap-3">
                <CheckIcon />
                Historial completo de movimientos
              </li>
              <li className="flex items-center gap-3">
                <CheckIcon />
                Alertas de stock bajo
              </li>
            </ul>
          </div>

          <p className="relative text-xs text-emerald-200/70">
            Decoplus · Inventario de tableros
          </p>
        </section>

        <section className="flex flex-col justify-center p-6 sm:p-10">
          <div className="mx-auto w-full max-w-sm">
            <div className="flex items-center gap-3 lg:hidden">
              <span className="grid h-11 w-11 place-items-center rounded-2xl bg-emerald-600 text-white">
                <StackIcon />
              </span>
              <span className="text-lg font-semibold tracking-tight text-slate-900">
                Decoplus
              </span>
            </div>

            <h2 className="mt-8 text-2xl font-semibold tracking-tight text-slate-900 lg:mt-0">
              Bienvenido de nuevo
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Ingresa con tu cuenta para continuar.
            </p>

            <LoginForm />

            <p className="mt-6 text-center text-xs leading-5 text-slate-400">
              Acceso restringido al personal de Decoplus.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
