"use client";
import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { api } from "@/lib/api";
import { PageTitle } from "@/components/member/ui";

function Inner() {
  const token = useSearchParams().get("token");
  const [state, setState] = useState<"loading" | "ok" | "fail">("loading");
  useEffect(() => {
    if (!token) return setState("fail");
    api(`/auth/verify-email?token=${encodeURIComponent(token)}`).then(() => setState("ok"), () => setState("fail"));
  }, [token]);
  return (
    <>
      <PageTitle>VERIFIKASI EMAIL</PageTitle>
      {state === "loading" && <p className="text-white/70">Memverifikasi…</p>}
      {state === "ok" && <p className="text-white/80">Email terverifikasi. <Link href="/member/profil" className="text-orange underline">Lengkapi profil</Link></p>}
      {state === "fail" && <p className="text-orange">Tautan tidak valid atau sudah kedaluwarsa. Masuk lalu kirim ulang dari dashboard.</p>}
    </>
  );
}

export default function Page() {
  return <Suspense><Inner /></Suspense>;
}
