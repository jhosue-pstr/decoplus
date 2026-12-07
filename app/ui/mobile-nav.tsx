"use client";

import { useState } from "react";
import { signOut } from "@/app/lib/auth-actions";
import { Brand } from "./brand";
import { SidebarNav } from "./sidebar-nav";

export function MobileNav({ email }: { email?: string | null }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="lg:hidden">
      <div className="flex h-16 items-center justify-between gap-4 px-4 sm:px-6">
        <Brand />
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-controls="mobile-menu"
          className="inline-flex h-9 items-center rounded-lg border border-slate-200 px-3 text-sm font-medium text-slate-600 transition hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700"
        >
          {open ? "Cerrar" : "Menú"}
        </button>
      </div>

      {open ? (
        <div
          id="mobile-menu"
          className="border-t border-slate-200 bg-white px-3 py-3 shadow-sm"
        >
          <SidebarNav onNavigate={() => setOpen(false)} />

          <div className="mt-3 border-t border-slate-100 pt-3">
            {email ? (
              <p className="truncate px-3 text-xs text-slate-500">{email}</p>
            ) : null}
            <form action={signOut} className="mt-2">
              <button
                type="submit"
                className="w-full rounded-xl px-3 py-2.5 text-left text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
              >
                Cerrar sesión
              </button>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}
