import Link from "next/link";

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

export function Brand() {
  return (
    <Link href="/dashboard" className="flex shrink-0 items-center gap-2.5">
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-emerald-600 text-white">
        <StackIcon />
      </span>
      <span className="leading-tight">
        <span className="block text-sm font-semibold text-slate-900">
          Decoplus
        </span>
        <span className="block text-[11px] text-slate-500">Inventario</span>
      </span>
    </Link>
  );
}
