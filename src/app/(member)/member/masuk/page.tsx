"use client";
import Link from "next/link";
import { useState } from "react";
import { api } from "@/lib/api";
import { ErrorNote, Field, PageTitle, btnCls, inputCls } from "@/components/member/ui";

export default function MasukPage() {
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    setBusy(true);
    setErr(null);
    try {
      const r = await api<{ role: string }>("/auth/login", { method: "POST", json: { email: f.email, password: f.password } });
      window.location.href = r.role === "admin" ? "/member/admin/kyc" : "/member";
    } catch (e) {
      setErr((e as Error).message);
      setBusy(false);
    }
  }

  return (
    <>
      <PageTitle>MASUK</PageTitle>
      <form onSubmit={onSubmit} className="grid max-w-xl gap-5">
        <Field label="Email"><input name="email" type="email" required autoComplete="email" className={inputCls} /></Field>
        <Field label="Password"><input name="password" type="password" required autoComplete="current-password" className={inputCls} /></Field>
        <ErrorNote msg={err} />
        <button className={btnCls} disabled={busy}>{busy ? "MEMPROSES…" : "MASUK"}</button>
        <p className="text-sm text-white/60">Belum jadi member? <Link href="/member/daftar" className="text-orange underline">Daftar</Link></p>
      </form>
    </>
  );
}
