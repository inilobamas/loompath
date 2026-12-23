"use client";
import { useCallback, useEffect, useState } from "react";
import { api, type Member } from "@/lib/api";
import { ErrorNote, PageTitle, btnCls, btnGhostCls } from "@/components/member/ui";

export default function AdminKyc() {
  const [list, setList] = useState<Member[] | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const load = useCallback(async () => {
    try { setList(await api<Member[]>("/admin/kyc?status=pending")); }
    catch (e) { setErr((e as Error).message); }
  }, []);
  useEffect(() => { load(); }, [load]);

  async function act(id: string, kind: "approve" | "reject") {
    setErr(null);
    try {
      if (kind === "approve") await api(`/admin/members/${id}/approve`, { method: "POST" });
      else {
        const reason = window.prompt("Alasan penolakan (akan dilihat member):");
        if (!reason) return;
        await api(`/admin/members/${id}/reject`, { method: "POST", json: { reason } });
      }
      await load();
    } catch (e) { setErr((e as Error).message); }
  }

  return (
    <>
      <PageTitle sub="Periksa profil, foto, dan nomor WhatsApp (hubungi bila perlu), lalu setujui atau tolak.">ANTREAN VERIFIKASI</PageTitle>
      <ErrorNote msg={err} />
      {list && list.length === 0 && <p className="text-white/60">Tidak ada pengajuan menunggu.</p>}
      <ul className="grid gap-4">
        {list?.map((m) => (
          <li key={m.id} className="grid gap-4 border border-white/15 p-5 md:grid-cols-[8rem_1fr_auto]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/api/admin/members/${m.id}/photo`} alt="" className="aspect-[4/5] w-32 object-cover" />
            <dl className="grid gap-1 text-sm text-white/75">
              <dt className="display-wide text-lg text-white">{m.fullName}</dt>
              <dd>{m.email} {m.emailVerified ? "✓" : "(belum verifikasi)"}</dd>
              <dd>WA: {m.phone}</dd>
              <dd>{m.gender} · lahir {m.birthDate} · {m.city} · {m.primaryActivity}</dd>
              <dd>Darurat: {m.emergencyContactName} ({m.emergencyContactPhone})</dd>
            </dl>
            <div className="flex gap-3 md:flex-col">
              <button className={btnCls} onClick={() => act(m.id, "approve")}>SETUJUI</button>
              <button className={btnGhostCls} onClick={() => act(m.id, "reject")}>TOLAK</button>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
