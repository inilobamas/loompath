"use client";
import Link from "next/link";
import { useState } from "react";
import { api } from "@/lib/api";
import { ErrorNote, Field, PageTitle, btnCls, inputCls } from "@/components/member/ui";

export default function DaftarPage() {
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    setBusy(true);
    setErr(null);
    try {
      await api("/auth/register", { method: "POST", json: { email: f.email, password: f.password, fullName: f.fullName, phone: f.phone } });
      window.location.href = "/member";
    } catch (e) {
      setErr((e as Error).message);
      setBusy(false);
    }
  }

  return (
    <>
      <PageTitle sub="Buat akun, verifikasi email, lengkapi profil — lalu tim kami memverifikasi dan menerbitkan kartu member kamu.">
        DAFTAR MEMBER
      </PageTitle>
      <form onSubmit={onSubmit} className="grid max-w-xl gap-5">
        <Field label="Nama lengkap"><input name="fullName" required minLength={2} maxLength={100} autoComplete="name" className={inputCls} /></Field>
        <Field label="Email"><input name="email" type="email" required autoComplete="email" className={inputCls} /></Field>
        <Field label="No. WhatsApp" hint="Contoh: 0812xxxxxxx. Kami dapat menghubungimu untuk verifikasi."><input name="phone" type="tel" required autoComplete="tel" className={inputCls} /></Field>
        <Field label="Password" hint="Minimal 8 karakter."><input name="password" type="password" required minLength={8} maxLength={72} autoComplete="new-password" className={inputCls} /></Field>
        <ErrorNote msg={err} />
        <button className={btnCls} disabled={busy}>{busy ? "MEMPROSES…" : "DAFTAR"}</button>
        <p className="text-sm text-white/60">Sudah punya akun? <Link href="/member/masuk" className="text-orange underline">Masuk</Link></p>
      </form>
    </>
  );
}
