/* eslint-disable @next/next/no-img-element */
import { Logo } from "@/components/ui/Logo";

export type CardData = {
  memberNo: string;
  fullName: string;
  primaryActivity: string | null;
  memberSince: string;
  hasPhoto: boolean;
  verifyUrl: string;
};

const ACT: Record<string, string> = { run: "RUN", strength: "STRENGTH", ride: "RIDE", swim: "SWIM" };

export function MemberCard({ card }: { card: CardData }) {
  const since = new Date(card.memberSince).toLocaleDateString("id-ID", { month: "long", year: "numeric" });
  return (
    <div className="grain relative aspect-[1.586/1] w-full max-w-[34rem] overflow-hidden bg-ink-soft p-6 text-white ring-1 ring-white/15 md:p-8">
      <div className="absolute -right-10 -top-10 h-44 w-44 rounded-full bg-orange/90" aria-hidden="true" />
      <Logo tone="light" className="relative w-32 md:w-40" />
      <div className="relative mt-5 flex gap-4">
        {card.hasPhoto && (
          <img src="/api/me/photo" alt="" className="h-24 w-20 shrink-0 object-cover grayscale md:h-28 md:w-24" />
        )}
        <div className="min-w-0">
          <p className="display truncate text-2xl md:text-3xl">{card.fullName.toUpperCase()}</p>
          <p className="label mt-1 text-orange">{card.primaryActivity ? ACT[card.primaryActivity] : "MEMBER"}</p>
          <p className="label mt-3 text-white/60">Member sejak {since}</p>
        </div>
      </div>
      <div className="absolute bottom-6 left-6 right-6 flex items-end justify-between md:bottom-8 md:left-8 md:right-8">
        <div>
          <p className="label text-white/50">No. Member</p>
          <p className="display-wide text-xl md:text-2xl">{card.memberNo}</p>
        </div>
        <img src="/api/me/card/qr.png" alt="QR verifikasi member" className="h-20 w-20 bg-white p-1 md:h-24 md:w-24" />
      </div>
    </div>
  );
}
