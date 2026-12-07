import type { ReactNode } from "react";
import { AppHeader } from "./app-header";

export function PageShell({
  email,
  eyebrow = "Catálogo",
  title,
  description,
  children,
}: {
  email?: string | null;
  eyebrow?: string;
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-svh flex-1 flex-col bg-slate-50">
      <AppHeader email={email} />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-600">
            {eyebrow}
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">
            {title}
          </h1>
          {description ? (
            <p className="mt-1 text-sm text-slate-500">{description}</p>
          ) : null}
        </div>

        <div className="mt-6">{children}</div>
      </main>
    </div>
  );
}

export function PageSkeleton() {
  return (
    <div className="flex min-h-svh flex-1 flex-col bg-slate-50">
      <div className="h-16 border-b border-slate-200 bg-white" />
      <div className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <div className="h-64 animate-pulse rounded-2xl bg-white" />
      </div>
    </div>
  );
}
