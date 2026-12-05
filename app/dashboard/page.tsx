import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { connection } from "next/server";
import { createClient } from "@/app/lib/supabase/server";
import { signOut } from "./actions";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Panel de inventario de Decoplus.",
};

function StackIcon({ className = "h-5 w-5" }: { className?: string }) {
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

const summaryCards = [
  {
    label: "Tableros",
    value: "—",
    hint: "Catálogo de variantes",
  },
  {
    label: "Almacenes",
    value: "—",
    hint: "Stock por ubicación",
  },
  {
    label: "Movimientos",
    value: "—",
    hint: "Entradas y salidas",
  },
];

export default function DashboardPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <DashboardContent />
    </Suspense>
  );
}

async function DashboardContent() {
  await connection();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  return (
    <div className="flex min-h-svh flex-1 flex-col bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-emerald-600 text-white">
              <StackIcon />
            </span>
            <div>
              <p className="text-sm font-semibold text-slate-900">Decoplus</p>
              <p className="text-[11px] text-slate-500">Inventario</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden max-w-52 truncate text-sm text-slate-600 sm:block">
              {user.email}
            </span>
            <form action={signOut}>
              <button
                type="submit"
                className="inline-flex h-9 items-center rounded-lg border border-slate-200 px-3 text-sm font-medium text-slate-600 transition hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700"
              >
                Cerrar sesión
              </button>
            </form>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-600">
            Sesión activa
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">
            Hola 👋
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Entraste como{" "}
            <span className="font-medium text-slate-700">{user.email}</span>.
          </p>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {summaryCards.map((card) => (
            <div
              key={card.label}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <p className="text-sm font-medium text-slate-500">{card.label}</p>
              <p className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">
                {card.value}
              </p>
              <p className="mt-1 text-xs text-slate-400">{card.hint}</p>
            </div>
          ))}
        </div>

        <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white/60 p-10 text-center">
          <p className="text-sm font-medium text-slate-700">
            Próximo paso: catálogo de tableros
          </p>
          <p className="mt-1 text-sm text-slate-500">
            La base de datos ya está conectada. Aquí irá el dashboard real.
          </p>
        </div>
      </main>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="grid min-h-svh flex-1 place-items-center bg-slate-50">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-emerald-600 border-t-transparent" />
    </div>
  );
}
