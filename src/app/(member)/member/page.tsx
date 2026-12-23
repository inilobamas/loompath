"use client";
import Link from "next/link";
import { useState } from "react";
import { api } from "@/lib/api";
import { useMe } from "@/components/member/useMe";
import { ErrorNote, PageTitle, STATUS_LABEL, btnCls, btnGhostCls } from "@/components/member/ui";

export default function Dashboard() {
  const { me, error } = useMe();
  const [note, setNote] = useState<string | null>(null);
  if (error) return <ErrorNote msg={error} />;
  if (!me) return <p className="text-white/60">Memuat…</p>;
  if (me.role === "admin" || !me.member)
    return (
      <>
        <PageTitle>ADMIN</PageTitle>
        <Link href="/member/admin/kyc" className={btnCls}>ANTREAN VERIFIKASI</Link>
      </>
    );
  const m = me.member;
  return (
    <>
      <PageTitle sub={`Halo, ${m.fullName}.`}>DASHBOARD</PageTitle>
      <ol className="grid max-w-2xl gap-4">
        <Step done={m.emailVerified} title="Verifikasi email" desc={m.emailVerified ? m.email : `Cek inbox ${m.email} lalu klik tautan verifikasi.`}>
          {!m.emailVerified && (
            <button className={btnGhostCls} onClick={async () => { await api("/me/resend-verification", { method: "POST" }).catch(() => {}); setNote("Email verifikasi dikirim ulang."); }}>
              KIRIM ULANG
            </button>
          )}
        </Step>
        <Step done={m.hasPhoto && !!m.birthDate && !!m.emergencyContactPhone} title="Lengkapi profil & foto" desc="Data diri, kontak darurat, dan foto wajah untuk kartu.">
          {(m.kycStatus === "draft" || m.kycStatus === "rejected") && <Link href="/member/profil" className={btnGhostCls}>LENGKAPI PROFIL</Link>}
        </Step>
        <Step done={m.kycStatus === "approved"} title={`Verifikasi: ${STATUS_LABEL[m.kycStatus]}`} desc={m.kycStatus === "pending" ? "Tim kami sedang memeriksa pengajuanmu." : m.kycStatus === "rejected" ? `Alasan: ${m.rejectReason}` : m.kycStatus === "approved" ? `No. member ${m.memberNo}` : "Ajukan setelah profil lengkap."}>
          {m.kycStatus === "approved" && <Link href="/member/kartu" className={btnCls}>LIHAT KARTU MEMBER</Link>}
        </Step>
      </ol>
      {note && <p className="mt-6 text-sm text-white/70">{note}</p>}
    </>
  );
}

function Step({ done, title, desc, children }: { done: boolean; title: string; desc: string; children?: React.ReactNode }) {
  return (
    <li className="flex flex-wrap items-center justify-between gap-4 border border-white/15 p-5">
      <div>
        <p className="display-wide text-lg"><span className={done ? "text-orange" : "text-white/30"}>{done ? "✓" : "○"}</span> {title}</p>
        <p className="mt-1 text-sm text-white/60">{desc}</p>
      </div>
      {children}
    </li>
  );
}
