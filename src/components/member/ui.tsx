import type { ReactNode } from "react";

export const inputCls =
  "w-full rounded-none border border-white/25 bg-transparent px-4 py-3 text-white placeholder:text-white/30 focus:border-orange focus:outline-none";
export const btnCls =
  "label inline-flex min-h-[3.25rem] items-center justify-center rounded-full bg-orange px-8 text-[0.78rem] font-semibold tracking-[0.12em] text-ink transition-colors hover:bg-white disabled:cursor-not-allowed disabled:opacity-50";
export const btnGhostCls =
  "label inline-flex min-h-[3.25rem] items-center justify-center rounded-full border border-white/35 px-8 text-[0.78rem] font-semibold tracking-[0.12em] text-white transition-colors hover:border-orange hover:text-orange disabled:opacity-50";

export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <label className="block">
      <span className="label mb-2 block text-white/60">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-white/40">{hint}</span>}
    </label>
  );
}

export function PageTitle({ children, sub }: { children: ReactNode; sub?: string }) {
  return (
    <div className="mb-10">
      <h1 className="display text-[clamp(2.4rem,7vw,5rem)]">{children}</h1>
      {sub && <p className="mt-3 max-w-xl text-white/65">{sub}</p>}
    </div>
  );
}

export function ErrorNote({ msg }: { msg: string | null }) {
  return msg ? (
    <p role="alert" className="border border-orange/60 bg-orange/10 px-4 py-3 text-sm text-orange">
      {msg}
    </p>
  ) : null;
}

export const STATUS_LABEL = {
  draft: "Belum diajukan",
  pending: "Menunggu verifikasi",
  approved: "Terverifikasi",
  rejected: "Perlu perbaikan",
} as const;
