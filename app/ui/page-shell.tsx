import type { ReactNode } from "react";
import { AppSidebar } from "./app-sidebar";

export function PageShell({
  email,
  eyebrow = "Catálogo",
  title,
  description,
  actions,
  children,
}: {
  email?: string | null;
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="min-h-svh bg-slate-50">
      <AppSidebar email={email} />

      <div className="lg:pl-64">
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
          <div className="flex flex-wrap items-start justify-between gap-4">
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

            {actions ? (
              <div className="flex flex-wrap items-center gap-2">{actions}</div>
            ) : null}
          </div>

          <div className="mt-6">{children}</div>
        </main>
      </div>
    </div>
  );
}

export function PageSkeleton() {
  return (
    <div className="min-h-svh bg-slate-50">
      <div className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:block lg:w-64 lg:border-r lg:border-slate-200 lg:bg-white" />

      <div className="lg:pl-64">
        <div className="h-16 border-b border-slate-200 bg-white lg:hidden" />
        <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
          <div className="h-64 animate-pulse rounded-2xl bg-white" />
        </div>
      </div>
    </div>
  );
}
