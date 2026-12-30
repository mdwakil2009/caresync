import type { ReactNode } from "react";
import Link from "next/link";
import { HeartPulse, ShieldCheck } from "lucide-react";

export default function PaymentPageShell({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-screen min-h-dvh w-full items-center justify-center bg-surface px-3 py-3 text-ink sm:px-6 sm:py-6">
      <main className="w-full max-w-2xl">{children}</main>
    </div>
  );
}

export function PaymentBrandBar({
  label = "Secure Stripe checkout",
}: {
  label?: string;
}) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-ink/10 px-4 py-2.5 sm:px-5">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 rounded-md text-xs font-bold tracking-tight text-ink transition-colors hover:text-success focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
      >
        <span
          aria-hidden="true"
          className="flex size-6 items-center justify-center rounded-md bg-surface text-success"
        >
          <HeartPulse size={14} />
        </span>
        CareSync
      </Link>

      <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
        <ShieldCheck
          size={12}
          aria-hidden="true"
          className="text-brand"
        />
        {label}
      </span>
    </div>
  );
}
