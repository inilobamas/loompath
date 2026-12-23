import type { Metadata } from "next";

export const metadata: Metadata = { title: "Verifikasi Member — LOOMPATH", robots: { index: false } };

type Res = { valid: true; memberNo: string; fullName: string; memberSince: string };

export default async function VerifyPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const base = process.env.API_URL ?? "http://localhost:8080";
  let data: Res | null = null;
  try {
    const r = await fetch(`${base}/api/verify/${encodeURIComponent(token)}`, { cache: "no-store" });
    if (r.ok) data = await r.json();
  } catch {}
  return (
    <div className="flex min-h-screen items-center justify-center bg-ink px-5 text-white">
      <div className="max-w-md text-center">
        {data ? (
          <>
            <p className="label text-orange">MEMBER TERVERIFIKASI</p>
            <h1 className="display mt-4 text-5xl">{data.fullName.toUpperCase()}</h1>
            <p className="display-wide mt-3 text-xl">{data.memberNo}</p>
            <p className="label mt-3 text-white/50">Sejak {new Date(data.memberSince).toLocaleDateString("id-ID", { month: "long", year: "numeric" })}</p>
          </>
        ) : (
          <>
            <p className="label text-orange">TIDAK VALID</p>
            <h1 className="display mt-4 text-5xl">KARTU TIDAK DITEMUKAN</h1>
          </>
        )}
      </div>
    </div>
  );
}
