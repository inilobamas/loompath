"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { MemberCard, type CardData } from "@/components/member/MemberCard";
import { ErrorNote, PageTitle, btnGhostCls } from "@/components/member/ui";

export default function KartuPage() {
  const [card, setCard] = useState<CardData | null>(null);
  const [err, setErr] = useState<string | null>(null);
  useEffect(() => {
    api<CardData>("/me/card").then(setCard, (e) => setErr(e.message));
  }, []);
  return (
    <>
      <PageTitle sub="Tunjukkan kartu ini di event LOOMPATH. QR dapat dipindai untuk memverifikasi keanggotaan.">KARTU MEMBER</PageTitle>
      <ErrorNote msg={err} />
      {card && (
        <>
          <MemberCard card={card} />
          <div className="mt-6 flex gap-3">
            <a href="/api/me/card/qr.png" download={`loompath-${card.memberNo}-qr.png`} className={btnGhostCls}>UNDUH QR</a>
            <button onClick={() => window.print()} className={btnGhostCls}>CETAK</button>
          </div>
        </>
      )}
    </>
  );
}
