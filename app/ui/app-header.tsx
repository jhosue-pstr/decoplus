import Link from "next/link";
import { signOut } from "@/app/lib/auth-actions";

const navItems = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/tableros", label: "Tableros" },
  { href: "/almacenes", label: "Almacenes" },
  { href: "/marcas", label: "Marcas" },
  { href: "/colores", label: "Colores" },
  { href: "/acabados", label: "Acabados" },
  { href: "/nucleos", label: "Núcleos" },
];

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

export function AppHeader({ email }: { email?: string | null }) {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-2 sm:gap-6">
          <Link href="/dashboard" className="flex shrink-0 items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-emerald-600 text-white">
              <StackIcon />
            </span>
            <span className="hidden leading-tight sm:block">
              <span className="block text-sm font-semibold text-slate-900">
                Decoplus
              </span>
              <span className="block text-[11px] text-slate-500">Inventario</span>
            </span>
          </Link>

          <nav className="flex min-w-0 items-center gap-1 overflow-x-auto">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="shrink-0 rounded-lg px-2.5 py-1.5 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 sm:px-3"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex shrink-0 items-center gap-3">
          <span className="hidden max-w-44 truncate text-sm text-slate-600 md:block">
            {email}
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
  );
}
