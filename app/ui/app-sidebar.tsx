import { signOut } from "@/app/lib/auth-actions";
import { Brand } from "./brand";
import { MobileNav } from "./mobile-nav";
import { SidebarNav } from "./sidebar-nav";

export function AppSidebar({ email }: { email?: string | null }) {
  return (
    <>
      <aside className="hidden border-r border-slate-200 bg-white lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:flex lg:w-64 lg:flex-col">
        <div className="flex h-16 items-center border-b border-slate-100 px-5">
          <Brand />
        </div>

        <div className="flex-1 overflow-y-auto p-3">
          <SidebarNav />
        </div>

        <div className="border-t border-slate-100 p-4">
          {email ? (
            <p className="truncate px-1 text-xs text-slate-500">{email}</p>
          ) : null}
          <form action={signOut} className="mt-2">
            <button
              type="submit"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 transition hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700"
            >
              Cerrar sesión
            </button>
          </form>
        </div>
      </aside>

      <header className="border-b border-slate-200 bg-white">
        <MobileNav email={email} />
      </header>
    </>
  );
}
